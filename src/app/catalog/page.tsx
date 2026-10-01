import ProductCard from "@/components/ProductCard";
import FilterBar from "@/components/FilterBar";
import { query } from "@/lib/db";
import Link from "next/link";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ category?: string, q?: string, view?: string }> }) {
  const { category, q, view } = await searchParams;
  let products;
  
  let derivedView = view;
  if (!derivedView && category) {
      if (['Suits', 'Blazers', 'Shirts', 'Pants', 'Tuxedos'].includes(category)) derivedView = 'western';
      if (['Sherwani', 'Jodhpuri', 'Kurta Paizama', 'Sherwanis', 'Bandhgala'].includes(category)) derivedView = 'ethnic';
  }

  products = [];
  try {
     if (q) {
       const searchTerm = `%${q}%`;
       products = await query(`
         SELECT * FROM products 
         WHERE (title LIKE ? OR category LIKE ? OR tags::text LIKE ?)
         AND (is_archived = FALSE OR is_archived IS NULL)
         ORDER BY created_at DESC
       `, [searchTerm, searchTerm, searchTerm]) as any[];
     } else if (category) {
       products = await query('SELECT * FROM products WHERE category = ? AND (is_archived = FALSE OR is_archived IS NULL) ORDER BY created_at DESC', [category]) as any[];
     } else if (derivedView === 'western') {
       products = await query(`SELECT * FROM products WHERE category IN ('Suits', 'Blazers', 'Shirts', 'Pants', 'Tuxedos') AND (is_archived = FALSE OR is_archived IS NULL) ORDER BY created_at DESC`) as any[];
     } else if (derivedView === 'ethnic') {
       products = await query(`SELECT * FROM products WHERE category IN ('Sherwani', 'Jodhpuri', 'Kurta Paizama', 'Sherwanis', 'Bandhgala') AND (is_archived = FALSE OR is_archived IS NULL) ORDER BY created_at DESC`) as any[];
     } else {
       products = await query('SELECT * FROM products WHERE (is_archived = FALSE OR is_archived IS NULL) ORDER BY created_at DESC') as any[];
     }
  } catch (error) {
     console.error("Vercel Database Connection Failed on Catalog:", error);
     products = [];
  }

  let activeSubcategories: string[] = [];
  if (derivedView === 'western') activeSubcategories = ['Suits', 'Blazers', 'Shirts', 'Pants'];
  if (derivedView === 'ethnic') activeSubcategories = ['Sherwani', 'Jodhpuri', 'Kurta Paizama'];

  return (
    <main key={category || 'all'} className="page-transition-wrapper mobile-edge-to-edge-plp" style={{ paddingTop: '80px', paddingBottom: '128px', minHeight: '100vh', background: 'var(--color-canvas)' }}>
      {/* Centered Typography Header */}
      <div style={{ textAlign: 'center', marginBottom: '56px', padding: '0 16px' }}>
        <div style={{ marginBottom: '32px' }}>
            <span className="text-secondary" style={{ display: 'inline-block', fontSize: '11px', letterSpacing: '0.05em', borderBottom: '1px solid var(--color-text-secondary)', paddingBottom: '2px', marginRight: '32px' }}>
              Home
            </span>
            <span className="text-secondary" style={{ display: 'inline-block', fontSize: '11px', letterSpacing: '0.05em', borderBottom: '1px solid var(--color-text-secondary)', paddingBottom: '2px', textTransform: 'capitalize' }}>
              {q ? `Search: ${q}` : view ? view : category || 'Catalog'}
            </span>
        </div>
        
        <h1 style={{ fontSize: '28px', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '24px', fontWeight: 300, color: 'var(--color-dark)' }}>
          {q ? `SEARCH RESULTS: ${q}` : derivedView ? derivedView : category || 'COLLECTION'}
        </h1>
        <p className="text-secondary" style={{ fontSize: '13px', maxWidth: '500px', margin: '0 auto', lineHeight: '1.8', marginBottom: '40px' }}>
           {q ? `Viewing products tagged or matching "${q}".` : `Discover designer ${derivedView || category ? String(derivedView || category).toLowerCase() : "collections"} by Shivan Man for luxury events, weddings, and receptions.`}
        </p>

        {/* Dynamic View Filtering Tabs */}
        {activeSubcategories.length > 0 && (
           <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap' }}>
             <Link 
               href={`/catalog?view=${derivedView}`}
               style={{ 
                  fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase',
                  color: !category ? 'var(--color-dark)' : 'var(--color-text-secondary)',
                  borderBottom: !category ? '1px solid var(--color-dark)' : '1px solid transparent',
                  paddingBottom: '4px', textDecoration: 'none'
               }}>
               All {derivedView}
             </Link>
             {activeSubcategories.map(cat => (
               <Link 
                 key={cat}
                 href={`/catalog?category=${cat}`}
                 style={{ 
                    fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase',
                    color: category === cat ? 'var(--color-dark)' : 'var(--color-text-secondary)',
                    borderBottom: category === cat ? '1px solid var(--color-dark)' : '1px solid transparent',
                    paddingBottom: '4px', textDecoration: 'none'
                 }}>
                 {cat}
               </Link>
             ))}
           </div>
        )}
      </div>

      <div style={{ padding: '0 24px', marginBottom: '24px' }}>
          <FilterBar />
      </div>

      {/* Product Grid */}
      <div className="grid-gg-catalog" style={{ padding: '0 16px' }}>
        {products.length === 0 ? (
           <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '120px 0', color: 'var(--color-text-secondary)' }}>
              <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.2em' }}>No products available at this time.</p>
           </div>
        ) : (
          products.map((product: any) => (
            <ProductCard
              key={product.id}
              id={product.id}
              slug={product.slug}
              title={product.title}
              price={product.price}
              imgSrc={product.base_img}
            />
          ))
        )}
      </div>
    </main>
  );
}
