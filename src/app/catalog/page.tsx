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
    <main key={category || 'all'} className="page-transition-wrapper" style={{ padding: '64px 48px 128px 48px', minHeight: '100vh', background: 'var(--color-canvas)' }}>
      {/* Utility Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '64px', borderBottom: '1px solid var(--color-lines)', paddingBottom: '32px' }}>
        <div>
          <span className="text-secondary" style={{ display: 'block', marginBottom: '8px' }}>Home / Catalog {category ? `/ ${category}` : ''}</span>
          <h1 className="text-lg" style={{ fontSize: '26px' }}>{category ? category + " Collection" : "All Ready-To-Wear"}</h1>
        </div>
        
        <FilterBar />
      </div>

      {/* Product Grid */}
      <div className="grid-4">
        {products.map((product) => (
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
