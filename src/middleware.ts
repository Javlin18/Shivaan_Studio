import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;

  const isAccessingAdminPath = pathname.startsWith("/admin") || pathname.startsWith("/admin-login");

  // Pass critical context headers to the Server Components
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-is-admin", isAccessingAdminPath ? "true" : "false");
  requestHeaders.set("x-pathname", pathname);

  // 1. RBAC Session Enforcement
  if (!pathname.startsWith("/api/auth")) {
      const token = await getToken({ req });
      
      // Storefront Account Protection
      if (pathname.startsWith("/account")) {
         if (!token) {
            const loginUrl = new URL("/login", req.url);
            loginUrl.searchParams.set("callbackUrl", req.url);
            return NextResponse.redirect(loginUrl);
         }
      }
      
      // Admin Dashboard Protection
      if (pathname.startsWith("/admin") && pathname !== "/admin-login") {
         if (!token) {
            const adminLoginUrl = new URL("/admin-login", req.url);
            adminLoginUrl.searchParams.set("callbackUrl", req.url);
            return NextResponse.redirect(adminLoginUrl);
         }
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
