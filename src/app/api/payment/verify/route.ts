import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, internal_order_id } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !internal_order_id) {
      return NextResponse.json({ error: "Missing cryptographic payload fields. Verification blocked." }, { status: 400 });
    }

    let secret = process.env.RAZORPAY_KEY_SECRET;
    
    const fs = require('fs');
    const path = require('path');
    try {
        const envData = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf-8');
        const sMatch = envData.match(/RAZORPAY_KEY_SECRET=(.+)/);
        if (sMatch) secret = sMatch[1].trim();
    } catch(e) {}

    if (!secret) {
       console.error("RAZORPAY_KEY_SECRET missing from environment.");
       return NextResponse.json({ error: "Internal server misconfiguration." }, { status: 500 });
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      // Signature perfectly valid - Elevate order status and lock in the external transaction ID
      await query(`UPDATE orders SET status = ?, razorpay_id = ? WHERE id = ?`, ['Processing', razorpay_payment_id, internal_order_id]);
      
      return NextResponse.json({ success: true, message: "Transaction Cryptographically Secured." });
    } else {
      return NextResponse.json({ error: "Invalid payment signature match." }, { status: 400 });
    }

  } catch(e) {
    console.error("Payment Verification Fatal Engine Error:", e);
    return NextResponse.json({ error: "Payment Sequence Aborted Securely." }, { status: 500 });
  }
}
