import Image from "next/image";
import Link from "next/link";
import { query } from "@/lib/db";
import ProductInteraction from "@/components/ProductInteraction";
import ProductGallery from "@/components/ProductGallery";
import { notFound } from "next/navigation";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await query('SELECT * FROM products WHERE slug = ?', [slug]) as any[];
  const product = rows[0];

  if (!product) return notFound();

  const mediaRows = await query('SELECT img_url FROM product_media WHERE product_id = ?', [product.id]) as any[];
  const galleryImages = [product.base_img, ...mediaRows.map(row => row.img_url)];

  return (
    <main style={{ padding: '64px 32px 128px 32px', minHeight: '100vh', display: 'flex', gap: '64px' }} className="container">
      
      {/* Dynamic Interactive Gallery Framework */}
      <ProductGallery images={galleryImages} />

      {/* Right Product Info - Sticky */}
      <div style={{ flex: 1, position: 'sticky', top: '120px', height: 'fit-content', paddingLeft: '32px' }}>
        
        {/* Breadcrumb */}
        <div style={{ marginBottom: '32px' }}>
          <span className="text-secondary" style={{ fontSize: '11px' }}>Home / Catalog / {product.title}</span>
        </div>

        {/* Title & Price */}
        <div style={{ borderBottom: '1px solid var(--color-lines)', paddingBottom: '32px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <h1 className="text-lg" style={{ fontSize: '24px', marginBottom: '8px' }}>{product.title}</h1>
            {/* Heart Icon */}
            <button title="Wishlist">
              <svg viewBox="0 0 24 24" style={{ width: '24px', height: '24px', stroke: 'var(--color-dark)', strokeWidth: 1, cursor: 'pointer', fill: 'none' }}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
          </div>
          <span className="text-secondary" style={{ fontSize: '14px', display: 'block' }}>{product.price} (Incl. of all taxes)</span>
        </div>

        {/* Description */}
        <div style={{ marginBottom: '32px' }}>
          <p className="text-secondary" style={{ lineHeight: '1.8' }}>
            {product.description}
          </p>
          <p className="text-secondary" style={{ marginTop: '16px' }}>Model wears size S.</p>
        </div>

        <ProductInteraction product={product} />

      </div>

    </main>
  );
}
