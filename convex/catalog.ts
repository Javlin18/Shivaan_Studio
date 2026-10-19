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
         const targetName = catObj ? catObj.name.toLowerCase() : args.category.toLowerCase();
         const targetSlug = args.category.toLowerCase();
         
         products = products.filter(p => {
             if (!p.category) return false;
             const pCat = p.category.toLowerCase();
             return pCat === targetName || pCat === targetSlug;
         });
       } else if (args.derivedView) {
         // Resolve all children of this parent view
         const parentObj = allCategories.find(c => c.slug === args.derivedView);
         if (parentObj) {
            const children = allCategories.filter(c => c.parent_id === parentObj._id);
            const childNames = children.map(c => c.name.toLowerCase());
            const childSlugs = children.map(c => c.slug.toLowerCase());
            
            products = products.filter(p => {
               if (!p.category) return false;
               const pCat = p.category.toLowerCase();
               return childNames.includes(pCat) || childSlugs.includes(pCat);
            });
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
    const media = await ctx.db.query("product_media")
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
    const currentProduct = await ctx.db.get(args.currentProductId);
    if (!currentProduct) return [];
    
    const parsePrice = (val?: string) => {
      if (!val) return 0;
      return parseInt(val.replace(/[^\d]/g, ""), 10) || 0;
    };
    
    const currentPrice = parsePrice(currentProduct.price);
    
    let minLimit = 0;
    let maxLimit = 3500;
    if (currentPrice > 3000) {
       minLimit = 3000;
       maxLimit = 6000;
    }

    const allProducts = await ctx.db.query("products")
      .filter(q => q.neq(q.field("_id"), args.currentProductId))
      .filter(q => q.eq(q.field("is_archived"), false))
      .collect();
      
    const suggestions = allProducts
       .filter(p => {
          const px = parsePrice(p.price);
          return px >= minLimit && px <= maxLimit;
       })
       .slice(0, 4);
       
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
