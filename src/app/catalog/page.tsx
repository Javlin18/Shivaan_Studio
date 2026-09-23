import ProductCard from "@/components/ProductCard";
import FilterBar from "@/components/FilterBar";
import { query } from "@/lib/db";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  let products;
  
  if (category) {
    products = await query('SELECT * FROM products WHERE category = ? ORDER BY created_at DESC', [category]) as any[];
  } else {
    products = await query('SELECT * FROM products ORDER BY created_at DESC') as any[];
  }

  return (
    <main key={category || 'all'} className="page-transition-wrapper mobile-edge-to-edge-plp" style={{ paddingTop: '80px', paddingBottom: '128px', minHeight: '100vh', background: 'var(--color-canvas)' }}>
      {/* Centered Typography Header */}
      <div style={{ textAlign: 'center', marginBottom: '56px', padding: '0 16px' }}>
        <div style={{ marginBottom: '32px' }}>
            <span className="text-secondary" style={{ display: 'inline-block', fontSize: '11px', letterSpacing: '0.05em', borderBottom: '1px solid var(--color-text-secondary)', paddingBottom: '2px', marginRight: '32px' }}>
              Home
            </span>
            <span className="text-secondary" style={{ display: 'inline-block', fontSize: '11px', letterSpacing: '0.05em', borderBottom: '1px solid var(--color-text-secondary)', paddingBottom: '2px' }}>
              {category || 'Catalog'}
            </span>
        </div>
        
        <h1 style={{ fontSize: '28px', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '24px', fontWeight: 300, color: 'var(--color-dark)' }}>
          {category ? category : "COLLECTION"}
        </h1>
        <p className="text-secondary" style={{ fontSize: '13px', maxWidth: '500px', margin: '0 auto', lineHeight: '1.8' }}>
           Discover designer {category ? category.toLowerCase() : "collections"} by Shivan Man for luxury events, weddings, and receptions.
        </p>
      </div>

      <div style={{ padding: '0 24px', marginBottom: '24px' }}>
          <FilterBar />
      </div>

      {/* Product Grid */}
      <div className="grid-gg-catalog" style={{ padding: '0 16px' }}>
        {products.map((product: any) => (
          <ProductCard
            key={product.id}
            id={product.id}
            slug={product.slug}
            title={product.title}
            price={product.price}
            imgSrc={product.base_img}
          />
        ))}
      </div>
    </main>
  );
}
