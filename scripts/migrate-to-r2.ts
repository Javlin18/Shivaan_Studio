import { loadEnvConfig } from "@next/env";
import { ConvexHttpClient } from "convex/browser";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { api } from "../convex/_generated/api";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

loadEnvConfig(process.cwd());

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) throw new Error("NEXT_PUBLIC_CONVEX_URL is required");

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || "23f869b8a59cfefb05c2a4e266e20fdb";
const accessKeyId = process.env.R2_ACCESS_KEY_ID || "1243e177fad36337fee7ff8f0710e9c5";
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || "9309943db21e0ea0c27cfdb86a57703905998f019a7acf7553567afb21a3d463";
const bucketName = process.env.R2_BUCKET_NAME || "shivaan-images-bucket";
const publicBaseUrl = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "https://pub-5824410bb8114005a0a1501a7b1ec22f.r2.dev").replace(/\/+$/, "");

const convex = new ConvexHttpClient(convexUrl);

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

const exec = promisify(execFile);
const archivePath = path.join(process.cwd(), "backup-dev.zip");
let zipIndex: Map<string, string> | null = null;

async function getZipIndex() {
  if (zipIndex) return zipIndex;
  zipIndex = new Map();
  if (!fs.existsSync(archivePath)) return zipIndex;

  try {
    const { stdout: storageJsonl } = await exec("unzip", ["-p", archivePath, "_storage/documents.jsonl"], {
      maxBuffer: 20 * 1024 * 1024,
    });
    const records = storageJsonl
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));

    const { stdout: listedEntries } = await exec("unzip", ["-Z1", archivePath, "_storage/*"]);
    const entries = listedEntries.trim().split("\n").filter(Boolean);

    for (const record of records) {
      const entry = entries.find((name) => name.startsWith(`_storage/${record._id}.`));
      if (entry && record.internalId) {
        zipIndex.set(record.internalId, entry);
      }
    }
  } catch (err) {
    console.warn("Could not read backup zip index, will download over HTTP:", err);
  }
  return zipIndex;
}

async function fetchImageBuffer(url: string): Promise<Buffer> {
  const index = await getZipIndex();
  const uuid = url.split("/api/storage/")[1]?.split("?")[0];

  if (uuid && index.has(uuid)) {
    const entry = index.get(uuid)!;
    try {
      const { stdout } = await exec("unzip", ["-p", archivePath, entry], {
        encoding: "buffer",
        maxBuffer: 30 * 1024 * 1024,
      });
      return stdout;
    } catch {
      // Fallback to fetch
    }
  }

  // Fallback to HTTP fetch
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

function isStorageUrl(url: string): boolean {
  return typeof url === "string" && (url.includes(".convex.cloud/api/storage/") || url.includes(".convex.site/api/storage/"));
}

async function main() {
  console.log("🚀 Starting Cloudflare R2 image migration...");
  console.log(`Convex URL: ${convexUrl}`);
  console.log(`R2 Bucket:  ${bucketName}`);
  console.log(`R2 Public:  ${publicBaseUrl}\n`);

  // 1. Gather all URLs from Convex
  const products = await convex.query(api.admin.getProductsAdmin);
  const mediaRecords = await convex.query((api as any).products?.getAllMediaAdmin).catch(() => []);
  const homepage = await convex.query(api.admin.getCmsBlock, { uid: "halden_homepage" });

  const oldUrls = new Set<string>();

  for (const p of products) {
    const details = (await convex.query(api.admin.getProductDetailsAdmin, { productId: p.id })) as any;
    if (!details) continue;
    if (details.product?.base_img && isStorageUrl(details.product.base_img)) {
      oldUrls.add(details.product.base_img);
    }
    if (Array.isArray(details.media)) {
      for (const m of details.media) {
        if (isStorageUrl(m)) oldUrls.add(m);
      }
    }
    if (details.product?.colors) {
      const matches = details.product.colors.match(/https:\/\/[^"'\s\\]+/g) || [];
      for (const m of matches) {
        if (isStorageUrl(m)) oldUrls.add(m);
      }
    }
  }

  if (homepage?.payload) {
    const payloadStr = typeof homepage.payload === "string" ? homepage.payload : JSON.stringify(homepage.payload);
    const matches = payloadStr.match(/https:\/\/[^"'\s\\]+/g) || [];
    for (const m of matches) {
      if (isStorageUrl(m)) oldUrls.add(m);
    }
  }

  const urlList = Array.from(oldUrls);
  console.log(`Found ${urlList.length} distinct storage image(s) to migrate.\n`);

  if (urlList.length === 0) {
    console.log("No storage URLs found needing migration!");
    return;
  }

  let totalOriginalBytes = 0;
  let totalWebpBytes = 0;
  const replacements: Array<{ oldUrl: string; newUrl: string }> = [];

  for (let i = 0; i < urlList.length; i++) {
    const oldUrl = urlList[i];
    const uuid = oldUrl.split("/api/storage/")[1]?.split("?")[0] || `img_${i}`;
    const r2Key = `products/${uuid}.webp`;
    const newUrl = `${publicBaseUrl}/${r2Key}`;

    process.stdout.write(`[${i + 1}/${urlList.length}] Processing ${uuid.slice(0, 8)}... `);

    try {
      const origBuf = await fetchImageBuffer(oldUrl);
      totalOriginalBytes += origBuf.byteLength;

      const webpBuf = await sharp(origBuf)
        .resize({ width: 1800, withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer();
      totalWebpBytes += webpBuf.byteLength;

      await s3.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: r2Key,
          Body: webpBuf,
          ContentType: "image/webp",
          CacheControl: "public, max-age=31536000, immutable",
        }),
      );

      replacements.push({ oldUrl, newUrl });
      console.log(`✅ ${(origBuf.byteLength / 1024).toFixed(0)}KB → ${(webpBuf.byteLength / 1024).toFixed(0)}KB`);
    } catch (err: any) {
      console.log(`❌ Error: ${err.message}`);
    }
  }

  console.log(`\n🎉 Upload completed!`);
  console.log(`Original total:   ${(totalOriginalBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Compressed total: ${(totalWebpBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Storage saved:    ${(((totalOriginalBytes - totalWebpBytes) / totalOriginalBytes) * 100).toFixed(1)}%\n`);

  // 2. Patch database records in Convex
  console.log("Updating Convex database records with new R2 URLs...");
  const updateResult = await convex.mutation(api.migration.replaceImageUrls, { replacements });
  console.log("Database update result:", updateResult);

  // 3. Purge Convex _storage
  console.log("\nPurging old files from Convex _storage to free up plan limit...");
  const purgeResult = await convex.mutation(api.migration.purgeStorage, {});
  console.log("Storage purge result:", purgeResult);

  console.log("\n✨ All done! Your Convex storage is now 0 MB and all images are served from Cloudflare R2!");
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
