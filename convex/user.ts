import { query } from "./_generated/server";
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

       // Maintain legacy field mappings
       return { ...o, id: o._id, items }; 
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
