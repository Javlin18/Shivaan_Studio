import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;
  const hostname = req.headers.get("host") || "";

  // 0. Subdomain Multi-Tenant Router (Isolate Admin)
  const isAdminDomain = hostname.startsWith("admin.");

  // Strict Network Blocking: If a user types shivaanstudio.in/admin directly on main site, violently block them
  if (!isAdminDomain && (pathname.startsWith("/admin") || pathname.startsWith("/admin-login"))) {
     return NextResponse.redirect(new URL("/", req.url));
  }

  // 1. RBAC Session Enforcement (Only decrypt JWT when route requires authentication)
  const needsAuth = isAdminDomain || pathname.startsWith("/account");
  if (needsAuth && !pathname.startsWith("/api/auth")) {
      const token = await getToken({ 
        req, 
        secret: process.env.NEXTAUTH_SECRET 
      });
      
      // Storefront Account Protection
      if (pathname.startsWith("/account") && !isAdminDomain) {
         if (!token) {
            const loginUrl = new URL("/login", req.url);
            loginUrl.searchParams.set("callbackUrl", req.url);
            return NextResponse.redirect(loginUrl);
         }
      }
      
      // Admin Dashboard Protection
      if (isAdminDomain) {
         const isAuthPage = pathname === "/login" || pathname === "/admin-login";
         
         // Block unauthenticated users OR normal consumer accounts without root clearance
         if (!token || token.email !== 'root@shivaan.in') {
            if (!isAuthPage) {
               // Redirect to auth page natively
               return NextResponse.redirect(new URL("/login", req.url));
            }
         } else {
            // Already logged in as root => Force them to homepage if they land on login
            if (isAuthPage) {
               return NextResponse.redirect(new URL("/", req.url));
            }
         }
      }
  }

  // Pass critical context headers to the Server Components
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-is-admin", isAdminDomain ? "true" : "false");
  requestHeaders.set("x-pathname", pathname);

  // 2. Next.js App Router Native Subdomain Rewriter
  if (isAdminDomain) {
      // Preserve NextAuth and raw API execution boundaries without proxy interference
      if (pathname.startsWith("/api")) {
         return NextResponse.next({ request: { headers: requestHeaders } });
      }

      const isAuthPage = pathname === "/login" || pathname === "/admin-login";
      
      if (isAuthPage) {
         return NextResponse.rewrite(new URL(`/admin-login`, req.url), { request: { headers: requestHeaders } });
      }
      
      // Mask all internal admin routing securely (including root mapping)
      if (!pathname.startsWith("/admin")) {
         const rewritePath = pathname === "/" ? "/admin" : `/admin${pathname}`;
         return NextResponse.rewrite(new URL(rewritePath, req.url), { request: { headers: requestHeaders } });
      }
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, images, and standard static extensions
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ],
};
