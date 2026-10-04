import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;
  const hostname = req.headers.get("host") || "";

  // 0. Convenience Subdomain Router
  // If the user navigates to admin.shivaan.in or admin.localhost, redirect them to the Command Node
  if (hostname.startsWith("admin.")) {
     const standardHost = hostname.replace("admin.", "");
     const destinationPath = pathname === "/" ? "/command-node" : (pathname.startsWith("/command-node") ? pathname : `/command-node${pathname}`);
     return NextResponse.redirect(`http://${standardHost}${destinationPath}`);
  }

  const isAccessingAdminPath = pathname.startsWith("/admin") || pathname.startsWith("/command-node") || pathname.startsWith("/admin-login");

  // Pass critical context headers to the Server Components
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-is-admin", isAccessingAdminPath ? "true" : "false");
  requestHeaders.set("x-pathname", pathname);

  // 1. RBAC Session Enforcement
  if (!pathname.startsWith("/api/auth")) {
      const token = await getToken({ 
        req, 
        secret: process.env.NEXTAUTH_SECRET 
      });
      
      // Storefront Account Protection
      if (pathname.startsWith("/account")) {
         if (!token) {
            const loginUrl = new URL("/login", req.url);
            loginUrl.searchParams.set("callbackUrl", req.url);
            return NextResponse.redirect(loginUrl);
         }
      }
      
      // Admin Dashboard Protection (Strict Root Enforcement)
      const isAdminProtectedPage = (pathname.startsWith("/admin") || pathname.startsWith("/command-node")) && !pathname.startsWith("/admin-login") && !pathname.startsWith("/command-node-auth");
      
      if (isAdminProtectedPage) {
         // Block unauthenticated users OR normal consumer accounts without root clearance
         if (!token || token.email !== 'root@shivaan.in') {
            const adminLoginUrl = new URL("/command-node-auth", req.url);
            adminLoginUrl.searchParams.set("callbackUrl", req.url);
            return NextResponse.redirect(adminLoginUrl);
         }
      }

      // If they are already root and hit the login page, rapidly bounce them straight to the Command Node
      if (pathname.startsWith("/command-node-auth") && token && token.email === 'root@shivaan.in') {
         return NextResponse.redirect(new URL("/command-node", req.url));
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
