"use client";
import { ConvexProvider, ConvexReactClient } from "convex/react";

// Initialize the Convex client internally. It connects to the NEXT_PUBLIC_CONVEX_URL dynamically injected by 'npx convex dev'
const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL || "https://dummy.convex.cloud");

export default function ConvexClientProvider({ children }: { children: React.ReactNode }) {
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
