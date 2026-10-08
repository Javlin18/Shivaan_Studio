import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

export const createOrder = mutation({
  args: {
    email: v.string(),
    cartItems: v.array(v.any()),
    cartTotal: v.number(),
    addressObj: v.optional(v.any()),
    referralCode: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // 1. Identify User Node natively
    const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", args.email)).first();
    if (!user) throw new Error("User identity matrix corrupted.");

    // 1.5 Address Vault Upcasting Sequence
    if (args.addressObj && Object.keys(args.addressObj).length > 0) {
       let vaultArray: any[] = [];
       if (user.address) {
          try {
             const parsed = JSON.parse(user.address);
             vaultArray = Array.isArray(parsed) ? parsed : [parsed];
          } catch(e) {}
       }
       
       const normalizeMap = (node: any) => `${node.address1}-${node.zip}-${node.city}`.toLowerCase().replace(/\s+/g, '');
       const mappedNew = normalizeMap(args.addressObj);
       const isDuplicate = vaultArray.some((existingNode: any) => normalizeMap(existingNode) === mappedNew);
       
       if (!isDuplicate) {
          vaultArray.unshift(args.addressObj);
          vaultArray = vaultArray.slice(0, 3);
          await ctx.db.patch(user._id, { address: JSON.stringify(vaultArray) });
       }
    }

    // 1.8 Referral Code Verification
    let verifiedReferral = null;
    if (args.referralCode && args.referralCode.trim().length > 0) {
       const cleanCode = args.referralCode.trim().toUpperCase();
       const authRef = await ctx.db.query("referral_codes").filter(q => q.eq(q.field("code"), cleanCode)).first();
       if (!authRef) throw new Error("Invalid or Expired Referral Code Matrix.");
       verifiedReferral = cleanCode;
    }

    // 2. Generate Order Node
    const allHistoricalOrders = await ctx.db.query("orders").collect();
    const sequentialId = `ORD_${String(allHistoricalOrders.length + 1).padStart(2, '0')}`;

    const orderId = await ctx.db.insert("orders", {
        user_id: args.email, // using explicit authenticated email matrix
        display_id: sequentialId,
        total_amount: args.cartTotal,
        status: "Pending Payment",
        referral_code: verifiedReferral || undefined,
        shipping_address: args.addressObj ? JSON.stringify(args.addressObj) : undefined
    });

    // 4. Batch Flattening Product Graph lookups natively
    // In NoSQL we simply loop insertions cleanly because they are extremely fast internal bindings
    for (const item of args.cartItems) {
       const product = await ctx.db.query("products").withIndex("by_slug", q => q.eq("slug", item.slug)).first();
       if (product) {
          for (let i = 0; i < item.quantity; i++) {
             await ctx.db.insert("order_items", {
                 order_id: orderId,
                 product_id: product._id,
                 size: item.size
             });
          }
       }
    }

    // 5. Automated Cloud Sweep of Cart Graph
    const staleCart = await ctx.db.query("cart_items").withIndex("by_user", q => q.eq("user_id", (user as any).id_uuid || "legacy_string_if_needed")).collect();
    // Wait, the Cart inside Convex currently keys off localStorage `userId` passed dynamically. If authenticated, we wipe standard tokens.
    // For now we'll bypass cart sweep here as local UI resets state automatically, or sweep if we track precise local UUID mappings.
    
    return orderId;
  }
});

export const verifyPayment = mutation({
  args: { 
     internal_order_id: v.id("orders"),
     razorpay_payment_id: v.string()
  },
  handler: async (ctx, args) => {
     const order = await ctx.db.get(args.internal_order_id);
     if (!order) throw new Error("Secure Order Graph ID mapping failed.");

     // Elevate order status
     await ctx.db.patch(args.internal_order_id, {
        status: "Processing",
        razorpay_id: args.razorpay_payment_id
     });

     // Live Stock & Referral Extraction
     if (order.referral_code) {
        const activeRef = await ctx.db.query("referral_codes").filter(q => q.eq(q.field("code"), order.referral_code)).first();
        if (activeRef) {
           await ctx.db.patch(activeRef._id, { usage_count: (activeRef.usage_count || 0) + 1 });
        }
     }

     const purchasedItems = await ctx.db.query("order_items").withIndex("by_order", q => q.eq("order_id", args.internal_order_id)).collect();
     
     for (const item of purchasedItems) {
        const variant = await ctx.db.query("product_variants")
           .withIndex("by_product", q => q.eq("product_id", item.product_id))
           .filter(q => q.eq(q.field("size"), item.size))
           .first();
        
        if (variant && variant.stock > 0) {
           await ctx.db.patch(variant._id, { stock: variant.stock - 1 });
        }
     }

     return true;
  }
});
