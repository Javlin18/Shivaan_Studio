import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Razorpay from "razorpay";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized. Please Login." }, { status: 401 });
    }

    const { cartItems, cartTotal, saveAddress, addressObj, referralCode } = await req.json();

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    // Single unified Graph atomic sequence natively replacing ~6 sequential PostgreSQL INSERTS and SELECT loops!
    const orderId = await client.mutation(api.payments.createOrder, {
       email: session.user.email,
       cartItems: cartItems,
       cartTotal: cartTotal,
       addressObj: addressObj,
       referralCode: referralCode || undefined
    });

    // Razorpay External Order Integration
    let rzpKey = process.env.RAZORPAY_KEY_ID as string;
    let rzpSecret = process.env.RAZORPAY_KEY_SECRET as string;
    
    const fs = require('fs');
    try {
        const envData = fs.readFileSync('/Users/apple/Desktop/shivan.in/.env.local', 'utf-8');
        const kMatch = envData.match(/RAZORPAY_KEY_ID=(.+)/);
        const sMatch = envData.match(/RAZORPAY_KEY_SECRET=(.+)/);
        if (kMatch) rzpKey = kMatch[1].trim();
        if (sMatch) rzpSecret = sMatch[1].trim();
    } catch(e) {}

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
