import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// 1. Get Products UI Aggregation (Mimics LEFT JOIN product_variants)
export const getProductsAdmin = query({
  args: {},
  handler: async (ctx) => {
    // Collect all products
    const products = await ctx.db.query("products").order("desc").collect();
    
    // Map across the graph arrays natively
    const payload = await Promise.all(products.map(async (p) => {
       // Pull mathematical relations for each physical product dynamically
       const variants = await ctx.db.query("product_variants")
         .withIndex("by_product", q => q.eq("product_id", p._id))
         .collect();
       
       let total_stock = 0;
       variants.forEach(v => { total_stock += (v.stock || 0) });
       
       return {
         ...p,
         id: p._id, // Surface standard `id` for UI React compatibility
         total_stock: total_stock,
         variant_count: variants.length
       };
    }));

    return payload; 
  }
});

// 2. Base Categories UI Fetch
export const getCategoriesAdmin = query({
  args: {},
  handler: async (ctx) => {
     const categories = await ctx.db.query("categories").collect();
     return categories.map(c => ({ ...c, id: c._id }));
  }
});

// 3. Asset Injection Write Mutator (Mimics massive SQL transactional chains)
export const createProduct = mutation({
  args: {
    sku: v.string(),
    slug: v.string(),
    title: v.string(),
    description: v.string(),
    price: v.string(),
    base_img: v.string(),
    category: v.string(),
    tags: v.string(), // Extrapolated stringified array
    colors: v.optional(v.string()), // Raw stringified matrices
    variantsPayload: v.array(v.any()), // Extended JSON payload from node bridging
    mediaPayload: v.array(v.any())
  },
  handler: async (ctx, args) => {
    // A. Generate Top Root Node
    const productId = await ctx.db.insert("products", {
       sku: args.sku,
       slug: args.slug,
       title: args.title,
       description: args.description,
       price: args.price,
       base_img: args.base_img,
       category: args.category,
       tags: args.tags,
       colors: args.colors,
       is_archived: false
    });

    // B. Build Variant Graph Ties
    for (const v of args.variantsPayload) {
       await ctx.db.insert("product_variants", {
          product_id: productId,
          size: v.size,
          stock: v.stock,
          associated_color: v.associated_color || undefined
       });
    }

    // C. Build Media Gallery Nodes
    for (const m of args.mediaPayload) {
       await ctx.db.insert("product_media", {
          product_id: productId,
          img_url: m.url,
          associated_color: m.associated_color || undefined
       });
    }

    return productId;
  }
});

// 4. CMS Layout Engine Edge Mutators
export const getCmsBlock = query({
  args: { uid: v.string() },
  handler: async (ctx, args) => {
     const block = await ctx.db.query("cms_blocks").withIndex("by_uid", q => q.eq("uid", args.uid)).first();
     return block;
  }
});

export const upsertCmsBlock = mutation({
  args: { uid: v.string(), payload: v.any() },
  handler: async (ctx, args) => {
     const existing = await ctx.db.query("cms_blocks").withIndex("by_uid", q => q.eq("uid", args.uid)).first();
     if (existing) {
        await ctx.db.patch(existing._id, {
           payload: args.payload,
           is_active: true
        });
     } else {
        await ctx.db.insert("cms_blocks", {
           uid: args.uid,
           payload: args.payload,
           is_active: true
        });
     }
  }
});

// 5. Orders Aggregation Network
export const getOrdersAdmin = query({
  args: {},
  handler: async (ctx) => {
     const orders = await ctx.db.query("orders").order("desc").collect();
     
     const payload = await Promise.all(orders.map(async (o) => {
        // Users are loosely mapped via `o.user_id` which might be a string (email)
        let client_name = "Guest User";
        const client_email = o.user_id;

        const profile = await ctx.db.query("users")
           .withIndex("by_email", q => q.eq("email", o.user_id))
           .first();
           
        if (profile) {
           if (profile.name) client_name = profile.name;
        }

        return {
           id: o.display_id || o._id,
           total_amount: o.total_amount,
           status: o.status,
           created_at: new Date(o._creationTime).toISOString(),
           client_name,
           client_email
        };
     }));

     return payload;
  }
});

// 6. Deep Order Ledger extraction Node mappings
export const getOrderDetailsAdmin = query({
  args: { orderId: v.string() },
  handler: async (ctx, args) => {
     let order: any = null;
     
     // 1. Try fetching via native Convex Hash
     try {
        order = await ctx.db.get(args.orderId as Id<"orders">);
     } catch(e) {}
     
     // 2. Fallback to SQL-style Display ID
     if (!order) {
        order = await ctx.db.query("orders").filter(q => q.eq(q.field("display_id"), args.orderId)).first();
     }
     
     if (!order) return null;

     let userTarget = null;
     const profile = await ctx.db.query("users")
        .withIndex("by_email", q => q.eq("email", order.user_id))
        .first();
     if (profile) userTarget = profile;

     // Extract order items natively mapping backwards across the structural schema
     const oi = await ctx.db.query("order_items")
        .withIndex("by_order", q => q.eq("order_id", order._id))
        .collect();

     const items = await Promise.all(oi.map(async (i) => {
         const p = await ctx.db.get(i.product_id);
         return {
            ...i,
            title: p?.title,
            sku: p?.sku,
            base_img: p?.base_img
         };
     }));

     return {
        ...order,
        id: order.display_id || order._id,
        time_iso: new Date(order._creationTime).toISOString(),
        userTarget,
        items
     };
  }
});

// 7. Mutate Ledger status securely
export const updateOrderStatus = mutation({
  args: { orderId: v.string(), status: v.string() },
  handler: async (ctx, args) => {
     let targetId: any = null;
     try { targetId = await ctx.db.get(args.orderId as Id<"orders">); } catch(e) {}
     
     if (!targetId) {
         const o = await ctx.db.query("orders").filter(q => q.eq(q.field("display_id"), args.orderId)).first();
         if (o) targetId = o;
     }
     
     if (targetId) {
         await ctx.db.patch(targetId._id, { status: args.status });
     }
  }
});

// 8. Destruct Edge Node
export const destroyOrderAdmin = mutation({
  args: { orderId: v.string() },
  handler: async (ctx, args) => {
     let targetId: any = null;
     try { targetId = await ctx.db.get(args.orderId as Id<"orders">); } catch(e) {}
     
     if (!targetId) {
         const o = await ctx.db.query("orders").filter(q => q.eq(q.field("display_id"), args.orderId)).first();
         if (o) targetId = o;
     }

     if (targetId) {
         // A. Delete items
         const items = await ctx.db.query("order_items")
            .withIndex("by_order", q => q.eq("order_id", targetId._id))
            .collect();
         for (const item of items) {
             await ctx.db.delete(item._id);
         }
         // B. Delete ledger
         await ctx.db.delete(targetId._id);
     }
  }
});

export const patchLegacyOrder = mutation({
  args: {},
  handler: async (ctx) => {
     // Surgically fix hijacked order immediately
     const badOrder = await ctx.db.get("jh79g37pgmxcam303xeynscv9d8ftbgg" as Id<"orders">);
     if (badOrder) {
         await ctx.db.patch(badOrder._id, { user_id: 'kush.busines.18@gmaill.com' });
     }
     
     // Retroactively bind display_ids
     const orders = await ctx.db.query("orders").order("asc").collect();
     let count = 1;
     for (const o of orders) {
        if (!o.display_id) {
           await ctx.db.patch(o._id, { display_id: `ORD_${String(count).padStart(2, '0')}` });
        }
        count++;
     }
  }
});

// 9. Categories Routing Maps
export const addCategoryAdmin = mutation({
  args: { name: v.string(), slug: v.string() },
  handler: async (ctx, args) => {
     return await ctx.db.insert("categories", {
        name: args.name,
        slug: args.slug,
        sort_order: 0
     });
  }
});

export const updateCategoryAdmin = mutation({
  args: { id: v.id("categories"), name: v.string(), slug: v.string() },
  handler: async (ctx, args) => {
     await ctx.db.patch(args.id, {
        name: args.name,
        slug: args.slug
     });
  }
});

export const deleteCategoryAdmin = mutation({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
     await ctx.db.delete(args.id);
  }
});

// 10. Dashboard Telemetry Graph Reader
export const getDashboardMetricsAdmin = query({
  args: {
    timeframe: v.optional(v.union(v.literal("today"), v.literal("7d"), v.literal("30d"), v.literal("this_month"), v.literal("all_time")))
  },
  handler: async (ctx, args) => {
     const orders = await ctx.db.query("orders").collect();
     
     const now = new Date();
     let startTime = 0;
     
     if (args.timeframe === "today") {
       const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
       startTime = startOfToday.getTime();
     } else if (args.timeframe === "7d") {
       startTime = now.getTime() - (7 * 24 * 60 * 60 * 1000);
     } else if (args.timeframe === "this_month") {
       const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
       startTime = startOfMonth.getTime();
     } else if (args.timeframe === "all_time") {
       startTime = 0;
     } else {
       // Default 30d
       startTime = now.getTime() - (30 * 24 * 60 * 60 * 1000);
     }

     let totalRevenue = 0;
     let totalOrders = 0;
     let returnsPending = 0;
     
     for (const o of orders) {
        if (o._creationTime >= startTime) {
           totalOrders++;
           // User Request: Count total money if the transaction ID is actively collected
           if (o.razorpay_id || o.status === "Paid" || o.status === "Delivered") {
              totalRevenue += o.total_amount;
           }
        }
        if (o.status === "Return") {
           returnsPending++;
        }
     }

     const variants = await ctx.db.query("product_variants").collect();
     let lowStockAlerts = 0;
     for (const v of variants) {
        if (v.stock < 5) lowStockAlerts++;
     }

     return {
        totalRevenue,
        totalOrders,
        returnsPending,
        lowStockAlerts
     };
  }
});

// 11. Deep Edit Product Node
export const getProductDetailsAdmin = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
     const product = await ctx.db.get(args.productId);
     if (!product) return null;

     const variants = await ctx.db.query("product_variants")
        .withIndex("by_product", q => q.eq("product_id", args.productId))
        .collect();

     const media = await ctx.db.query("product_media")
        .withIndex("by_product", q => q.eq("product_id", args.productId))
        .collect();

     const categories = await ctx.db.query("categories").collect();

     return {
        product: { ...product, id: product._id },
        variants: variants.map(v => ({ ...v, id: v._id })),
        categories: categories.map(c => ({ ...c, id: c._id })),
        media: media.map(m => m.img_url)
     };
  }
});

// 12. Complete Override for Products
export const updateProductAdmin = mutation({
  args: {
    productId: v.id("products"),
    sku: v.optional(v.string()), 
    slug: v.string(),
    title: v.string(),
    description: v.string(),
    price: v.string(),
    base_img: v.string(),
    category: v.string(),
    tags: v.string(),
    colors: v.optional(v.string()), 
    rating: v.optional(v.string()),
    ships_in: v.optional(v.number()),
    is_new_badge: v.optional(v.boolean()),
    variantsPayload: v.array(v.any()),
    mediaPayload: v.array(v.any()),
    is_archived: v.boolean()
  },
  handler: async (ctx, args) => {
     await ctx.db.patch(args.productId, {
        slug: args.slug,
        title: args.title,
        description: args.description,
        price: args.price,
        base_img: args.base_img,
        category: args.category,
        tags: args.tags,
        colors: args.colors,
        rating: args.rating,
        ships_in: args.ships_in,
        is_new_badge: args.is_new_badge,
        is_archived: args.is_archived
     });

     // Purge legacy relations securely
     const variants = await ctx.db.query("product_variants").withIndex("by_product", q=>q.eq("product_id", args.productId)).collect();
     for (const v of variants) { await ctx.db.delete(v._id); }
     
     const media = await ctx.db.query("product_media").withIndex("by_product", q=>q.eq("product_id", args.productId)).collect();
     for (const m of media) { await ctx.db.delete(m._id); }

     // Re-inject pristine permutations
     for (const v of args.variantsPayload) {
        await ctx.db.insert("product_variants", {
           product_id: args.productId,
           size: v.size,
           stock: v.stock,
           associated_color: v.associated_color || undefined
        });
     }

     for (const m of args.mediaPayload) {
        await ctx.db.insert("product_media", {
           product_id: args.productId,
           img_url: m,
           associated_color: undefined
        });
     }
  }
});

// Targeted asset repair used when a Convex deployment has changed. Storage URLs
// belong to a single deployment, so they must be replaced after files are
// uploaded to the destination deployment. Keeping this mutation separate from
// the full product editor avoids touching stock, copy, and other product data.
export const setProductImages = mutation({
  args: {
    productId: v.id("products"),
    baseImg: v.string(),
    mediaUrls: v.array(v.string()),
    colors: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.productId, {
      base_img: args.baseImg,
      ...(args.colors !== undefined ? { colors: args.colors } : {}),
    });

    const existingMedia = await ctx.db.query("product_media")
      .withIndex("by_product", q => q.eq("product_id", args.productId))
      .collect();
    for (const media of existingMedia) {
      await ctx.db.delete(media._id);
    }

    for (const imageUrl of args.mediaUrls) {
      await ctx.db.insert("product_media", {
        product_id: args.productId,
        img_url: imageUrl,
      });
    }
  },
});

// 12.5. Create Product Overrides
export const createProductAdmin = mutation({
  args: {
    sku: v.optional(v.string()), 
    slug: v.string(),
    title: v.string(),
    description: v.string(),
    price: v.string(),
    base_img: v.string(),
    category: v.string(),
    tags: v.string(),
    colors: v.optional(v.string()), 
    rating: v.optional(v.string()),
    ships_in: v.optional(v.number()),
    is_new_badge: v.optional(v.boolean()),
    variantsPayload: v.array(v.any()),
    mediaPayload: v.array(v.any()),
    is_archived: v.boolean()
  },
  handler: async (ctx, args) => {
     const productId = await ctx.db.insert("products", {
        sku: args.sku,
        slug: args.slug,
        title: args.title,
        description: args.description,
        price: args.price,
        base_img: args.base_img,
        category: args.category,
        tags: args.tags,
        colors: args.colors,
        rating: args.rating,
        ships_in: args.ships_in,
        is_new_badge: args.is_new_badge,
        is_archived: args.is_archived
     });

     for (const v of args.variantsPayload) {
        await ctx.db.insert("product_variants", {
           product_id: productId,
           size: v.size,
           stock: v.stock,
           associated_color: v.associated_color || undefined
        });
     }

     for (const m of args.mediaPayload) {
        await ctx.db.insert("product_media", {
           product_id: productId,
           img_url: m,
           associated_color: undefined
        });
     }
     return productId;
  }
});

// 13. Deep Inventory Mapping
export const getInventoryAdmin = query({
  args: {},
  handler: async (ctx) => {
     const variants = await ctx.db.query("product_variants").collect();
     const payload = await Promise.all(variants.map(async (v) => {
         const p = await ctx.db.get(v.product_id);
         return {
            ...v,
            id: v._id,
            parent_title: p?.title || 'ORPHAN',
            parent_category: p?.category || 'NULL',
            parent_sku: p?.sku || 'NULL'
         };
     }));
     // sort asc stock
     return payload.sort((a,b) => a.stock - b.stock);
  }
});

// 14. Identity Profile Mapping
export const getCustomersAdmin = query({
  args: {},
  handler: async (ctx) => {
     const users = await ctx.db.query("users").order("desc").collect();
     
     const payload = await Promise.all(users.map(async (u) => {
        const userOrders = await ctx.db.query("orders")
           .withIndex("by_user", q => q.eq("user_id", u.email))
           .collect();
           
        let lt = 0;
        let count = 0;
        userOrders.forEach(o => {
           if (o.status !== "Return" && o.status !== "Refunded") {
             count++;
             lt += o.total_amount;
           }
        });

        return {
           ...u,
           id: u._id,
           created_at: new Date(u._creationTime).toISOString(),
           order_count: count,
           lifetime_value: lt
        };
     }));

     return payload;
  }
});

// 15. Referral Mapping
export const getReferralCodesAdmin = query({
  args: {},
  handler: async (ctx) => {
     const codes = await ctx.db.query("referral_codes").order("desc").collect();
     return codes.map(c => ({ ...c, id: c._id }));
  }
});

// 16. Spawn Referral Node
export const createReferralCodeAdmin = mutation({
  args: { code: v.string(), reward_type: v.string() },
  handler: async (ctx, args) => {
     const ex = await ctx.db.query("referral_codes").withIndex("by_code", q=>q.eq("code", args.code)).first();
     if (ex) return { success: false, error: "Node already exists." };

     await ctx.db.insert("referral_codes", {
        code: args.code,
        reward_type: args.reward_type,
        usage_count: 0
     });
     
     return { success: true };
  }
});

export const destroyProductAdmin = mutation({
  args: { id: v.string() },
  handler: async (ctx, args) => {
     const pId = ctx.db.normalizeId("products", args.id);
     if (!pId) return { success: false, error: "Invalid ID Structure" };
     
     const prod = await ctx.db.get(pId);
     if (!prod) return { success: true }; // Bulletproof: already deleted
     
     // Wipe dependent variants safely
     const vs = await ctx.db.query("product_variants").withIndex("by_product", q => q.eq("product_id", pId as any)).collect();
     for (const v of vs) {
         if (await ctx.db.get(v._id)) await ctx.db.delete(v._id);
     }
     
     // Wipe dependent media safely
     const medias = await ctx.db.query("product_media").withIndex("by_product", q => q.eq("product_id", pId as any)).collect();
     for (const m of medias) {
         if (await ctx.db.get(m._id)) await ctx.db.delete(m._id);
     }
     
     // Wipe root product
     if (await ctx.db.get(pId)) await ctx.db.delete(pId);
     return { success: true };
  }
});

export const archiveProductAdmin = mutation({
  args: { id: v.string(), is_archived: v.boolean() },
  handler: async (ctx, args) => {
     const pId = ctx.db.normalizeId("products", args.id);
     if (!pId) return { success: false, error: "Invalid ID Structure" };
     await ctx.db.patch(pId, { is_archived: args.is_archived });
     return { success: true };
  }
});
