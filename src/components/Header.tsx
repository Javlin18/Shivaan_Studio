"use client";

import { useState, useEffect } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useSession, signOut } from 'next-auth/react';
import SearchOverlay from './SearchOverlay';
import Image from 'next/image';

export default function Header() {
  const pathname = usePathname();
  if (pathname?.startsWith('/command-node')) return null;
  
  const isHome = pathname === '/';
  const { cartItems, setIsCartOpen } = useCart();
  const { data: session } = useSession();
  const [accountHover, setAccountHover] = useState(false);
  const [hideHeader, setHideHeader] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchPlaceholder, setSearchPlaceholder] = useState("Search...");
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  // Megamenu Engine State
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  let timeoutRef: NodeJS.Timeout | null = null;

  const handleMouseEnter = (menu: string) => {
     if (timeoutRef) clearTimeout(timeoutRef);
     setActiveDropdown(menu);
  };

  const handleMouseLeave = () => {
     timeoutRef = setTimeout(() => {
        setActiveDropdown(null);
     }, 150); // slight delay to handle micro-movements
  };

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

  // Search Placeholder Typewriter Effect
  useEffect(() => {
    const keywords = ["Search Kurtas...", "Search Western...", "Search Sherwanis...", "Search Tuxedos...", "Search Blazers...", "Search..."];
    let i = 0;
    const interval = setInterval(() => {
      setIsFadingOut(true);
      setTimeout(() => {
        i = (i + 1) % keywords.length;
        setSearchPlaceholder(keywords[i]);
        setIsFadingOut(false);
      }, 400); // Wait for CSS opacity scale animation
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Force Desktop Search Open
  useEffect(() => {
    const handleResize = () => {
       if (window.innerWidth >= 768) setIsSearchOpen(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const linkStyle = {};

  return (
    <>
      <header 
        className="header-light"
        onMouseLeave={handleMouseLeave}
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          width: '100%',
          zIndex: 1000,
          transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), background-color 0.3s ease',
          transform: hideHeader ? 'translateY(-100%)' : 'translateY(0)'
        }}
      >
      <style>{`
        .brand-text {
          transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          overflow: hidden;
          white-space: nowrap;
          opacity: 1;
          max-width: 120px;
          display: inline-block;
        }
        .search-active-logo .brand-text {
          opacity: 0 !important;
          max-width: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        .search-input-pill {
          transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          width: 24px;
        }
        @media(max-width: 1024px) {
          .header-main.search-open {
            display: flex !important;
            justify-content: space-between;
            gap: 16px;
          }
          .header-main.search-open .logo {
            margin-right: auto;
          }
          .header-main.search-open .icon-links {
            flex-grow: 1;
            justify-content: flex-end;
          }
          .search-input-pill.open {
            flex-grow: 1;
            width: 100% !important;
            max-width: 60vw;
          }
        }
        @media(min-width: 1025px) {
          /* Desktop layout retains standard visual */
          .search-input-pill.open { width: 240px !important; }
          .search-active-logo .brand-text {
            opacity: 1 !important;
            max-width: 120px !important;
          }
        }
      `}</style>
      <div className={`header-main ${isSearchOpen ? 'search-open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* Mobile Hamburger */}
          <button className="mobile-only" onClick={() => setIsMobileMenuOpen(true)} style={{ padding: '8px 8px 8px 0', background: 'transparent', border: 'none', cursor: 'pointer' }}>
            <svg viewBox="0 0 24 24" style={{ width: '24px', height: '24px' }}><path d="M4 12h16M4 6h16M4 18h16"/></svg>
          </button>
          
          {/* Desktop Links */}
          <nav className="nav-links hide-on-mobile" style={{ display: 'flex', gap: '32px', height: '100%' }}>
            <div onMouseEnter={() => handleMouseEnter('western')} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
               <Link href="/catalog?view=western" style={linkStyle}>WESTERN</Link>
            </div>
            <div onMouseEnter={() => handleMouseEnter('ethnic')} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
               <Link href="/catalog?view=ethnic" style={linkStyle}>ETHNIC</Link>
            </div>
            <div onMouseEnter={() => handleMouseEnter('discover')} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
               <Link href="/catalog" style={linkStyle}>DISCOVER</Link>
            </div>
          </nav>
        </div>
        
        <Link href="/" className={`logo ${isSearchOpen ? 'search-active-logo' : ''}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, color: '#221600' }}>
          <span className="brand-text" style={{ fontSize: '12px' }}>Shivaan</span>
          <Image src="/shivaanjustlogo.svg" alt="Shivaan Logo" width={56} height={36} className="brand-logo-img" style={{ objectFit: 'contain', flexShrink: 0, margin: '0 -4px' }} priority unoptimized />
          <span className="brand-text" style={{ fontSize: '12px' }}>Studio</span>
        </Link>
        
        <div className="icon-links" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Animated Expandable Search Pill */}
          <div className={`search-input-pill ${isSearchOpen ? 'open' : ''}`} style={{
            display: 'flex',
            alignItems: 'center',
            background: isSearchOpen ? 'rgba(0,0,0,0.06)' : 'transparent',
            borderRadius: '24px',
            height: '36px',
            overflow: 'hidden',
            paddingLeft: isSearchOpen ? '10px' : '0'
          }}>
            <button onClick={() => setIsSearchOpen(!isSearchOpen)} style={{ padding: 0, height: '24px', background: 'transparent', border: 'none', cursor: 'pointer', flexShrink: 0 }}>
              <svg style={{ width: '24px', height: '24px' }} viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
            </button>
            <form onSubmit={(e) => { e.preventDefault(); const val = (e.target as any).elements.q.value; if(val) window.location.href = `/catalog?q=${val}`; }} style={{ position: 'relative', flexGrow: 1, height: '100%', display: 'flex' }}>
              {/* Cinematic Animated Placeholder */}
              {searchValue === "" && (
                 <span style={{
                    position: 'absolute',
                    left: '8px',
                    top: '50%',
                    transform: isFadingOut ? 'translateY(-10px)' : 'translateY(-50%)',
                    opacity: isFadingOut || !isSearchOpen ? 0 : 1,
                    color: 'rgba(0,0,0,0.4)',
                    pointerEvents: 'none',
                    fontSize: '13px',
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    whiteSpace: 'nowrap'
                 }}>
                    {searchPlaceholder}
                 </span>
              )}
              <input 
                name="q"
                type="text" 
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                autoFocus={isSearchOpen}
                onBlur={() => { /* optional close if empty */ }}
                style={{ 
                  background: 'transparent', border: 'none', outline: 'none', width: '100%', height: '100%', paddingLeft: '8px',
                  opacity: isSearchOpen ? 1 : 0, transition: 'opacity 0.2s 0.1s',
                  fontSize: '13px',
                  color: 'var(--color-dark)'
                }} 
              />
            </form>
          </div>
          
          {/* Wishlist - Always visible */}
          <Link href="/account#wishlist" className="header-icon-hide-search">
            <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </Link>
          
          {/* Account */}
          <div style={{ position: 'relative' }} onMouseEnter={() => setAccountHover(true)} onMouseLeave={() => setAccountHover(false)}>
            <button 
              onClick={(e) => {
                 e.preventDefault();
                 setAccountHover(!accountHover);
              }} 
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 0', background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit' }}
            >
              <svg viewBox="0 0 24 24">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </button>
            
            {session && accountHover && (
              <div style={{ position: 'absolute', top: '100%', right: '-20px', background: 'var(--color-canvas)', border: '1px solid var(--color-lines)', borderRadius: '8px', padding: '24px', width: '250px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
                <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600, borderBottom: '1px solid var(--color-lines)', paddingBottom: '16px', marginBottom: '8px', color: 'var(--color-text-secondary)' }}>My Account</p>
                <Link href="/account#profile" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>My Profile</Link>
                <Link href="/account#orders" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Order History</Link>
                <Link href="/account#wishlist" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Wishlist</Link>
                <Link href="/account#recommendations" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Recommendations</Link>
                <Link href="/account#returns" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-dark)', textDecoration: 'none' }}>Returns</Link>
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
      
      {/* 
         MEGA MENU OVERLAY (Absolute Dropdown)
         Animates down when activeDropdown is true.
      */}
      <div 
         onMouseEnter={() => { if (timeoutRef) clearTimeout(timeoutRef); }} 
         onMouseLeave={handleMouseLeave}
         style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            background: 'var(--color-canvas)',
            borderTop: '1px solid var(--color-lines)',
            visibility: activeDropdown ? 'visible' : 'hidden',
            opacity: activeDropdown ? 1 : 0,
            transform: activeDropdown ? 'translateY(0)' : 'translateY(-10px)',
            transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.05)',
            maxHeight: activeDropdown ? '80vh' : '0px',
            overflow: 'hidden'
         }}
      >
         <div className="megamenu-inner" style={{ maxWidth: '1440px', margin: '0 auto', padding: '40px 60px', display: 'flex', gap: '100px' }}>
            
            {/* Left Nav Map */}
            <div style={{ flex: '0 0 250px', display: 'flex', gap: '100px' }}>
               {/* Column 1 */}
               <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h4 style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                     {activeDropdown === 'western' && 'Western Wear'}
                     {activeDropdown === 'ethnic' && 'Ethnic Wear'}
                     {activeDropdown === 'discover' && 'Explore'}
                  </h4>
                  
                  {activeDropdown === 'western' && (
                     <>
                        <Link href="/catalog?category=Suits" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Suits</Link>
                        <Link href="/catalog?category=Blazers" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Blazers</Link>
                        <Link href="/catalog?category=Shirts" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Shirts</Link>
                        <Link href="/catalog?category=Pants" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Pants</Link>
                     </>
                  )}

                  {activeDropdown === 'ethnic' && (
                     <>
                        <Link href="/catalog?category=Sherwani" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Sherwanis</Link>
                        <Link href="/catalog?category=Jodhpuri" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Jodhpuris</Link>
                        <Link href="/catalog?category=Kurta Paizama" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Kurta Paizamas</Link>
                     </>
                  )}

                  {activeDropdown === 'discover' && (
                     <>
                        <Link href="/catalog" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>View All Products</Link>
                        <Link href="/catalog" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Runway Collections</Link>
                        <Link href="/catalog" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>Campaigns</Link>
                        <Link href="/catalog" onClick={() => setActiveDropdown(null)} style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-dark)', textDecoration: 'none' }}>The Brand</Link>
                     </>
                  )}
               </div>
            </div>

            {/* Right Editorial Grid */}
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
               
               {/* Editorial Block 1 */}
               <div className="group" style={{ position: 'relative', height: '400px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <div style={{ width: '100%', height: '100%', background: 'var(--color-lines)', position: 'relative' }}>
                     {/* Static Placeholder via structural color if image missing */}
                     <img 
                       src={activeDropdown === 'western' ? "/assets/hero-tux.jpg" : activeDropdown === 'ethnic' ? "/assets/hero-sherwani.jpg" : "/assets/runway.jpg"} 
                       style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                       onError={(e) => { e.currentTarget.style.display = 'none'; }}
                     />
                  </div>
                  <div style={{ marginTop: '16px', textAlign: 'center' }}>
                     <Link href="/catalog" onClick={() => setActiveDropdown(null)} style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600, color: 'var(--color-dark)', textDecoration: 'none' }}>
                        {activeDropdown === 'western' ? 'EXPLORE BESPOKE' : activeDropdown === 'ethnic' ? 'EXPLORE COUTURE' : 'VIEW RUNWAY'}
                     </Link>
                  </div>
               </div>

               {/* Editorial Block 2 */}
               <div style={{ position: 'relative', height: '400px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <div style={{ width: '100%', height: '100%', background: 'var(--color-lines)', position: 'relative' }}>
                     <img 
                       src={activeDropdown === 'western' ? "/assets/details.jpg" : activeDropdown === 'ethnic' ? "/assets/embroidery.jpg" : "/assets/campaign.jpg"} 
                       style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                       onError={(e) => { e.currentTarget.style.display = 'none'; }}
                     />
                  </div>
                  <div style={{ marginTop: '16px', textAlign: 'center' }}>
                     <Link href="/catalog" onClick={() => setActiveDropdown(null)} style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600, color: 'var(--color-dark)', textDecoration: 'none' }}>
                        AS SEEN ON LOOKS
                     </Link>
                  </div>
               </div>

            </div>

         </div>
      </div>
      </header>
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(12, 12, 12, 0.85)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', display: 'flex', flexDirection: 'column', animation: 'cinematicFadeInUp 0.3s ease forwards' }}>

          {/* Close Button */}
          <div style={{ position: 'relative', zIndex: 2, padding: '24px', display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={() => setIsMobileMenuOpen(false)} style={{ padding: '8px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-canvas)" strokeWidth="1"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          
          <div style={{ position: 'relative', zIndex: 2, flex: 1, padding: '48px 32px 32px 32px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
            
            {/* Primary Navigation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <Link href="/catalog?view=western" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--color-canvas)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                WESTERN
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18l6-6-6-6"/></svg>
              </Link>
              <Link href="/catalog?view=ethnic" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--color-canvas)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                ETHNIC
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18l6-6-6-6"/></svg>
              </Link>
              <Link href="/catalog" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--color-canvas)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 500 }}>
                DISCOVER
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18l6-6-6-6"/></svg>
              </Link>
            </div>

            {/* Utility Nav */}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <Link href="/account#wishlist" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                WISHLIST
              </Link>
              <Link href="/account" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                ACCOUNT
              </Link>
              <a href="tel:+919999999999" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.15em', textDecoration: 'none' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                PHONE
              </a>
              <a href="https://wa.me/919999999999" onClick={() => setIsMobileMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.15em', textDecoration: 'none' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                WHATSAPP
              </a>
            </div>

            {/* Floating WhatsApp Bubble */}
            <a href="https://wa.me/919999999999" style={{ position: 'absolute', bottom: '32px', right: '32px', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-canvas)" strokeWidth="1.5"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
