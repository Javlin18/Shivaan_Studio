import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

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
      // Signature perfectly valid - Synchronize via Edge Graph mutation
      
      await client.mutation(api.payments.verifyPayment, { 
          internal_order_id: internal_order_id as Id<"orders">, 
          razorpay_payment_id: razorpay_payment_id 
      });

      // Email Extraction Sequence
      try {
         const orderMetadata: any = await client.query(api.admin.getOrderDetailsAdmin, { orderId: internal_order_id as Id<"orders"> });
         if (orderMetadata && orderMetadata.userTarget && orderMetadata.userTarget.email && process.env.BREVO_API_KEY) {
            
            const emailLayout = `
               <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111;">
                 <h1 style="text-align: center; text-transform: uppercase; letter-spacing: 2px;">Shivaan Couture</h1>
                 <h2 style="font-weight: 300; border-bottom: 1px solid #eee; padding-bottom: 20px;">Order Confirmation</h2>
                 <p>Dear ${orderMetadata.userTarget.name || 'Client'},</p>
                 <p>Your order <strong>${orderMetadata.display_id || internal_order_id}</strong> has been successfully processed and verified.</p>
                 <table style="width: 100%; border-collapse: collapse; margin-top: 30px; margin-bottom: 30px;">
                    <tr style="border-bottom: 1px solid #ddd;">
                      <th style="padding: 10px; text-align: left; text-transform: uppercase; font-size: 11px;">Item</th>
                      <th style="padding: 10px; text-align: right; text-transform: uppercase; font-size: 11px;">Quantity</th>
                    </tr>
                    ${(orderMetadata.items || []).map((item: any) => `
                        <tr>
                           <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 13px;">${item.title} <span style="color: #666; font-size: 11px;">(Size: ${item.size})</span></td>
                           <td style="padding: 10px; text-align: right; border-bottom: 1px solid #eee; font-size: 13px;">x${item.quantity || 1}</td>
                        </tr>
                    `).join('')}
                 </table>
                 <p style="font-weight: bold;">Grand Total: INR ${orderMetadata.total_amount.toLocaleString()}</p>
                 <p style="margin-top: 40px; font-size: 12px; color: #666;">You will receive another update when your order is dispatched.</p>
               </div>
            `;

            await fetch("https://api.brevo.com/v3/smtp/email", {
              method: 'POST',
              headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
              },
              body: JSON.stringify({
                sender: { name: "Shivaan Couture", email: process.env.BREVO_SENDER_EMAIL || "concierge@shivan.in" },
                to: [{ email: orderMetadata.userTarget.email }],
                subject: `Order Confirmed: ${orderMetadata.display_id || internal_order_id}`,
                htmlContent: emailLayout
              })
            });
         }
      } catch (err) {
         console.error("Order Transaction Email Dispatch Engine Failure:", err);
      }

      // Automatically force the structural NextJS cache to revalidate realtime stock changes across all admin surfaces
      revalidatePath('/command-node/products', 'page');
      revalidatePath('/command-node/inventory', 'page');
      revalidatePath('/command-node/customers', 'page');
      
      return NextResponse.json({ success: true, message: "Transaction Cryptographically Secured. Engine Notified." });
    } else {
      return NextResponse.json({ error: "Invalid payment signature match." }, { status: 400 });
    }

  } catch(e) {
    console.error("Payment Verification Fatal Engine Error:", e);
    return NextResponse.json({ error: "Payment Sequence Aborted Securely." }, { status: 500 });
  }
}
