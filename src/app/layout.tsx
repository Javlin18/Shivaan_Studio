import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/context/CartContext";
import { NextAuthProvider } from "@/components/NextAuthProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const shivaan = Montserrat({ subsets: ["latin"], variable: "--font-shivaan", weight: "600" });

export const metadata: Metadata = {
  title: "shivaan",
  description: "Sculptural Avant-Garde Commerce",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${shivaan.variable} antialiased`}>
        <NextAuthProvider>
          <CartProvider>
            <Toaster position="top-center" />
            <Header />
            <CartDrawer />
            {children}
            <Footer />
          </CartProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
