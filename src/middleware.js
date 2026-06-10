import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

// Public paths that do NOT require authentication
const PUBLIC_PATHS = [
  "/",
  "/api/auth/login",
  "/api/auth/me",
  "/api/service-requests",
  "/api/landing-config",
  "/api/db-init",
  "/uploads",
  "/favicon.svg",
];

function isPublic(path) {
  return PUBLIC_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Allow all public assets and paths
  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  // Every other route requires a valid JWT cookie
  const token = request.cookies.get("token")?.value;

  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 },
      );
    }
    // Redirect dashboard/guarded pages to home
    return NextResponse.redirect(new URL("/", request.url));
  }

  const payload = await verifyToken(token);
  if (!payload) {
    const response = NextResponse.json(
      { success: false, error: "Invalid or expired session." },
      { status: 401 },
    );
    if (!pathname.startsWith("/api/")) {
      response.cookies.set("token", "", { maxAge: 0, path: "/" });
      return NextResponse.redirect(new URL("/", request.url));
    }
    // API route: clear cookie and return 401
    const apiResponse = NextResponse.json(
      { success: false, error: "Invalid or expired session." },
      { status: 401 },
    );
    apiResponse.cookies.set("token", "", { maxAge: 0, path: "/" });
    return apiResponse;
  }

  // Enrich headers with user info so downstream API routes / pages can read it
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-greendesk-user-id", payload.sub);
  requestHeaders.set("x-greendesk-user-role", payload.role);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.svg$|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.woff2$).*)",
  ],
};
