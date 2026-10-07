import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

export const dynamic = 'force-dynamic';
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { productId } = await req.json();
    
    // Abstract the exact mapping over to the Edge runtime graph mutator idempotently!
    await client.mutation(api.user.toggleWishlist, {
       email: session.user.email,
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
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    
    await client.mutation(api.user.toggleWishlist, {
       email: session.user.email,
       productId: productId as Id<"products">,
       intent: "remove"
    });

    return NextResponse.json({ success: true, message: "Removed from Vault" });
  } catch(e) {
    console.error("Wishlist DELETE Error:", e);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
