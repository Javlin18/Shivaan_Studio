import React from "react";
import CMSBuilder from "./CMSBuilder";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export default async function CMSPage() {
  let initialConfig = null;
  let allProducts: any[] = [];
  
  try {
    const block = await client.query(api.admin.getCmsBlock, { uid: 'halden_homepage' });
    if (block && block.payload) {
       initialConfig = typeof block.payload === "string" ? JSON.parse(block.payload) : block.payload;
    }
  } catch (e) {
    console.error("CMS page: failed to load config from DB", e);
  }

  try {
    allProducts = await client.query(api.catalog.getAllProducts, {});
  } catch (e) {
    console.error("CMS page: failed to load products config", e);
  }

  return <CMSBuilder initialConfig={initialConfig} allProducts={allProducts} />;
}
