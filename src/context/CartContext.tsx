"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from "next-auth/react";

export interface CartItem {
  id: string; // Product UUID
  slug: string;
  title: string;
  price: string;
  size: string;
  color?: string; // Appended Multidimensional Matrix reference statically
  imgSrc: string;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem, silent?: boolean) => void;
  removeFromCart: (id: string, size?: string, color?: string) => void;
  updateQuantity: (id: string, size: string, quantity: number, color?: string) => void;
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

  // Mount logic: Hydrate from universal cache instantly (Offline First)
  useEffect(() => {
    const offlineCart = localStorage.getItem('shivaan_cart_universal');
    if (offlineCart) {
      setCartItems(JSON.parse(offlineCart));
    }
  }, []);

  // Sync with SQL Database automatically on Session Load
  useEffect(() => {
    if (status === 'authenticated') {
       const offlineCartStr = localStorage.getItem('shivaan_cart_universal');
       let offlineCart: CartItem[] = [];
       if (offlineCartStr) {
          offlineCart = JSON.parse(offlineCartStr);
       }

       fetch('/api/cart')
         .then(res => res.json())
         .then(async (data) => {
            let cloudItems = data.cartItems || [];
            
            // Execute physical merge matrix
            if (offlineCart.length > 0) {
              for (const newItem of offlineCart) {
                // Merge mathematically locally
                const existingIndex = cloudItems.findIndex((item: CartItem) => item.id === newItem.id && item.size === newItem.size);
                if (existingIndex > -1) {
                  // Keep highest quantity if divergent
                  cloudItems[existingIndex].quantity = Math.max(cloudItems[existingIndex].quantity, newItem.quantity);
                } else {
                  cloudItems.push(newItem);
                  // Upsert missing items to DB
                  await fetch('/api/cart', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newItem)
                  }).catch(e => console.error(e));
                }
              }
            }

            setCartItems([...cloudItems]);
            localStorage.setItem('shivaan_cart_universal', JSON.stringify(cloudItems));
         })
         .catch(err => console.error("Cloud cart matrix fetch structural fail:", err));
    }
  }, [status]);

  useEffect(() => {
    const total = cartItems.reduce((acc, item) => acc + (parsePrice(item.price) * item.quantity), 0);
    setCartTotal(total);
  }, [cartItems]);

  const addToCart = (newItem: CartItem, silent: boolean = false) => {
    setCartItems(prev => {
      let merged = [...prev];
      const existingParams = merged.find(item => item.id === newItem.id && item.size === newItem.size && item.color === newItem.color);
      if (existingParams) {
        merged = prev.map(item => 
          item.id === newItem.id && item.size === newItem.size && item.color === newItem.color
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      } else {
        merged = [...prev, newItem];
      }

      // Universal Offline DB Cache execution
      localStorage.setItem('shivaan_cart_universal', JSON.stringify(merged));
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

    if (!silent) setIsCartOpen(true); // Only open cart if not explicitly silent (for UI redirects)
  };

  const removeFromCart = (id: string, size?: string, color?: string) => {
    setCartItems(prev => {
       const mapped = prev.filter(item => {
         if (size && color) return !(item.id === id && item.size === size && item.color === color);
         if (size) return !(item.id === id && item.size === size);
         return item.id !== id;
       });

       localStorage.setItem('shivaan_cart_universal', JSON.stringify(mapped));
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

  const updateQuantity = (id: string, size: string, quantity: number, color?: string) => {
    if (quantity <= 0) {
      removeFromCart(id, size, color);
      return;
    }
    
    setCartItems(prev => {
      const mapped = prev.map(item => 
        (item.id === id && item.size === size && item.color === color) ? { ...item, quantity } : item
      );
      localStorage.setItem('shivaan_cart_universal', JSON.stringify(mapped));
      return mapped;
    });

    if (session) {
      const targetParams = cartItems.find(i => i.id === id && i.size === size);
      if (targetParams) {
         fetch('/api/cart', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ ...targetParams, quantity, mode: 'absolute' })
          }).catch(err => console.error(err));
      }
    }
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, isCartOpen, setIsCartOpen, cartTotal, clearCart }}>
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
