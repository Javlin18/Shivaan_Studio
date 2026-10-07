import React from 'react';
import HaldenHomeView from './HaldenHomeView';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

export const dynamic = 'force-dynamic';
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export default async function Home() {
  let config: any = null;
  let products: any[] = [];

  // Load CMS layout config securely via natively indexed Convex variables
  try {
    const block = await client.query(api.admin.getCmsBlock, { uid: 'halden_homepage' });
    if (block && block.payload) {
      config = typeof block.payload === 'string'
        ? JSON.parse(block.payload)
        : block.payload;
    }
  } catch (err) {
    console.error('[Homepage] Failed to extract Convex CMS mappings:', err);
  }

  // Bind live products via catalog graph variables dynamically mapped to native Edge parameters
  try {
    products = await client.query(api.catalog.getAllProducts, {});
  } catch (err) {
    console.error('[Homepage] Failed to extract products graph array natively:', err);
  }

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
