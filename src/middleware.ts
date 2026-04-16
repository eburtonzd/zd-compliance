import { auth } from "@/lib/auth";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isOnDashboard = req.nextUrl.pathname.startsWith("/dashboard");
  const isOnAdmin = req.nextUrl.pathname.startsWith("/admin");
  const isOnLogin = req.nextUrl.pathname === "/login";
  const isOnAuthFlow =
    req.nextUrl.pathname === "/verificar-otp" ||
    req.nextUrl.pathname === "/cambiar-password";

  // Auth flow pages require login but should not redirect to dashboard
  if (isOnAuthFlow && !isLoggedIn) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }

  if ((isOnDashboard || isOnAdmin) && !isLoggedIn) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }

  if (isOnAdmin && isLoggedIn) {
    const role = (req.auth as any)?.user?.role;
    if (role !== "super_admin") {
      return Response.redirect(new URL("/dashboard", req.nextUrl));
    }
  }

  if (isOnLogin && isLoggedIn) {
    const role = (req.auth as any)?.user?.role;
    if (role === "super_admin") {
      return Response.redirect(new URL("/admin", req.nextUrl));
    }
    return Response.redirect(new URL("/dashboard", req.nextUrl));
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/verificar-otp", "/cambiar-password"],
};
