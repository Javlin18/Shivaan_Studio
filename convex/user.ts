import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getVault = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    // 1. Fetch User Profile mapped natively
    const profile = await ctx.db.query("users")
       .withIndex("by_email", q => q.eq("email", args.email))
       .first();

    const userIdString = profile?._id || args.email; 

    // 2. Fetch Orders & Order Items via Graph traversal
    const rawOrders = await ctx.db.query("orders")
       .withIndex("by_user", q => q.eq("user_id", args.email))
       .collect();
    
    const ordersWithItems = await Promise.all(rawOrders.map(async (o) => {
       const oItems = await ctx.db.query("order_items")
          .withIndex("by_order", q => q.eq("order_id", o._id))
          .collect();
       
       const items = await Promise.all(oItems.map(async (oi) => {
           const p = await ctx.db.get(oi.product_id);
           return {
               order_id: o._id,
               size: oi.size,
               title: p?.title,
               price: p?.price,
               base_img: p?.base_img,
               slug: p?.slug
           };
       }));

       // Maintain legacy field mappings and hook display_ids properly
       return { 
           ...o, 
           id: o.display_id || o._id, 
           created_at: o._creationTime,
           items 
       }; 
    }));

    // 3. Fetch Wishlists & join product metadata
    const rawWishlist = await ctx.db.query("wishlists")
       .withIndex("by_user", q => q.eq("user_id", args.email))
       .collect();

    const wishlist = await Promise.all(rawWishlist.map(async (w) => {
       const p = await ctx.db.get(w.product_id);
       return {
           id: w._id,
           created_at: Date.now(),
           title: p?.title,
           price: p?.price,
           base_img: p?.base_img,
           slug: p?.slug
       };
    }));

    // 4. Returns
    const returns = await ctx.db.query("returns")
       .withIndex("by_user", q => q.eq("user_id", args.email))
       .collect();

    // 5. Recommendations (In-memory shuffling)
    const allProducts = await ctx.db.query("products").collect();
    const recommended = allProducts
       .filter(p => !rawWishlist.find(w => w.product_id === p._id))
       .sort(() => 0.5 - Math.random()) 
       .slice(0, 4)
       .map(p => ({ title: p.title, price: p.price, base_img: p.base_img, slug: p.slug }));

    return {
      profile: {
         id: profile?._id,
         name: profile?.name,
         email: profile?.email,
         phone: profile?.phone,
         address: profile?.address
      },
      orders: ordersWithItems,
      wishlist,
      returns,
      recommendations: recommended
    };
  }
});

export const toggleWishlist = mutation({
  args: { email: v.string(), productId: v.id("products"), intent: v.string() },
  handler: async (ctx, args) => {
     if (args.intent === 'add') {
         // Check idempotency natively to prevent collision nodes
         const existing = await ctx.db.query("wishlists")
            .withIndex("by_user_and_product", q => q.eq("user_id", args.email).eq("product_id", args.productId))
            .first();

         if (!existing) {
             await ctx.db.insert("wishlists", {
                user_id: args.email,
                product_id: args.productId
             });
         }
     } else if (args.intent === 'remove') {
         const existing = await ctx.db.query("wishlists")
            .withIndex("by_user_and_product", q => q.eq("user_id", args.email).eq("product_id", args.productId))
            .first();

         if (existing) {
             await ctx.db.delete(existing._id);
         }
     }
  }
});

export const addSubscriber = mutation({
  args: { email: v.string(), source: v.optional(v.string()) },
  handler: async (ctx, args) => {
     const existing = await ctx.db.query("subscribers")
        .withIndex("by_email", q => q.eq("email", args.email))
        .first();

     if (!existing) {
         await ctx.db.insert("subscribers", {
            email: args.email,
            source: args.source || "popup"
         });
     }
  }
});

export const updateProfile = mutation({
  args: { 
     email: v.string(), 
     name: v.optional(v.string()), 
     phone: v.optional(v.string()), 
     address: v.optional(v.string()) 
  },
  handler: async (ctx, args) => {
     const profile = await ctx.db.query("users")
        .withIndex("by_email", q => q.eq("email", args.email))
        .first();

     if (!profile) throw new Error("Identity unauthorized.");

     const updates: any = {};
     if (args.name !== undefined) updates.name = args.name;
     if (args.phone !== undefined) updates.phone = args.phone;
     if (args.address !== undefined) updates.address = args.address;

     if (Object.keys(updates).length > 0) {
         await ctx.db.patch(profile._id, updates);
     }
  }
});
