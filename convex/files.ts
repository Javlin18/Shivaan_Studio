import { mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Convex File Storage is fully decommissioned in favor of Cloudflare R2 Object Storage.
 * All uploads are handled through Next.js `/api/upload` which auto-compresses to WebP
 * and stores directly on Cloudflare R2, ensuring zero storage and zero egress charges on Convex.
 */
export const generateUploadUrl = mutation(async () => {
  throw new Error(
    "Convex File Storage is disabled. All images must be uploaded to Cloudflare R2 via /api/upload.",
  );
});

export const getFileUrl = mutation({
  args: { storageId: v.any() },
  handler: async () => {
    throw new Error(
      "Convex File Storage is disabled. Media URLs are served directly via Cloudflare R2 CDN.",
    );
  },
});
