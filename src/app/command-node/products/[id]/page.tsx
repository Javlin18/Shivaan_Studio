import React from 'react';
import { notFound } from 'next/navigation';
import EditProductForm from '@/components/command-node/EditProductForm';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export default async function EditProductModule({ params }: { params: Promise<{ id: string }> }) {
  let product = null;
  let variants: any[] = [];
  let categories: any[] = [];
  let media: string[] = [];

  try {
     const resolvedParams = await params;
     const data = await client.query(api.admin.getProductDetailsAdmin, { productId: resolvedParams.id as Id<"products"> });
     
     if (!data) {
        return notFound(); 
     }
     
     product = data.product;
     variants = data.variants;
     categories = data.categories;
     media = data.media;
  } catch(e) {
     console.error("Hydration Failure:", e);
     return notFound();
  }

  return (
     <EditProductForm product={product} baseVariants={variants} categories={categories} baseMedia={media} />
  )
}
