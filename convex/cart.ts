import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Reactive Cloud Query: Replaces legacy SWR GET /api/cart
export const getCart = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const cartRecords = await ctx.db.query("cart_items")
      .withIndex("by_user", q => q.eq("user_id", args.userId))
      .collect();
      
    // Relational mapping (Replacing traditional SQL INNER JOIN)
    const populated = await Promise.all(cartRecords.map(async (item) => {
      const product = await ctx.db.get(item.product_id);
      return {
        id: product?._id, // Map Convex internal ID as legacy primary string identifier
        slug: product?.slug,
        title: product?.title,
        price: product?.price,
        size: item.size,
        imgSrc: product?.base_img,
        quantity: item.quantity
      }
    }));
    
    return { cartItems: populated.filter(p => p.id !== undefined) };
  }
});

// Realtime Cloud Mutation: Replaces REST POST /api/cart
export const upsertItem = mutation({
  args: { 
    userId: v.string(), 
    productId: v.id("products"), 
    size: v.string(), 
    quantity: v.number() 
  },
  handler: async (ctx, args) => {
    // Identical conflict resolution parsing to the legacy pg 'ON CONFLICT DO UPDATE'
    const existing = await ctx.db.query("cart_items")
      .withIndex("by_user", q => q.eq("user_id", args.userId))
      .filter(q => q.eq(q.field("product_id"), args.productId))
      .filter(q => q.eq(q.field("size"), args.size))
      .first();
      
    if (existing) {
       await ctx.db.patch(existing._id, { quantity: args.quantity });
    } else {
       await ctx.db.insert("cart_items", {
         user_id: args.userId,
         product_id: args.productId,
         size: args.size,
         quantity: args.quantity
       });
    }
  }
});

// Destructive Sub-Mutation: Replaces REST DELETE /api/cart
export const removeItem = mutation({
  args: { 
    userId: v.string(), 
    productId: v.id("products"), 
    size: v.optional(v.string()) 
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("cart_items")
      .withIndex("by_user", q => q.eq("user_id", args.userId))
      .filter(q => q.eq(q.field("product_id"), args.productId))
      .collect();
      
    for (const item of existing) {
       if (!args.size || item.size === args.size) {
         await ctx.db.delete(item._id);
       }
    }
  }
});
