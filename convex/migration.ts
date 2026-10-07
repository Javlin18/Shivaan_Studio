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
