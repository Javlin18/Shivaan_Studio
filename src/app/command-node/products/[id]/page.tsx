import React from 'react';
import { query } from '@/lib/db';
import { notFound } from 'next/navigation';
import EditProductForm from '@/components/command-node/EditProductForm';

export default async function EditProductModule({ params }: { params: Promise<{ id: string }> }) {
  let product = null;
  let variants: any[] = [];
  let categories: any[] = [];
  let media: string[] = [];

  try {
     const resolvedParams = await params;
     const pData = await query(`SELECT * FROM products WHERE id = ?`, [resolvedParams.id]);
     if (pData.length === 0) {
        return notFound(); 
     }
     product = pData[0];

     const vData = await query(`SELECT * FROM product_variants WHERE product_id = ?`, [resolvedParams.id]);
     if (vData.length > 0) {
        variants = vData;
     }

     const mData = await query(`SELECT img_url FROM product_media WHERE product_id = ?`, [resolvedParams.id]) as any[];
     media = mData.map(m => m.img_url);

     const cData = await query(`SELECT * FROM categories ORDER BY id ASC`);
     categories = cData;

  } catch(e) {
     console.error("Hydration Failure:", e);
     return notFound();
  }

  return (
     <EditProductForm product={product} baseVariants={variants} categories={categories} baseMedia={media} />
  )
}
