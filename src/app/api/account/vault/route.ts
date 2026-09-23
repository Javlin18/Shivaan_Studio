import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = session.user.email;
    const userRows: any = await query(`SELECT id, name, email, phone, address FROM users WHERE email = ?`, [email]);
    if (userRows.length === 0) return NextResponse.json({ error: "User not found" }, { status: 404 });
    
    const user = userRows[0];
    const userId = user.id;

    // 1. Fetch Orders & Rich Cart Aggregation
    const orders: any = await query(`SELECT * FROM orders WHERE user_id = ? AND status != 'Pending Payment' ORDER BY created_at DESC`, [userId]);
    
    // O(N) Hash Map Injection eradicating N+1 SQL Loops
    if (orders.length > 0) {
      const orderIds = orders.map((o: any) => o.id);
      const orderPlaceholders = orderIds.map(() => '?').join(',');
      
      const allItems: any = await query(`
         SELECT oi.order_id, oi.size, p.title, p.price, p.base_img, p.slug 
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id IN (${orderPlaceholders})
      `, orderIds);
      
      // Reduce items into O(1) Memory Dictionary
      const itemDictionary: Record<string, any[]> = {};
      allItems.forEach((item: any) => {
         if (!itemDictionary[item.order_id]) itemDictionary[item.order_id] = [];
         itemDictionary[item.order_id].push(item);
      });
      
      // Distribute payload back into orders
      for (let order of orders) {
         order.items = itemDictionary[order.id] || [];
      }
    }

    // 2. Fetch Wishlist Items with Product Metadata
    const wishlist = await query(`
      SELECT w.id, w.created_at, p.title, p.price, p.base_img, p.slug 
      FROM wishlists w 
      JOIN products p ON w.product_id = p.id 
      WHERE w.user_id = ? 
      ORDER BY w.created_at DESC
    `, [userId]);

    // 3. Fetch Returns
    const returns = await query(`SELECT * FROM returns WHERE user_id = ? ORDER BY created_at DESC`, [userId]);

    // 4. Fetch Recommendations (Bespoke AI Emulation utilizing scalable Node.js Fisher-Yates array permutation)
    let recommendations: any = await query(`
      SELECT title, price, base_img, slug 
      FROM products 
      WHERE id NOT IN (SELECT product_id FROM wishlists WHERE user_id = ?) 
      LIMIT 100
    `, [userId]);

    // O(N) V8 Array Shuffle offloading the heavy `ORDER BY RAND()` calculation out of MySQL tablespace
    for (let i = recommendations.length - 1; i > 0; i--) {
       const j = Math.floor(Math.random() * (i + 1));
       [recommendations[i], recommendations[j]] = [recommendations[j], recommendations[i]];
    }
    recommendations = recommendations.slice(0, 4);

    return NextResponse.json({
      profile: {
         id: user.id,
         name: user.name,
         email: user.email,
         phone: user.phone,
         address: user.address
      },
      orders,
      wishlist,
      returns,
      recommendations
    });

  } catch(e) {
    console.error("Vault Aggregation Error:", e);
    return NextResponse.json({ error: "Failed to fetch vault data" }, { status: 500 });
  }
}
