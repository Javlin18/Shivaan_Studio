import { loadEnvConfig } from "@next/env";
import { ConvexHttpClient } from "convex/browser";
import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import path from "node:path";
import { api } from "../convex/_generated/api";

loadEnvConfig(process.cwd());

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) throw new Error("NEXT_PUBLIC_CONVEX_URL is required in .env.local.");

const archivePath = process.env.CONVEX_BACKUP_ARCHIVE
  ? path.resolve(process.env.CONVEX_BACKUP_ARCHIVE)
  : path.join(process.cwd(), process.argv[2] || "backup-dev.zip");
const statePath = path.join(
  "/private/tmp",
  `shivaan-convex-image-restore-${path.basename(archivePath)}-${new URL(convexUrl).hostname}.json`,
);
const client = new ConvexHttpClient(convexUrl);
const exec = promisify(execFile);

type StorageRecord = { _id: string; internalId: string; contentType?: string };
type ProductDetails = {
  product: { id: string; base_img?: string; colors?: string };
  media: string[];
};

async function zipText(entry: string) {
  const { stdout } = await exec("unzip", ["-p", archivePath, entry], {
    maxBuffer: 20 * 1024 * 1024,
  });
  return stdout;
}

async function zipBytes(entry: string) {
  const { stdout } = await exec("unzip", ["-p", archivePath, entry], {
    encoding: "buffer",
    maxBuffer: 20 * 1024 * 1024,
  });
  return stdout;
}

async function readArchiveIndex() {
  const storageJsonl = await zipText("_storage/documents.jsonl");
  const records = storageJsonl
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as StorageRecord);

  // `unzip -p` cannot list a folder. Query the central directory separately.
  const { stdout: listedEntries } = await exec("unzip", ["-Z1", archivePath, "_storage/*"]);
  const entries = listedEntries.trim().split("\n").filter(Boolean);
  const entryByStorageId = new Map<string, string>();
  for (const record of records) {
    const entry = entries.find((name) => name.startsWith(`_storage/${record._id}.`));
    if (entry) entryByStorageId.set(record._id, entry);
  }

  const assetByLegacyId = new Map<string, { entry: string; contentType: string }>();
  for (const record of records) {
    const entry = entryByStorageId.get(record._id);
    if (entry) {
      assetByLegacyId.set(record.internalId, {
        entry,
        contentType: record.contentType || "application/octet-stream",
      });
    }
  }
  return assetByLegacyId;
}

function isLegacyStorageUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\/[^/]+\/api\/storage\/[^/]+$/.test(value);
}

async function main() {
  const assets = await readArchiveIndex();
  let restoredUrls: Record<string, string> = {};
  try {
    restoredUrls = JSON.parse(await readFile(statePath, "utf8")) as Record<string, string>;
  } catch (error: unknown) {
    if (!(error instanceof Error) || !("code" in error) || error.code !== "ENOENT") throw error;
  }
  const replacementCache = new Map(Object.entries(restoredUrls));
  let uploaded = 0;
  let persistQueue = Promise.resolve();

  const persistState = () => {
    persistQueue = persistQueue.then(() =>
      writeFile(statePath, `${JSON.stringify(restoredUrls, null, 2)}\n`),
    );
    return persistQueue;
  };

  async function replacementFor(url: string) {
    const cached = replacementCache.get(url);
    if (cached) return cached;

    const legacyId = new URL(url).pathname.split("/").at(-1);
    if (!legacyId) throw new Error(`Invalid storage URL: ${url}`);
    const asset = assets.get(legacyId);
    if (!asset) throw new Error(`Archive file not found for ${url}`);

    const uploadUrl = await client.mutation(api.files.generateUploadUrl);
    const file = await zipBytes(asset.entry);
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": asset.contentType },
      body: file,
    });
    if (!response.ok) throw new Error(`Upload failed for ${asset.entry}: ${response.status}`);

    const { storageId } = await response.json() as { storageId?: string };
    if (!storageId) throw new Error(`No storage ID returned for ${asset.entry}`);
    const newUrl = await client.mutation(api.files.getFileUrl, { storageId: storageId as never });
    if (!newUrl) throw new Error(`No public URL returned for ${asset.entry}`);

    uploaded += 1;
    console.log(`Uploaded ${uploaded}: ${asset.entry}`);
    replacementCache.set(url, newUrl);
    restoredUrls[url] = newUrl;
    // The runner may stop long transfers after a minute. Persist every upload
    // so the next invocation resumes without duplicating completed work.
    await persistState();
    return newUrl;
  }

  const products = await client.query(api.admin.getProductsAdmin);
  for (const summary of products) {
    const details = await client.query(api.admin.getProductDetailsAdmin, { productId: summary.id });
    if (!details) continue;
    const typedDetails = details as ProductDetails;
    const baseImg = typedDetails.product.base_img;
    const gallery = typedDetails.media;
    const colors = typedDetails.product.colors;
    const needsMigration = isLegacyStorageUrl(baseImg) || gallery.some(isLegacyStorageUrl) || colors?.includes("/api/storage/");
    if (!needsMigration) continue;

    const [migratedBase, ...migratedGallery] = await Promise.all([
      isLegacyStorageUrl(baseImg) ? replacementFor(baseImg) : baseImg || "",
      ...gallery.map((url) => isLegacyStorageUrl(url) ? replacementFor(url) : url),
    ]);
    let migratedColors = colors;
    if (colors?.includes("/api/storage/")) {
      try {
        const colorPayload = JSON.parse(colors);
        migratedColors = JSON.stringify(await replaceWithin(colorPayload));
      } catch {
        migratedColors = colors;
      }
    }
    await client.mutation(api.admin.setProductImages, {
      productId: typedDetails.product.id as never,
      baseImg: migratedBase,
      mediaUrls: migratedGallery,
      colors: migratedColors,
    });
    console.log(`Updated product: ${summary.slug}`);
  }

  const cmsBlock = await client.query(api.admin.getCmsBlock, { uid: "halden_homepage" });
  if (!cmsBlock?.payload) {
    console.log("No homepage CMS block found; product migration is complete.");
    return;
  }
  const payload = typeof cmsBlock.payload === "string" ? JSON.parse(cmsBlock.payload) : cmsBlock.payload;

  async function replaceWithin(value: unknown): Promise<unknown> {
    if (isLegacyStorageUrl(value)) return replacementFor(value);
    if (Array.isArray(value)) return Promise.all(value.map(replaceWithin));
    if (value && typeof value === "object") {
      const entries = await Promise.all(Object.entries(value).map(async ([key, child]) => [key, await replaceWithin(child)]));
      return Object.fromEntries(entries);
    }
    return value;
  }

  const migratedPayload = await replaceWithin(payload);
  await client.mutation(api.admin.upsertCmsBlock, {
    uid: "halden_homepage",
    payload: migratedPayload,
  });

  console.log(`Migration complete. Uploaded ${uploaded} archived assets to ${new URL(convexUrl!).host}.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
