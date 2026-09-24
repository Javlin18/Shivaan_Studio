import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const hostname = req.headers.get("host") || "";
  const pathname = url.pathname;

  const isAdminDomain = hostname.startsWith("admin.");
  const isAccessingAdminPath = pathname.startsWith("/admin");

  // Pass critical context headers to the Server Components
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-admin-domain", isAdminDomain ? "true" : "false");
  requestHeaders.set("x-pathname", pathname);

  // 1. RBAC Session Enforcement
  const isProtectedPath = isAdminDomain || isAccessingAdminPath || pathname.startsWith("/account");
  if (isProtectedPath && pathname !== "/login" && !pathname.startsWith("/api/auth")) {
    const token = await getToken({ req });
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      const secureHost = req.headers.get("host") || "localhost:3000";
      const protocol = req.nextUrl.protocol;
      loginUrl.searchParams.set("callbackUrl", `${protocol}//${secureHost}${pathname}`);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Subdomain Proxy Rewriting (admin.shivaan.in -> /admin/...)
  if (isAdminDomain) {
    if (pathname === "/_next" || pathname.startsWith("/api")) {
       return NextResponse.next({ request: { headers: requestHeaders } });
    }
    
    if (pathname === "/login") {
        url.pathname = `/admin-login`;
        return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
    }

    if (!pathname.startsWith("/admin")) {
        url.pathname = `/admin${pathname === "/" ? "" : pathname}`;
        return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
    }
  } else {
    // 3. Native Path Block (Force users hitting /admin to the subdomain in Production Custom Domains)
    const isDevelopment = hostname.includes("localhost") || hostname.includes("vercel.app");
    
    if (!isDevelopment && (pathname === "/admin" || pathname.startsWith("/admin/"))) {
       const protocol = req.nextUrl.protocol;
       const host = hostname.replace("www.", "");
       
       const adminUrl = new URL(
           pathname.replace("/admin", "") || "/", 
           `${protocol}//admin.${host}`
       );
       return NextResponse.redirect(adminUrl);
    }
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
