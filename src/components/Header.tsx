"use client";

import { useState, useEffect } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useSession, signOut } from 'next-auth/react';
import SearchOverlay from './SearchOverlay';

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { cartItems, setIsCartOpen } = useCart();
  const { data: session } = useSession();
  const [accountHover, setAccountHover] = useState(false);
  const [hideHeader, setHideHeader] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 120 && currentScrollY > lastScrollY) {
        setHideHeader(true);
      } else {
        setHideHeader(false);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const linkStyle = {};

  return (
    <>
      <header 
        className={isHome ? "header-transparent" : "header-light"}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          zIndex: 1000,
          transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          transform: hideHeader ? 'translateY(-100%)' : 'translateY(0)'
        }}
      >
      <div className="header-main">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* Mobile Hamburger */}
          <button className="mobile-only" onClick={() => setIsMobileMenuOpen(true)} style={{ padding: '8px 8px 8px 0' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M4 12h16M4 6h16M4 18h16"/></svg>
          </button>
          
          {/* Desktop Links */}
          <nav className="nav-links hide-on-mobile" style={{ display: 'flex', gap: '32px' }}>
            <Link href="/catalog?category=Bespoke" style={linkStyle}>BESPOKE SUITS</Link>
            <Link href="/catalog?category=Sherwani" style={linkStyle}>SHERWANIS</Link>
            <Link href="/catalog?category=Tuxedo" style={linkStyle}>TUXEDOS</Link>
            <Link href="/catalog?category=Bandhgala" style={linkStyle}>BANDHGALAS</Link>
          </nav>
        </div>
        
        <Link href="/" className="logo">
          shivaan
        </Link>
        
        <div className="icon-links">
          {/* Search */}
          <button onClick={() => setIsSearchOpen(true)}>
            <svg style={{ width: '24px', height: '24px' }} viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
          </button>
          {/* Wishlist */}
          <Link href="/account#wishlist">
            <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </Link>
          {/* Account */}
          <div style={{ position: 'relative' }} onMouseEnter={() => setAccountHover(true)} onMouseLeave={() => setAccountHover(false)}>
            <Link href={session ? "/account" : "/login"} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 0' }}>
              <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              {/* <span className="vault-text" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Account</span> */}
            </Link>
            
            {session && accountHover && (
              <div style={{ position: 'absolute', top: '100%', right: '-20px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '8px', padding: '24px', width: '250px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
                <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600, borderBottom: '1px solid var(--color-lines)', paddingBottom: '16px', marginBottom: '8px', color: 'var(--color-text-secondary)' }}>My Account</p>
                <a href="/account#profile" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>My Profile</a>
                <a href="/account#orders" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Order History</a>
                <a href="/account#wishlist" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Wishlist</a>
                <a href="/account#recommendations" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Recommendations</a>
                <a href="/account#returns" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Returns</a>
                <div style={{ marginTop: '8px', paddingTop: '16px', borderTop: '1px solid var(--color-lines)' }}>
                  <button onClick={() => signOut({ callbackUrl: '/' })} style={{ fontSize: '11px', color: 'var(--color-text-secondary)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                    Sign Out
                  </button>
                </div>
              </div>
            )}
            
            {!session && accountHover && (
              <div style={{ position: 'absolute', top: '100%', right: '-20px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '8px', padding: '24px 16px', width: '240px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
                <Link href="/register" style={{ display: 'block', padding: '14px', background: 'var(--color-dark)', color: 'var(--color-canvas)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none', fontWeight: 500 }}>Register</Link>
                <div style={{ textAlign: 'center' }}>
                  <Link href="/login" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none', borderBottom: '1px solid var(--color-dark)', paddingBottom: '2px' }}>
                    Have An Account? Sign-In
                  </Link>
                </div>
              </div>
            )}
          </div>
          {/* Cart */}
          <button onClick={() => setIsCartOpen(true)} style={{ position: 'relative' }}>
            <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            {cartItems.length > 0 && (
              <span style={{ position: 'absolute', bottom: -6, right: -6, background: 'var(--color-dark)', color: 'var(--color-canvas)', fontSize: '9px', width: '14px', height: '14px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cartItems.length}
              </span>
            )}
          </button>
        </div>
      </div>
      </header>
      {/* Invisible Spacer bounding box for light-mode pages matched precisely to 56px explicit visual header height */}
      {!isHome && <div style={{ height: '56px', width: '100%' }} />}

      {/* Full-Screen Search Modal Injection */}
      {isSearchOpen && <SearchOverlay onClose={() => setIsSearchOpen(false)} />}

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'var(--color-canvas)', display: 'flex', flexDirection: 'column', animation: 'cinematicFadeInUp 0.3s ease forwards' }}>
          <div style={{ padding: '24px', display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid var(--color-lines)' }}>
            <button onClick={() => setIsMobileMenuOpen(false)} style={{ padding: '8px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-dark)" strokeWidth="1.2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div style={{ flex: 1, padding: '48px 32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <Link href="/catalog" onClick={() => setIsMobileMenuOpen(false)} style={{ fontSize: '24px', textTransform: 'uppercase', letterSpacing: '0.15em', borderBottom: '1px solid var(--color-lines)', paddingBottom: '16px' }}>Shop All</Link>
            <Link href="/catalog?category=Bespoke" onClick={() => setIsMobileMenuOpen(false)} style={{ fontSize: '18px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Bespoke Suits</Link>
            <Link href="/catalog?category=Sherwani" onClick={() => setIsMobileMenuOpen(false)} style={{ fontSize: '18px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Sherwanis</Link>
            <Link href="/catalog?category=Tuxedo" onClick={() => setIsMobileMenuOpen(false)} style={{ fontSize: '18px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Tuxedos</Link>
            <Link href="/catalog?category=Bandhgala" onClick={() => setIsMobileMenuOpen(false)} style={{ fontSize: '18px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Bandhgalas</Link>
          </div>
        </div>
      )}
    </>
  );
}
