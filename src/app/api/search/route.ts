import { NextResponse } from 'next/server';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');

    if (!q || q.trim() === '') {
      return NextResponse.json({ results: [] });
    }

    // Call native Convex edge logic encapsulating the wildcard filter
    const products = await client.query(api.catalog.getAllProducts, { 
      q: q.trim() 
    });
    
    // Maintain rigid API structure returning exactly 16 subset items 
    return NextResponse.json({ results: products.slice(0, 16) });
    
  } catch (error) {
    console.error("Search API Routing Error:", error);
    return NextResponse.json({ error: "Failed to pull catalog graphs." }, { status: 500 });
  }
}
