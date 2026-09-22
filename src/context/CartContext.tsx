"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from "next-auth/react";

export interface CartItem {
  id: string; // Product UUID
  slug: string;
  title: string;
  price: string;
  size: string;
  imgSrc: string;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string, size?: string) => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  cartTotal: number;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartTotal, setCartTotal] = useState(0);

  // Parse price logic
  const parsePrice = (priceStr: string) => {
    return parseInt(priceStr.replace(/[^0-9]/g, ''), 10);
  };

  // Mount logic: Hydrate from cache immediately for Guests
  useEffect(() => {
    if (status === 'unauthenticated') {
      const offlineCart = localStorage.getItem('shivaan_guest_cart');
      if (offlineCart) {
        setCartItems(JSON.parse(offlineCart));
      }
    }
  }, [status]);

  // Sync with SQL Database automatically on Session Load
  useEffect(() => {
    if (status === 'authenticated') {
       // Cloud Migration Sweeper: Check for Guest Cart Cache!
       const offlineCartStr = localStorage.getItem('shivaan_guest_cart');
       let offlineCart: CartItem[] = [];
       if (offlineCartStr) {
          offlineCart = JSON.parse(offlineCartStr);
          localStorage.removeItem('shivaan_guest_cart'); // Instantly invalidate offline cache
       }

       fetch('/api/cart')
         .then(res => res.json())
         .then(async (data) => {
            let cloudItems = data.cartItems || [];
            
            // Execute physical merge matrix
            if (offlineCart.length > 0) {
              for (const newItem of offlineCart) {
                // Upsert to MySQL Database instantly
                await fetch('/api/cart', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(newItem)
                }).catch(e => console.error(e));

                // Merge mathematically locally
                const existingIndex = cloudItems.findIndex((item: CartItem) => item.id === newItem.id && item.size === newItem.size);
                if (existingIndex > -1) {
                  cloudItems[existingIndex].quantity += newItem.quantity;
                } else {
                  cloudItems.push(newItem);
                }
              }
              // Pop cart open after massive backend sync automatically
              setIsCartOpen(true);
            }

            setCartItems([...cloudItems]);
         })
         .catch(err => console.error("Cloud cart matrix fetch structural fail:", err));
    }
  }, [status]);

  useEffect(() => {
    const total = cartItems.reduce((acc, item) => acc + (parsePrice(item.price) * item.quantity), 0);
    setCartTotal(total);
  }, [cartItems]);

  const addToCart = (newItem: CartItem) => {
    setCartItems(prev => {
      let merged = [...prev];
      const existingParams = merged.find(item => item.id === newItem.id && item.size === newItem.size);
      if (existingParams) {
        merged = prev.map(item => 
          item.id === newItem.id && item.size === newItem.size 
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      } else {
        merged = [...prev, newItem];
      }

      // Offline DB Cache execution for Guests
      if (status === 'unauthenticated') {
        localStorage.setItem('shivaan_guest_cart', JSON.stringify(merged));
      }
      return merged;
    });
    
    // Background execution safely mapping to database
    if (session) {
      fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      }).catch(err => console.error("Cloud cart sync fail:", err));
    }

    setIsCartOpen(true); // Auto-open cart on add
  };

  const removeFromCart = (id: string, size?: string) => {
    setCartItems(prev => {
       const mapped = prev.filter(item => {
         if (size) return !(item.id === id && item.size === size);
         return item.id !== id;
       });

       if (status === 'unauthenticated') {
         localStorage.setItem('shivaan_guest_cart', JSON.stringify(mapped));
       }
       return mapped;
    });
    
    // Background database sweep
    if (session) {
      const qs = size ? `?id=${id}&size=${size}` : `?id=${id}`;
      fetch(`/api/cart${qs}`, { method: 'DELETE' }).catch(err => console.error(err));
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, isCartOpen, setIsCartOpen, cartTotal, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
