import { query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

export const getAllProducts = query({
  args: { 
    q: v.optional(v.string()), 
    category: v.optional(v.string()), 
    derivedView: v.optional(v.string()) 
  },
  handler: async (ctx, args) => {
    // Traverse physical Graph table natively
    let products = await ctx.db.query("products").collect();
    
    // 1. Strip strictly archived items
    products = products.filter(p => !p.is_archived);

    // 2. Perform Javascript Memory Filtering replicating SQL conditional chains
    if (args.q) {
      const qs = args.q.toLowerCase();
      products = products.filter(p => 
         p.title.toLowerCase().includes(qs) || 
         (p.category && p.category.toLowerCase().includes(qs)) || 
         (p.tags && JSON.stringify(p.tags).toLowerCase().includes(qs))
      );
    } else {
       const allCategories = await ctx.db.query("categories").collect();
       
       if (args.category) {
         // Direct lookup by slug
         const catObj = allCategories.find(c => c.slug === args.category);
         const targetName = catObj ? catObj.name : args.category;
         products = products.filter(p => p.category?.toLowerCase() === targetName.toLowerCase());
       } else if (args.derivedView) {
         // Resolve all children of this parent view
         const parentObj = allCategories.find(c => c.slug === args.derivedView);
         if (parentObj) {
            const childNames = allCategories.filter(c => c.parent_id === parentObj._id).map(c => c.name.toLowerCase());
            products = products.filter(p => p.category && childNames.includes(p.category.toLowerCase()));
         }
       }
    }

    // 3. Replicate deterministic DESC sorting algorithm via Convex _creationTime
    products.sort((a, b) => b._creationTime - a._creationTime);

    // Ensure _id translates natively as the standard "id" variable structurally tied to the DOM components via ETL!
    return products.map(p => ({ ...p, id: p._id }));
  }
});

export const getProductBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const product = await ctx.db.query("products")
      .withIndex("by_slug", q => q.eq("slug", args.slug))
      .filter(q => q.eq(q.field("is_archived"), false))
      .first();

    if (!product) return null;
    return { ...product, id: product._id };
  }
});

export const getProductMedia = query({
  args: { productId: v.id("products"), color: v.optional(v.string()) },
  handler: async (ctx, args) => {
    // Emulates physical LEFT JOIN conditional mapping
    let media = await ctx.db.query("product_media")
      .withIndex("by_product", q => q.eq("product_id", args.productId))
      .collect();

    // Since product_media table in old schema doesn't have `associated_color` mapped in our current Convex schema yet, 
    // it will return everything. We'll leave it as a block array, mimicking existing structure!
    return media.map(m => m.img_url);
  }
});

export const getSuggestions = query({
  args: { currentProductId: v.id("products") },
  handler: async (ctx, args) => {
    // Natively pulling limits directly from the DB layer
    const suggestions = await ctx.db.query("products")
      .filter(q => q.neq(q.field("_id"), args.currentProductId))
      .filter(q => q.eq(q.field("is_archived"), false))
      .take(4);
    
    return suggestions.map(p => ({ ...p, id: p._id }));
  }
});

export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    return categories.map(c => ({ ...c, id: c._id }));
  }
});
