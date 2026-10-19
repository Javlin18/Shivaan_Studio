"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from "next-auth/react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export interface CartItem {
  id: string; // Used to be Postgres UUID, now explicitly maps to Convex String IDs
  slug: string;
  title: string;
  price: string;
  size: string;
  color?: string;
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
  const userId = session?.user?.email as string | undefined;

  // React State for UI & Offline Cache Validation
  const [offlineCart, setOfflineCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Convex Reactive Cloud State
  // SWR `fetch()` eliminated permanently. Deep React Node Websocket bindings activated.
  const cloudCartRaw = useQuery(api.cart.getCart, userId ? { userId } : "skip");
  const cloudCart = cloudCartRaw?.cartItems as CartItem[] | undefined;
  
  const upsertItem = useMutation(api.cart.upsertItem);
  const removeItem = useMutation(api.cart.removeItem);

  // Zero-Latency Fallback Array Selection Matrix
  const cartItems = userId ? (cloudCart || offlineCart) : offlineCart;

  // Parse price logic strictly
  const parsePrice = (priceStr: string) => {
    if (!priceStr) return 0;
    return parseInt(priceStr.replace(/[^0-9]/g, ''), 10);
  };

  // Mount logic: Hydrate from universal cache instantly (Offline First Rendering)
  useEffect(() => {
    try {
      const rawCache = localStorage.getItem('shivaan_cart_universal');
      if (rawCache) {
        const parsed = JSON.parse(rawCache);
        setTimeout(() => {
          setOfflineCart(parsed);
        }, 0);
      }
    } catch {
      // Fallback silently if cache is unreadable
    }
  }, []);

  // Structural Cloud Merge Logic on Authentication
  useEffect(() => {
    if (status === 'authenticated' && userId && cloudCart) {
      const cache = localStorage.getItem('shivaan_cart_universal');
      if (cache) {
        let local = JSON.parse(cache) as CartItem[];
        // Eradicate postgres legacy schema ghosts safely
        local = local.filter(ci => ci.id && ci.id.toString().length > 25);
        
        local.forEach(async (item) => {
          const exists = cloudCart.some(ci => ci.id === item.id && ci.size === item.size);
          if (!exists) {
            await upsertItem({
              userId,
              productId: item.id as Id<"products">,
              size: item.size,
              quantity: item.quantity
            }).catch(console.error);
          }
        });
      }
    }
  }, [status, userId, cloudCart, upsertItem]);

  // Aggregate Computation (Synchronous Derived State)
  const cartTotal = cartItems.reduce((acc, item) => acc + (parsePrice(item.price) * item.quantity), 0);

  const addToCart = (newItem: CartItem, silent: boolean = false) => {
    if (!newItem.id || newItem.id.toString().length < 25) {
      import('react-hot-toast').then(({ default: toast }) => {
        if (!silent) toast.error("Error: Demo CMS items cannot be purchased.");
      });
      return;
    }

    // 1. Optimistic Offline / Unauthenticated Execution
    let merged = [...offlineCart];
    const existingIndex = merged.findIndex(item => item.id === newItem.id && item.size === newItem.size && item.color === newItem.color);
    if (existingIndex > -1) {
      merged[existingIndex].quantity += newItem.quantity;
    } else {
      merged = [...merged, newItem];
    }
    setOfflineCart(merged);
    localStorage.setItem('shivaan_cart_universal', JSON.stringify(merged));

    // 2. Real-time Convex Architecture Sync
    if (userId) {
       upsertItem({
         userId,
         productId: newItem.id as Id<"products">,
         size: newItem.size,
         quantity: newItem.quantity
       }).catch(console.error);
    }

    if (!silent) setIsCartOpen(true);
  };

  const removeFromCart = (id: string, size?: string, color?: string) => {
    // 1. Structural Local Purge
    const mapped = offlineCart.filter(item => {
      if (size && color) return !(item.id === id && item.size === size && item.color === color);
      if (size) return !(item.id === id && item.size === size);
      return item.id !== id;
    });
    setOfflineCart(mapped);
    localStorage.setItem('shivaan_cart_universal', JSON.stringify(mapped));
    
    // 2. Convex Cloud Purge
    if (userId) {
       removeItem({ userId, productId: id as Id<"products">, size }).catch(console.error);
    }
  };

  const updateQuantity = (id: string, size: string, quantity: number, color?: string) => {
    if (quantity <= 0) {
      removeFromCart(id, size, color);
      return;
    }
    
    const mapped = offlineCart.map(item => 
      (item.id === id && item.size === size && item.color === color) ? { ...item, quantity } : item
    );
    setOfflineCart(mapped);
    localStorage.setItem('shivaan_cart_universal', JSON.stringify(mapped));

    if (userId) {
       upsertItem({ userId, productId: id as Id<"products">, size, quantity }).catch((err) => {
           console.error("Convex upsert desync:", err);
       });
    }
  };

  const clearCart = () => {
    setOfflineCart([]);
    localStorage.removeItem('shivaan_cart_universal');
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
