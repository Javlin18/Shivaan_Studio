import Image from "next/image";
import Link from "next/link";
import { query } from "@/lib/db";
import ProductInteraction from "@/components/ProductInteraction";
import ProductGallery from "@/components/ProductGallery";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const rows = await query('SELECT title, description, tags FROM products WHERE slug = ? AND (is_archived = FALSE OR is_archived IS NULL)', [slug]) as any[];
  const product = rows[0];

  if (!product) return { title: 'Product Not Found' };

  let keywords: string[] = [];
  try {
     const t = typeof product.tags === 'string' ? JSON.parse(product.tags) : product.tags;
     keywords = Array.isArray(t) ? t : [];
  } catch(e) {}

  return {
    title: `${product.title.toUpperCase()} | SHIVAAN`,
    description: product.description?.substring(0, 160) || '',
    keywords: keywords.join(', '),
  };
}

export default async function ProductDetailPage({ params, searchParams }: { params: Promise<{ slug: string }>, searchParams: Promise<{ color?: string }> }) {
  const { slug } = await params;
  const { color } = await searchParams;
  const rows = await query('SELECT * FROM products WHERE slug = ? AND (is_archived = FALSE OR is_archived IS NULL)', [slug]) as any[];
  const product = rows[0];

  if (!product) return notFound();

  // Parse color mapping dynamically from server payload
  let colors = [];
  try { if (product.colors) colors = typeof product.colors === 'string' ? JSON.parse(product.colors) : product.colors; } catch(e) {}
  
  // Validate active color mapping structurally
  const activeColor = colors.find((c: any) => c.name.toLowerCase() === color?.toLowerCase()) || null;

  // Filter gallery natively
  let mediaRows = [];
  if (activeColor) {
      mediaRows = await query('SELECT img_url FROM product_media WHERE product_id = ? AND associated_color = ?', [product.id, activeColor.name]) as any[];
  } else {
      mediaRows = await query('SELECT img_url FROM product_media WHERE product_id = ? AND (associated_color IS NULL OR associated_color = \'\')', [product.id]) as any[];
  }

  // Construct final server gallery (if color has no hero, fallback to base)
  const baseImg = activeColor && activeColor.baseHeroUrl ? activeColor.baseHeroUrl : product.base_img;
  let galleryImages = [baseImg];
  
  if (activeColor && mediaRows.length > 0) {
      galleryImages = [...mediaRows.map(r => r.img_url)];
      if (activeColor.baseHeroUrl && !galleryImages.includes(activeColor.baseHeroUrl)) {
         galleryImages.unshift(activeColor.baseHeroUrl);
      }
  } else if (!activeColor) {
      galleryImages = [baseImg, ...mediaRows.map(row => row.img_url)];
  }
  
  galleryImages = galleryImages.filter(img => img && img.trim() !== '');
  
  const suggested = await query('SELECT * FROM products WHERE id != ? AND (is_archived = FALSE OR is_archived IS NULL) LIMIT 4', [product.id]) as any[];

  return (
    <main style={{ padding: '64px 32px 128px 32px', minHeight: '100vh', display: 'flex', gap: '64px' }} className="container flex-adaptive mobile-p-0">
      
      {/* Dynamic Interactive Gallery Framework */}
      <ProductGallery images={galleryImages} />

      {/* Right Product Info - Sticky */}
      <div className="mobile-no-pl" style={{ flex: 1, position: 'sticky', top: '120px', height: 'fit-content', paddingLeft: '32px' }}>
        
        {/* Breadcrumb */}
        <div style={{ marginBottom: '32px' }}>
          <span className="text-secondary" style={{ fontSize: '11px' }}>Home / Catalog / {product.title}</span>
        </div>

        {/* Title & Price (Override price dynamically if color matrix defines it) */}
        <div style={{ paddingBottom: '32px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <h1 className="text-lg" style={{ fontSize: '18px', marginBottom: '8px', textTransform: 'capitalize', letterSpacing: '0.05em' }}>{product.title}</h1>
          </div>
          <span className="text-secondary" style={{ fontSize: '14px', display: 'block' }}>{activeColor && activeColor.price_string ? activeColor.price_string : product.price}</span>
        </div>

        <ProductInteraction product={product} activeColor={activeColor} colors={colors} />

        {/* Suggested Cross-Sell Module - Gaurav Gupta Style Carousel */}
        <div style={{ marginTop: '96px', borderTop: '1px solid var(--color-lines)', paddingTop: '64px' }}>
            <h2 style={{ marginBottom: '48px', textAlign: 'center', fontSize: '15px', letterSpacing: '0.15em', fontWeight: 400 }}>RECOMMENDATIONS</h2>
            <div className="mobile-swipe-gallery" style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
              {suggested.map((item: any) => (
                <Link href={`/catalog/${item.slug}`} key={item.id} style={{ display: 'block', textDecoration: 'none', color: 'inherit', flex: '0 0 70%' }}>
                  <div style={{ position: 'relative', aspectRatio: '3/4', background: 'var(--color-studio)', marginBottom: '12px' }}>
                    {item.base_img && item.base_img.trim() !== '' ? (
                      <Image src={item.base_img} alt={item.title} fill style={{ objectFit: 'cover' }} unoptimized />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mute)' }}>
                        <span style={{ fontSize: '10px', textTransform: 'uppercase' }}>No Image</span>
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm" style={{ fontSize: '11px', marginBottom: '4px', textTransform: 'capitalize' }}>{item.title}</h3>
                  <p className="text-secondary" style={{ fontSize: '11px' }}>{item.price}</p>
                </Link>
              ))}
            </div>
        </div>

      </div>

    </main>
  );
}
