import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Razorpay from "razorpay";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";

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
      return NextResponse.json({ error: "Unauthorized. Please Login." }, { status: 401 });
    }

    const { cartItems, cartTotal, saveAddress, addressObj, referralCode } = await req.json();

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    // Single unified Graph atomic sequence natively replacing ~6 sequential PostgreSQL INSERTS and SELECT loops!
    const orderId = await client.mutation(api.payments.createOrder, {
       email,
       cartItems: cartItems,
       cartTotal: cartTotal,
       addressObj: addressObj,
       referralCode: referralCode || undefined
    });

    // Razorpay External Order Integration
    const rzpKey = (process.env.RAZORPAY_KEY_ID || "").trim();
    const rzpSecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

    const razorpayInstance = new Razorpay({
      key_id: rzpKey,
      key_secret: rzpSecret,
    });

    const options = {
      amount: Math.round(cartTotal * 100), // convert rigorously to precise paise 
      currency: "INR",
      receipt: orderId
    };

    const razorpayOrder = await razorpayInstance.orders.create(options);

    return NextResponse.json({ 
      success: true, 
      orderId, // Internal database ID string
      razorpayOrderId: razorpayOrder.id, // External Razorpay verification ID string
      amount: options.amount,
      keyId: rzpKey 
    });

  } catch(e: any) {
    console.error("Checkout Transaction Fatal Engine Error:", e);
    return NextResponse.json({ 
      error: e?.message || "Unknown Platform Error"
    }, { status: 500 });
  }
}
