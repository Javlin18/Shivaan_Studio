import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ProductCard from "@/components/ProductCard";
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";

export const dynamic = 'force-dynamic';
const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export default async function WishlistPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user || !session.user.email) {
    redirect('/login?callbackUrl=/wishlist');
  }

  // Fast Edge Extraction implicitly joining Product structures on the NoSQL Graph level seamlessly
  const vault = await client.query(api.user.getVault, { email: session.user.email });
  const wishlist = vault?.wishlist || [];

  return (
    <main style={{ padding: '64px 48px 128px 48px', minHeight: '100vh', background: 'var(--color-canvas)' }}>
      <div style={{ marginBottom: '64px', textAlign: 'center' }}>
        <h1 className="text-xl" style={{ fontSize: '32px', marginBottom: '8px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>The Vault</h1>
        <p className="text-secondary" style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '11px' }}>Your Privately Curated Couture</p>
      </div>

      {wishlist.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '120px 0', border: '1px solid var(--color-lines)' }}>
           <p className="text-secondary" style={{ marginBottom: '24px' }}>Your vault is currently empty.</p>
           <Link href="/catalog" style={{ display: 'inline-block', padding: '12px 32px', background: 'var(--color-dark)', color: 'var(--color-canvas)', borderRadius: 'var(--radius-sm)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Explore Collections</Link>
        </div>
      ) : (
        <div className="grid-4">
          {wishlist.map((product: any) => (
            <ProductCard
              key={product.id}
              id={product.id || ""}
              slug={product.slug || ""}
              title={product.title || ""}
              price={product.price || ""}
              imgSrc={product.base_img}
            />
          ))}
        </div>
      )}
    </main>
  );
}
