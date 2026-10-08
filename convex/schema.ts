import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Ported exactly from lib/db.ts PostgreSQL Constraints
export default defineSchema({
  users: defineTable({
    name: v.optional(v.string()),
    email: v.string(),
    image: v.optional(v.string()),
    phone: v.optional(v.string()),
    address: v.optional(v.string()), // Historically TEXT
    password: v.optional(v.string()),
    otp_code: v.optional(v.string()),
    otp_expiry: v.optional(v.number()), // Replaced TIMESTAMP with number equivalent
    email_verified: v.boolean(),
  }).index("by_email", ["email"]),

  orders: defineTable({
    user_id: v.string(), // Legacy NextAuth UUID compat
    display_id: v.optional(v.string()), // Sequential user-friendly ID (e.g. ORD_01)
    total_amount: v.number(), // DECIMAL(10, 2)
    status: v.string(), // Default 'Pending Payment'
    razorpay_id: v.optional(v.string()),
    referral_code: v.optional(v.string()),
    shipping_address: v.optional(v.any()), // JSON column
  }).index("by_user", ["user_id"]),

  categories: defineTable({
    parent_id: v.optional(v.id("categories")),
    name: v.string(),
    slug: v.string(),
    size_chart_template_id: v.optional(v.string()),
    sort_order: v.number(),
  }).index("by_slug", ["slug"]),

  products: defineTable({
    sku: v.optional(v.string()),
    slug: v.string(),
    title: v.string(),
    description: v.optional(v.string()), // TEXT
    price: v.string(), // Kept string as requested in old schema
    base_img: v.optional(v.string()),
    category: v.optional(v.string()),
    tags: v.optional(v.any()), // JSON
    colors: v.optional(v.string()), 
    rating: v.optional(v.string()),
    ships_in: v.optional(v.number()),
    is_new_badge: v.optional(v.boolean()),
    is_archived: v.boolean(),
  }).index("by_slug", ["slug"])
    .index("by_category", ["category"]),

  product_variants: defineTable({
    product_id: v.id("products"),
    size: v.string(),
    stock: v.number(),
    associated_color: v.optional(v.string()),
  }).index("by_product", ["product_id"]),

  product_media: defineTable({
    product_id: v.id("products"),
    img_url: v.string(),
    associated_color: v.optional(v.string()),
  }).index("by_product", ["product_id"]),

  cart_items: defineTable({
    user_id: v.string(), // Legacy NextAuth UUID compat // Foreign Key simulation
    product_id: v.id("products"),
    size: v.string(),
    quantity: v.number(),
  }).index("by_user", ["user_id"])
    .index("by_product", ["product_id"]),

  order_items: defineTable({
    order_id: v.id("orders"),
    product_id: v.id("products"),
    size: v.string(),
  }).index("by_order", ["order_id"]),

  wishlists: defineTable({
    user_id: v.string(), // Legacy NextAuth UUID compat
    product_id: v.id("products"),
  })
    .index("by_user", ["user_id"])
    .index("by_user_and_product", ["user_id", "product_id"]), // For composite unique querying

  returns: defineTable({
    user_id: v.string(), // Legacy NextAuth UUID compat
    order_id: v.id("orders"),
    status: v.string(),
    reason: v.optional(v.string())
  }).index("by_user", ["user_id"]),

  referral_codes: defineTable({
    code: v.string(),
    usage_count: v.number(),
    reward_type: v.optional(v.string())
  }).index("by_code", ["code"]),

  subscribers: defineTable({
    email: v.string(),
    source: v.optional(v.string())
  }).index("by_email", ["email"]),

  cms_blocks: defineTable({
    uid: v.string(), 
    payload: v.any(),
    is_active: v.boolean()
  }).index("by_uid", ["uid"])
});
