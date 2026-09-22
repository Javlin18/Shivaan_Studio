"use client";

import { CartProvider } from "./CartContext";
import { Toaster } from "react-hot-toast";
import CartDrawer from "@/components/CartDrawer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <Toaster position="bottom-center" />
      <CartDrawer />
      {children}
    </CartProvider>
  );
}
