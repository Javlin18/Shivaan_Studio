import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";

export const dynamic = 'force-dynamic';
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, phone, address } = await req.json();

    await client.mutation(api.user.updateProfile, {
       email: session.user.email,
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
