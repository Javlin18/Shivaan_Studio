import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";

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
    if (!email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, phone, address } = await req.json();

    await client.mutation(api.user.updateProfile, {
       email,
       name: name !== undefined ? name : undefined,
       phone: phone !== undefined ? phone : undefined,
       address: address !== undefined ? address : undefined
    });

    return NextResponse.json({ success: true, message: "Profile successfully updated securely." });
  } catch(e) {
    console.error("Profile Mutator Error:", e);
    return NextResponse.json({ error: "Server failed to update profile graph." }, { status: 500 });
  }
}
