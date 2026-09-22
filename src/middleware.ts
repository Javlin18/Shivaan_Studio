import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  // Protects the /account and /admin routes. Unauthenticated users will be redirected to /login.
  matcher: ["/account/:path*", "/admin/:path*"]
};
