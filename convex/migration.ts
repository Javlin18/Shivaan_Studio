import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

export const pushUsers = mutation({
  args: { payload: v.array(v.any()) },
  handler: async (ctx, args) => {
    const map: Record<string, string> = {};
    for (const record of args.payload) {
      const existing = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", record.email)).first();
      if (!existing) {
        const _id = await ctx.db.insert("users", {
          name: record.name || undefined,
          email: record.email,
          image: record.image || undefined,
          phone: record.phone || undefined,
          address: record.address || undefined,
          password: record.password || undefined,
          otp_code: record.otp_code || undefined,
          otp_expiry: record.otp_expiry || undefined,
          email_verified: record.email_verified === 1 || record.email_verified === true
        });
        map[record.id] = _id; 
      } else {
        map[record.id] = existing._id;
      }
    }
    return map; // Return hashmap tracing legacy Postgres UUID -> Convex ID
  }
});

export const pushProducts = mutation({
  args: { payload: v.array(v.any()) },
  handler: async (ctx, args) => {
    const map: Record<string, string> = {};
    for (const record of args.payload) {
      const existing = await ctx.db.query("products").withIndex("by_slug", q => q.eq("slug", record.slug)).first();
      if (!existing) {
        const _id = await ctx.db.insert("products", {
          sku: record.sku || undefined,
          slug: record.slug,
          title: record.title,
          description: record.description || undefined,
          price: (record.price || 0).toString(),
          base_img: record.base_img || undefined,
          category: record.category_id || undefined, // Soft string mapping
          is_archived: record.is_archived === 1 || record.is_archived === true
        });
        map[record.id] = _id;
      } else {
        map[record.id] = existing._id;
      }
    }
    return map;
  }
});

export const pushOrders = mutation({
  args: { payload: v.array(v.any()) },
  handler: async (ctx, args) => {
    const map: Record<string, string> = {};
    for (const record of args.payload) {
      const _id = await ctx.db.insert("orders", {
        user_id: record.user_id, // raw UUID mapping identical to NextAuth payload
        total_amount: parseFloat(record.total_amount || "0"),
        status: record.status || 'Paid',
        razorpay_id: record.razorpay_id || undefined,
      });
      map[record.id] = _id;
    }
    return map;
  }
});

export const pushVariants = mutation({
  args: { payload: v.array(v.any()) },
  handler: async (ctx, args) => {
    for (const record of args.payload) {
      await ctx.db.insert("product_variants", {
        product_id: record.convex_product_id as Id<"products">, // Strictly coerced from the route.ts Hash Map Tracker!
        size: record.size,
        stock: parseInt(record.stock || "0"),
      });
    }
  }
});

export const pushOrderItems = mutation({
  args: { payload: v.array(v.any()) },
  handler: async (ctx, args) => {
    for (const record of args.payload) {
      await ctx.db.insert("order_items", {
        order_id: record.convex_order_id as Id<"orders">,
        product_id: record.convex_product_id as Id<"products">,
        size: record.size,
      });
    }
  }
});

export const pushWishlist = mutation({
  args: { payload: v.array(v.any()) },
  handler: async (ctx, args) => {
    for (const record of args.payload) {
      await ctx.db.insert("wishlists", {
         user_id: record.user_id, // NextAuth ID
         product_id: record.convex_product_id as Id<"products">
      });
    }
  }
});

/* ─────────────────────────────────────────────────────────────────────────────
 * STEP 1 — URL REWRITE
 * Run once after importing a snapshot to a new deployment.
 * Rewrites every hardcoded old-deployment storage URL to the new deployment.
 * Usage: npx convex run migration:fixImageUrls
 * ───────────────────────────────────────────────────────────────────────────── */
export const fixImageUrls = mutation({
  args: {},
  handler: async (ctx) => {
    // Cover both dev and prod old deployment hostnames
    const OLD_URLS = [
      "https://mellow-antelope-846.convex.cloud",
      "https://knowing-cassowary-854.convex.cloud",
    ];
    const NEW = "https://whimsical-pony-554.convex.cloud";
    let fixed = 0;

    const replaceAll = (s: string) =>
      OLD_URLS.reduce((acc, old) => acc.split(old).join(NEW), s);

    // products.base_img
    const products = await ctx.db.query("products").collect();
    for (const p of products) {
      if (p.base_img && OLD_URLS.some(o => p.base_img!.includes(o))) {
        await ctx.db.patch(p._id, { base_img: replaceAll(p.base_img) });
        fixed++;
      }
    }

    // product_media.img_url
    const media = await ctx.db.query("product_media").collect();
    for (const m of media) {
      if (m.img_url && OLD_URLS.some(o => m.img_url.includes(o))) {
        await ctx.db.patch(m._id, { img_url: replaceAll(m.img_url) });
        fixed++;
      }
    }

    // cms_blocks — payload may be a JSON string
    const blocks = await ctx.db.query("cms_blocks").collect();
    for (const b of blocks) {
      const raw = typeof b.payload === "string" ? b.payload : JSON.stringify(b.payload);
      if (OLD_URLS.some(o => raw.includes(o))) {
        await ctx.db.patch(b._id, { payload: replaceAll(raw) });
        fixed++;
      }
    }

    return { fixed, message: `Rewrote ${fixed} record(s) to new deployment URLs.` };
  },
});

/* ─────────────────────────────────────────────────────────────────────────────
 * STEP 2 — PURGE STORAGE
 * Run AFTER fixImageUrls has completed successfully.
 * Deletes every file in _storage to bring file storage usage back under 1 GB.
 * All URLs in the DB are plain strings now — storage files are no longer needed.
 * Usage: npx convex run migration:purgeStorage
 * ───────────────────────────────────────────────────────────────────────────── */
export const purgeStorage = mutation({
  args: {},
  handler: async (ctx) => {
    // Use the system table to enumerate all storage objects
    const files = await ctx.db.system.query("_storage").collect();
    let deleted = 0;
    for (const file of files) {
      await ctx.storage.delete(file._id);
      deleted++;
    }
    return { deleted, message: `Deleted ${deleted} file(s) from Convex storage.` };
  },
});

export const replaceImageUrls = mutation({
  args: {
    replacements: v.array(v.object({ oldUrl: v.string(), newUrl: v.string() })),
  },
  handler: async (ctx, args) => {
    let productsUpdated = 0;
    let mediaUpdated = 0;
    let cmsUpdated = 0;

    const repMap = new Map(args.replacements.map(r => [r.oldUrl, r.newUrl]));

    // 1. Products
    const products = await ctx.db.query("products").collect();
    for (const p of products) {
      let patched = false;
      const patchData: { base_img?: string; colors?: string } = {};

      if (p.base_img && repMap.has(p.base_img)) {
        patchData.base_img = repMap.get(p.base_img)!;
        patched = true;
      }

      if (p.colors) {
        let colorsStr = p.colors;
        for (const [oldUrl, newUrl] of repMap.entries()) {
          if (colorsStr.includes(oldUrl)) {
            colorsStr = colorsStr.split(oldUrl).join(newUrl);
            patched = true;
          }
        }
        if (patched && colorsStr !== p.colors) {
          patchData.colors = colorsStr;
        }
      }

      if (patched) {
        await ctx.db.patch(p._id, patchData);
        productsUpdated++;
      }
    }

    // 2. Product Media
    const media = await ctx.db.query("product_media").collect();
    for (const m of media) {
      if (m.img_url && repMap.has(m.img_url)) {
        await ctx.db.patch(m._id, { img_url: repMap.get(m.img_url)! });
        mediaUpdated++;
      }
    }

    // 3. CMS Blocks
    const blocks = await ctx.db.query("cms_blocks").collect();
    for (const b of blocks) {
      let raw = typeof b.payload === "string" ? b.payload : JSON.stringify(b.payload);
      let changed = false;
      for (const [oldUrl, newUrl] of repMap.entries()) {
        if (raw.includes(oldUrl)) {
          raw = raw.split(oldUrl).join(newUrl);
          changed = true;
        }
      }
      if (changed) {
        await ctx.db.patch(b._id, { payload: typeof b.payload === "string" ? raw : JSON.parse(raw) });
        cmsUpdated++;
      }
    }

    return { productsUpdated, mediaUpdated, cmsUpdated };
  },
});
