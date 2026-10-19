import Image from "next/image";
import Link from "next/link";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import ProductInteraction, { ProductColor } from "@/components/ProductInteraction";
import ProductGallery from "@/components/ProductGallery";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  
  const product = await client.query(api.catalog.getProductBySlug, { slug });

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

export const revalidate = 60;

export default async function ProductDetailPage({ params, searchParams }: { params: Promise<{ slug: string }>, searchParams: Promise<{ color?: string }> }) {
  const { slug } = await params;
  const { color } = await searchParams;
  
  const product = await client.query(api.catalog.getProductBySlug, { slug });

  if (!product) return notFound();

  // Parse color mapping dynamically from server payload
  let colors: ProductColor[] = [];
  const prodColors = (product as { colors?: ProductColor[] | string }).colors;
  try { if (prodColors) colors = (typeof prodColors === 'string' ? JSON.parse(prodColors) : prodColors) as ProductColor[]; } catch {}
  
  // Validate active color mapping structurally
  const activeColor = colors.find((c) => c.name.toLowerCase() === color?.toLowerCase()) || null;

  // Run media and suggested cross-sell queries in parallel
  const [mediaRows, suggested] = await Promise.all([
    client.query(api.catalog.getProductMedia, { 
      productId: product.id as Id<"products">, 
      color: activeColor ? activeColor.name : undefined 
    }),
    client.query(api.catalog.getSuggestions, { 
      currentProductId: product.id as Id<"products"> 
    })
  ]);

  // Construct final server gallery (if color has no hero, fallback to base)
  const baseImg = ((activeColor && (activeColor.baseHeroUrl as string)) || product.base_img || "") as string;
  let galleryImages: string[] = [baseImg];
  
  if (activeColor && mediaRows.length > 0) {
      galleryImages = [...(mediaRows as string[])];
      if (activeColor.baseHeroUrl && !galleryImages.includes(activeColor.baseHeroUrl as string)) {
         galleryImages.unshift(activeColor.baseHeroUrl as string);
      }
  } else if (!activeColor) {
      galleryImages = [baseImg, ...(mediaRows as string[])];
  }
  
  galleryImages = galleryImages.filter((img): img is string => typeof img === 'string' && img.trim() !== '');

  return (
    <>
    <main style={{ padding: '64px 32px 64px 32px', minHeight: '80vh', display: 'flex', gap: '64px' }} className="container flex-adaptive mobile-p-0">
      
      {/* Dynamic Interactive Gallery Framework */}
      <ProductGallery images={galleryImages} />

      {/* Right Product Info - Sticky */}
      <div className="mobile-no-pl" style={{ flex: 1, position: 'sticky', top: '120px', height: 'fit-content', paddingLeft: '32px' }}>
        
        {/* Breadcrumb */}
        <div style={{ marginBottom: '32px' }}>
          <span className="text-secondary" style={{ fontSize: '11px' }}>Home / Catalog / {product.title}</span>
        </div>

        {/* Title & Price (Override price dynamically if color matrix defines it) */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <h1 className="text-lg" style={{ fontSize: '18px', marginBottom: '8px', textTransform: 'capitalize', letterSpacing: '0.05em' }}>{product.title}</h1>
          </div>
          <span className="text-secondary" style={{ fontSize: '14px', display: 'block' }}>{activeColor && activeColor.price_string ? activeColor.price_string : product.price}</span>
        </div>

        <ProductInteraction 
          product={{
            ...product,
            colors,
            base_img: product.base_img || ""
          }} 
          activeColor={activeColor} 
          colors={colors} 
        />

      </div>
    </main>

    {/* Suggested Cross-Sell Module Extrapolated to Monolithic Block */}
    {suggested && suggested.length > 0 && (
      <section style={{ borderTop: '1px solid var(--color-lines)', paddingTop: '48px', paddingBottom: '110px', maxWidth: '1400px', margin: '0 auto', paddingLeft: '16px', paddingRight: '16px' }}>
          <style dangerouslySetInnerHTML={{ __html: `
            .rec-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
            @media (max-width: 900px) { .rec-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; } }
          `}} />
          <h2 style={{ marginBottom: '24px', textAlign: 'center', fontSize: '15px', letterSpacing: '0.15em', fontWeight: 400 }}>RECOMMENDATIONS</h2>
          <div className="rec-grid">
            {suggested.map((item) => (
              <Link href={`/catalog/${item.slug}`} key={item.id} style={{ display: 'flex', flexDirection: 'column', textDecoration: 'none', color: 'inherit' }}>
                <div style={{ position: 'relative', aspectRatio: '3/4', background: 'var(--color-studio)', marginBottom: '16px' }}>
                  {item.base_img && item.base_img.trim() !== '' ? (
                    <Image src={item.base_img} alt={item.title} fill sizes="(max-width: 768px) 50vw, 25vw" loading="lazy" style={{ objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mute)' }}>
                      <span style={{ fontSize: '10px', textTransform: 'uppercase' }}>No Image</span>
                    </div>
                  )}
                </div>
                <h3 className="text-sm" style={{ fontSize: '11px', marginBottom: '4px', textTransform: 'capitalize', letterSpacing: '0.05em', lineHeight: '1.4' }}>{item.title}</h3>
                <p className="text-secondary" style={{ fontSize: '11px' }}>{item.price}</p>
              </Link>
            ))}
          </div>
      </section>
    )}
    </>
  );
}
