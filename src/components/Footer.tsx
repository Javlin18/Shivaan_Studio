"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import toast from 'react-hot-toast';

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;

  return (
    <footer style={{ background: 'var(--color-footer)', padding: '64px 32px' }}>
      <div className="grid-3 container">
        
        {/* Policies */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h4 className="text-base" style={{ marginBottom: '8px' }}>Policies</h4>
          <Link href="/pages/terms" className="text-secondary">Terms of Service</Link>
          <Link href="/pages/privacy" className="text-secondary">Privacy Policy</Link>
          <Link href="/pages/shipping" className="text-secondary">Shipping</Link>
          <Link href="/pages/returns" className="text-secondary">Returns & Refund</Link>
        </div>

        {/* The Brand */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h4 className="text-base" style={{ marginBottom: '8px' }}>The Brand</h4>
          <Link href="/pages/about" className="text-secondary">About Us</Link>
          <Link href="/pages/locator" className="text-secondary">Store Locator</Link>
          <Link href="/pages/contact" className="text-secondary">Contact</Link>
          <Link href="/pages/careers" className="text-secondary">Careers</Link>
        </div>

        {/* Newsletter */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h4 className="text-base" style={{ marginBottom: '8px' }}>Subscribe</h4>
          <p className="text-secondary">Receive updates on new arrivals, events and exclusives.</p>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--color-dark)', paddingBottom: '8px' }}>
            <input 
              type="email" 
              placeholder="Email Address" 
              style={{ all: 'unset', flex: 1, fontSize: '13px' }}
            />
            <button className="text-sm" onClick={() => toast.success("Subscribed successfully!")}>Submit</button>
          </div>
        </div>

      </div>
    </footer>
  );
}
