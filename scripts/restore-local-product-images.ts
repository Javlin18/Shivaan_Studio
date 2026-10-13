import { loadEnvConfig } from "@next/env";
import { ConvexHttpClient } from "convex/browser";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { api } from "../convex/_generated/api";

loadEnvConfig(process.cwd());

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) {
  throw new Error("NEXT_PUBLIC_CONVEX_URL is required in .env.local.");
}

const client = new ConvexHttpClient(convexUrl);
const root = process.cwd();

// Add entries here as the original product files are recovered. The paths are
// local source files; the script uploads them to the *current* Convex account
// and then writes the newly issued URLs into the product record.
const restorations = [
  {
    slug: "brown-embroidered-kurta",
    hero: "separated_high_res_photos/vertical_separated_photos/IMG_8580.PNG",
    gallery: [
      "separated_high_res_photos/kurta_remaining_views_1080x1430/side_view_1080x1430.jpg",
      "separated_high_res_photos/kurta_remaining_views_1080x1430/three_quarter_view_1080x1430.jpg",
      "separated_high_res_photos/kurta_remaining_views_1080x1430/back_view_1080x1430.jpg",
    ],
  },
];

function mimeType(filePath: string) {
  const extension = path.extname(filePath).toLowerCase();
  if (extension === ".png") return "image/png";
  if (extension === ".webp") return "image/webp";
  if (extension === ".avif") return "image/avif";
  return "image/jpeg";
}

async function upload(filePath: string) {
  const absolutePath = path.resolve(root, filePath);
  const file = await readFile(absolutePath);
  const uploadUrl = await client.mutation(api.files.generateUploadUrl);
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": mimeType(absolutePath) },
    body: file,
  });

  if (!response.ok) {
    throw new Error(`Upload failed for ${filePath}: ${response.status} ${response.statusText}`);
  }

  const { storageId } = await response.json() as { storageId?: string };
  if (!storageId) throw new Error(`Convex did not return a storage ID for ${filePath}.`);

  const publicUrl = await client.mutation(api.files.getFileUrl, { storageId: storageId as never });
  if (!publicUrl) throw new Error(`Convex did not return a public URL for ${filePath}.`);
  return publicUrl;
}

async function main() {
  for (const item of restorations) {
    const product = await client.query(api.catalog.getProductBySlug, { slug: item.slug });
    if (!product) throw new Error(`Product not found: ${item.slug}`);

    console.log(`Uploading images for ${item.slug}…`);
    const baseImg = await upload(item.hero);
    const mediaUrls = await Promise.all(item.gallery.map(upload));

    await client.mutation(api.admin.setProductImages, {
      productId: product.id,
      baseImg,
      mediaUrls,
    });
    console.log(`Restored ${item.slug}.`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
