import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

export const dynamic = 'force-dynamic';
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

async function getAuthEmail(req: Request): Promise<string | null> {
  try {
    const token = await getToken({ req: req as any, secret: process.env.NEXTAUTH_SECRET });
    if (token?.email) return token.email as string;
  } catch {}
  try {
    const session = await getServerSession(authOptions);
    return session?.user?.email || null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const email = await getAuthEmail(req);
    if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { productId } = await req.json();
    
    // Abstract the exact mapping over to the Edge runtime graph mutator idempotently!
    await client.mutation(api.user.toggleWishlist, {
       email,
       productId: productId as Id<"products">,
       intent: "add"
    });

    return NextResponse.json({ success: true, message: "Added to Vault" });
  } catch(e) {
    console.error("Wishlist POST Error:", e);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const email = await getAuthEmail(req);
    if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    
    await client.mutation(api.user.toggleWishlist, {
       email,
       productId: productId as Id<"products">,
       intent: "remove"
    });

    return NextResponse.json({ success: true, message: "Removed from Vault" });
  } catch(e) {
    console.error("Wishlist DELETE Error:", e);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
