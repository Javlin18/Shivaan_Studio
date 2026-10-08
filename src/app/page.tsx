import React from 'react';
import HaldenHomeView from './HaldenHomeView';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

import { unstable_cache } from "next/cache";

export const dynamic = 'force-dynamic';
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

const getCachedConfig = unstable_cache(
  async () => {
    try {
      const block = await client.query(api.admin.getCmsBlock, { uid: 'halden_homepage' });
      if (block && block.payload) {
        return typeof block.payload === 'string' ? JSON.parse(block.payload) : block.payload;
      }
    } catch (err) {
      console.error('[Homepage] Failed to extract Convex CMS mappings:', err);
    }
    return null;
  },
  ['homepage-config-matrix'],
  { revalidate: 60 }
);

const getCachedProducts = unstable_cache(
  async () => {
    try {
      return await client.query(api.catalog.getAllProducts, {});
    } catch (err) {
      console.error('[Homepage] Failed to extract products graph array natively:', err);
      return [];
    }
  },
  ['homepage-products-matrix'],
  { revalidate: 60 }
);

export default async function Home() {
  let config: any = await getCachedConfig();
  let products: any[] = await getCachedProducts();

  // Fallback layout algorithm retaining exact layout boundaries structurally mapped!
  if (!config) {
    config = {
      settings: { whatsapp: '910000000000', handle: '@shivaan.studio', announce: '' },
      hero: [{ title: 'Linen\nBeyond\nSummers', sub: 'Effortless. Refined. Timeless.', btn: 'Shop now', link: '#new', image: '', on: true }],
      occasions: [],
      banner: null,
      products: [],
      tabs: [],
      sliders: [],
      reviews: [],
      instagram: [],
      socials: [],
    };
  }

  return <HaldenHomeView config={config} products={products} />;
}
