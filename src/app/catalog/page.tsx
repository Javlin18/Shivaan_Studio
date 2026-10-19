import ProductCard from "@/components/ProductCard";
import FilterBar from "@/components/FilterBar";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";
import Link from "next/link";

export const revalidate = 60;
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

const getCachedCategories = async () => {
    try {
      return await client.query(api.catalog.getCategories);
    } catch(e) {
      console.error("Categories lookup failed");
      return [];
    }
  };

interface CatalogCategory {
  id?: string;
  _id?: string;
  name: string;
  slug: string;
  parent_id?: string | null;
  sort_order?: number;
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ category?: string, q?: string, view?: string }> }) {
  const { category, q, view } = await searchParams;
  
  let activeCategoryObj: CatalogCategory | null = null;
  let activeParentObj: CatalogCategory | null = null;
  const allCategories: CatalogCategory[] = await getCachedCategories();

  let derivedView = view;
  if (!derivedView && category) {
      activeCategoryObj = allCategories.find((c) => c.slug === category) || null;
      if (activeCategoryObj && activeCategoryObj.parent_id) {
         activeParentObj = allCategories.find((c) => (c.id || c._id) === activeCategoryObj?.parent_id) || null;
         if (activeParentObj) derivedView = activeParentObj.slug;
      }
  } else if (derivedView) {
      activeParentObj = allCategories.find((c) => c.slug === derivedView) || null;
  }

  const getCachedProducts = async () => {
      try {
         return await client.query(api.catalog.getAllProducts, {
            q: q || undefined,
            category: category || undefined,
            derivedView: derivedView || undefined
         });
      } catch (error) {
         console.error("Convex Cloud Query Connection Failed on Catalog:", error);
         return [];
      }
    };

  const products = await getCachedProducts();

  let activeSubcategories: {slug: string, name: string}[] = [];
  if (activeParentObj) {
     activeSubcategories = allCategories
        .filter((c) => (c.parent_id === (activeParentObj?.id || activeParentObj?._id)))
        .sort((a, b) => ((a.sort_order ?? 0) - (b.sort_order ?? 0)))
        .map((c) => ({ slug: c.slug, name: c.name }));
  }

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
          {q ? `SEARCH RESULTS: ${q}` : (activeParentObj ? activeParentObj.name : category || 'COLLECTION')}
        </h1>
        <p className="text-secondary" style={{ fontSize: '13px', maxWidth: '500px', margin: '0 auto', lineHeight: '1.8', marginBottom: '40px' }}>
           {q ? `Viewing products tagged or matching "${q}".` : `Discover designer ${activeParentObj ? String(activeParentObj.name).toLowerCase() : (category || "collections")} by Shivan Man for luxury events, weddings, and receptions.`}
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
               All {activeParentObj?.name || derivedView}
             </Link>
             {activeSubcategories.map(cat => (
               <Link 
                 key={cat.slug}
                 href={`/catalog?category=${cat.slug}`}
                 style={{ 
                    fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase',
                    color: category === cat.slug ? 'var(--color-dark)' : 'var(--color-text-secondary)',
                    borderBottom: category === cat.slug ? '1px solid var(--color-dark)' : '1px solid transparent',
                    paddingBottom: '4px', textDecoration: 'none'
                 }}>
                 {cat.name}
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
          products.map((product) => (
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
