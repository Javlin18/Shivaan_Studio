import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = session.user.email;
    const { name, phone, address } = await req.json();

    const updates: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (address !== undefined) {
      updates.push('address = ?');
      values.push(address);
    }

    if (updates.length > 0) {
      values.push(email);
      await query(`UPDATE users SET ${updates.join(', ')} WHERE email = ?`, values);
    }

    return NextResponse.json({ success: true, message: "Profile successfully updated securely." });
  } catch(e) {
    console.error("Profile Mutator Error:", e);
    return NextResponse.json({ error: "Server failed to update database." }, { status: 500 });
  }
}
