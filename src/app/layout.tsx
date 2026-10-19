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

import { unstable_cache } from 'next/cache';

const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

const getCachedCategories = unstable_cache(
  async () => {
    try {
      return await client.query(api.catalog.getCategories);
    } catch (e) {
      return [];
    }
  },
  ['layout-categories-matrix'],
  { revalidate: 60 }
);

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

  const serverCategories = await getCachedCategories();

  return (
    <html lang="en" className={`scroll-smooth ${isAdminDomain ? 'admin-system' : ''}`}>
      <head>
        <link rel="preconnect" href="https://pub-5824410bb8114005a0a1501a7b1ec22f.r2.dev" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://pub-5824410bb8114005a0a1501a7b1ec22f.r2.dev" />
        <link rel="preconnect" href="https://whimsical-pony-554.convex.cloud" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://whimsical-pony-554.convex.cloud" />
      </head>
      <body className={`${inter.className} ${inter.variable} ${shivaan.variable} antialiased`}>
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
