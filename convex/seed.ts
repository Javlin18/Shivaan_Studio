import { mutation } from "./_generated/server";

export const categories = mutation({
  handler: async (ctx) => {
    // 1. Core Branches
    const westernId = await ctx.db.insert("categories", {
       name: "Western Wear",
       slug: "western",
       sort_order: 1
    });

    const ethnicId = await ctx.db.insert("categories", {
       name: "Ethnic Wear",
       slug: "ethnic",
       sort_order: 2
    });

    // 2. Western Children
    await ctx.db.insert("categories", { parent_id: westernId, name: "Suits", slug: "suits", sort_order: 1 });
    await ctx.db.insert("categories", { parent_id: westernId, name: "Blazers", slug: "blazers", sort_order: 2 });
    await ctx.db.insert("categories", { parent_id: westernId, name: "Shirts", slug: "shirts", sort_order: 3 });
    await ctx.db.insert("categories", { parent_id: westernId, name: "Pants", slug: "pants", sort_order: 4 });
    await ctx.db.insert("categories", { parent_id: westernId, name: "Tuxedos", slug: "tuxedos", sort_order: 5 });

    // 3. Ethnic Children
    await ctx.db.insert("categories", { parent_id: ethnicId, name: "Sherwani", slug: "sherwani", sort_order: 1 });
    await ctx.db.insert("categories", { parent_id: ethnicId, name: "Jodhpuri", slug: "jodhpuri", sort_order: 2 });
    await ctx.db.insert("categories", { parent_id: ethnicId, name: "Kurta Paizama", slug: "kurta-paizama", sort_order: 3 });
    await ctx.db.insert("categories", { parent_id: ethnicId, name: "Bandhgala", slug: "bandhgala", sort_order: 4 });

    return "Collections Matrix Seeded.";
  }
});

export const wipeCategories = mutation({
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    for (const cat of categories) {
       await ctx.db.delete(cat._id);
    }
    return "Collections Matrix Purged.";
  }
});
