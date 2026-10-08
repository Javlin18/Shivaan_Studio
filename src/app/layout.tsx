import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import DiscountPopup from "@/components/DiscountPopup";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/context/CartContext";
import { NextAuthProvider } from "@/components/NextAuthProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const shivaan = Montserrat({ subsets: ["latin"], variable: "--font-shivaan", weight: "600" });

import ConvexClientProvider from "./ConvexClientProvider";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../convex/_generated/api";

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export const metadata: Metadata = {
  title: "Shivaan Studio",
  description: "Sculptural Avant-Garde Commerce",
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await Promise.resolve(headers());
  const isAdminDomain = headersList.get("x-is-admin") === "true";

  let serverCategories: any[] = [];
  try {
     serverCategories = await client.query(api.catalog.getCategories);
  } catch(e) { console.error("Initial nav binding fault"); }

  return (
    <html lang="en" className={`scroll-smooth ${isAdminDomain ? 'admin-system' : ''}`}>
      <body className={`${inter.variable} ${shivaan.variable} antialiased`}>
        <NextAuthProvider>
          <ConvexClientProvider>
            <CartProvider>
              <Toaster position="top-center" />
              {!isAdminDomain && <Header initialCategories={serverCategories} />}
              {!isAdminDomain && <CartDrawer />}
              {children}
              {!isAdminDomain && <Footer />}
              {!isAdminDomain && <DiscountPopup />}
            </CartProvider>
          </ConvexClientProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
