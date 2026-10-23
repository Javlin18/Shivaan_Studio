import React from 'react';
import HaldenHomeView from './HaldenHomeView';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

export const revalidate = 60;
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

const getCachedConfig = async () => {
    try {
      const block = await client.query(api.admin.getCmsBlock, { uid: 'halden_homepage' });
      if (block && block.payload) {
        return typeof block.payload === 'string' ? JSON.parse(block.payload) : block.payload;
      }
    } catch (err) {
      console.error('[Homepage] Failed to extract Convex CMS mappings:', err);
    }
    return null;
  };

const getCachedProducts = async () => {
    try {
      return await client.query(api.catalog.getAllProducts, {});
    } catch (err) {
      console.error('[Homepage] Failed to extract products graph array natively:', err);
      return [];
    }
  };

export default async function Home() {
  const [cachedConfig, products] = await Promise.all([
    getCachedConfig(),
    getCachedProducts()
  ]);

  // Fallback layout algorithm retaining exact layout boundaries structurally mapped!
  const config = cachedConfig || {
    settings: { whatsapp: '919179794447', handle: '@shivaan.studio', announce: '' },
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

  return <HaldenHomeView config={config} products={products} />;
}
