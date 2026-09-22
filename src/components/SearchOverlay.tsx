"use client";

import { useState, useEffect, useRef } from "react";
import ProductCard from "./ProductCard";

interface SearchOverlayProps {
  onClose: () => void;
}

export default function SearchOverlay({ onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Ref for debouncing
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-focus input on mount
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Lock body scroll when overlay is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Debounced API Fetch
  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (query.trim().length === 0) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    timeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
      } catch (e) {
        console.error("Search query failed");
      } finally {
        setLoading(false);
      }
    }, 300); // 300ms debounce

  }, [query]);

  return (
    <div 
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)', animation: 'cinematicFadeInUp 0.3s ease forwards' }}
    >
      
      {/* Search Drawer Panel */}
      <div 
        onClick={(e) => e.stopPropagation()} 
        style={{ background: 'var(--color-canvas)', padding: '48px 32px', width: '100%', borderBottom: '1px solid var(--color-lines)' }}
      >
        <div style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', flexDirection: 'column' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
            <div /> {/* Spacer for centering */}
            
            {/* Centered Input Container */}
            <div style={{ width: '500px', display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--color-dark)', paddingBottom: '12px' }}>
              <input 
                ref={inputRef}
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SEARCH"
                style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-dark)' }}
              />
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-dark)" strokeWidth="1.5"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
            </div>
            
            {/* Right-aligned Close Button */}
            <div style={{ justifySelf: 'end' }}>
              <button onClick={onClose} style={{ padding: '8px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-dark)" strokeWidth="1"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>

          {/* Conditional Results Expansion */}
          {query.trim().length > 0 && (
            <div style={{ paddingTop: '64px', overflowY: 'auto', maxHeight: '60vh' }}>
              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-secondary)', animation: 'pulse 1.5s infinite' }}>Analyzing...</span>
                </div>
              ) : (
                <>
                  {results.length === 0 ? (
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-secondary)' }}>No results found.</span>
                    </div>
                  ) : (
                    <div className="grid-4">
                      {results.slice(0, 4).map((product) => (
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
                  )}
                </>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
