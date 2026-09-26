"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import AccurateLogo from "./AccurateLogo";
import Image from "next/image";

const ROUTE_MODULES_MAIN = [
  { href: "/command-node", label: "Home", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> },
  { href: "/command-node/orders", label: "Orders", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> },
  { href: "/command-node/products", label: "Products", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg> },
  { href: "/command-node/customers", label: "Customers", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> },
  { href: "/command-node/content", label: "Content", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
  { href: "/command-node/finances", label: "Finances", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
  { href: "/command-node/analytics", label: "Analytics", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg> },
  { href: "/command-node/marketing", label: "Marketing", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg> },
  { href: "/command-node/discounts", label: "Discounts", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg> }
];

const ROUTE_MODULES_SALES = [
  { href: "/", label: "Storefront", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg> },
  { href: "/command-node/pos", label: "Point of Sale", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg> },
  { href: "/command-node/shop", label: "Shop", icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg> }
];

export default function Sidebar() {
  const pathname = usePathname();

  const NavItem = ({ label, href, icon }: { label: string, href: string, icon?: React.ReactNode }) => {
    // Because products triggers /command-node/products/* we do a loose include match for sub-routes
    const isActive = href === "/command-node/products" ? pathname?.includes("/products") : pathname === href;
    return (
      <Link 
        href={href}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 24px',
          fontSize: '11px',
          fontWeight: isActive ? 600 : 500,
          color: isActive ? 'var(--color-dark)' : 'var(--color-text-secondary)',
          background: isActive ? 'rgba(0,0,0,0.03)' : 'transparent',
          borderLeft: isActive ? '2px solid var(--color-dark)' : '2px solid transparent',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          cursor: 'pointer',
          textDecoration: 'none',
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => {
           if (!isActive) e.currentTarget.style.background = 'rgba(0,0,0,0.015)';
        }}
        onMouseLeave={(e) => {
           if (!isActive) e.currentTarget.style.background = 'transparent';
        }}
      >
        {icon && <span style={{ opacity: isActive ? 1 : 0.6 }}>{icon}</span>}
        {label}
      </Link>
    );
  };

  return (
    <aside style={{ 
      flex: '0 0 240px', 
      position: 'sticky', 
      top: 0, 
      height: 'calc(100vh / 0.9)', 
      borderRight: '1px solid var(--color-lines)',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'transparent'
    }}>
      {/* Scrollable upper container */}
      <div style={{ 
        flex: 1, 
        overflowY: 'auto',
        padding: '32px 0 0 0',
        scrollbarWidth: 'none', /* Firefox */
        msOverflowStyle: 'none' /* IE/Edge */
      }}>
        <style dangerouslySetInnerHTML={{__html: `aside div::-webkit-scrollbar { display: none; }`}} />
        
        {/* Brand Header */}
        <div style={{ marginBottom: '40px', padding: '0 24px' }}>
           <div style={{ position: 'relative', width: '48px', height: '48px', marginBottom: '24px' }}>
              <Image src="/shivaan-logo-accurate.svg" alt="Shivaan Logo" fill style={{ objectFit: 'contain' }} priority unoptimized />
           </div>

           <p className="text-secondary" style={{ textTransform: 'uppercase', letterSpacing: '0.15em', fontSize: '9px', lineHeight: '1.6' }}>
             Command Node<br/>
             <span style={{ color: 'var(--color-dark)', fontWeight: 600 }}>Rayan Anderson</span>
           </p>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', marginBottom: '32px' }}>
           <h4 style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-secondary)', marginBottom: '12px', padding: '0 24px' }}>Terminal</h4>
           {ROUTE_MODULES_MAIN.map((link) => (
              <NavItem key={link.href} href={link.href} label={link.label} icon={link.icon} />
           ))}
        </nav>

        <nav style={{ display: 'flex', flexDirection: 'column', marginBottom: '32px' }}>
           <h4 style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-secondary)', marginBottom: '12px', padding: '0 24px' }}>Gateways</h4>
           {ROUTE_MODULES_SALES.map((link) => (
              <NavItem key={link.href} href={link.href} label={link.label} icon={link.icon} />
           ))}
        </nav>
      </div>
      
      {/* Fixed bottom container */}
      <div style={{ 
        flexShrink: 0, 
        paddingBottom: '24px', 
        paddingTop: '16px',
        borderTop: '1px solid rgba(0,0,0,0.05)',
        backgroundColor: 'var(--color-canvas)',
        zIndex: 10 
      }}>
        <nav style={{ display: 'flex', flexDirection: 'column' }}>
           <NavItem 
              href="/command-node/settings" 
              label="System Settings" 
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
           />
           <button 
             onClick={() => signOut({ callbackUrl: '/' })}
             style={{
               display: 'flex',
               alignItems: 'center',
               gap: '12px',
               padding: '10px 24px',
               fontSize: '11px',
               fontWeight: 500,
               color: '#d9534f',
               background: 'transparent',
               border: 'none',
               borderLeft: '2px solid transparent',
               textTransform: 'uppercase',
               letterSpacing: '0.1em',
               cursor: 'pointer',
               transition: 'all 0.2s ease',
               textAlign: 'left'
             }}
             onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(217, 83, 79, 0.05)'}
             onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
           >
             <span style={{ opacity: 0.8 }}><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg></span>
             Logout
           </button>
        </nav>
      </div>
    </aside>
  );
}
