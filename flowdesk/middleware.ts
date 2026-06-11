import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";

/** Route prefixes that require specific roles. First match wins. */
const ROLE_GUARDS: { prefix: string; roles: Role[] }[] = [
  { prefix: "/admin", roles: ["ADMIN"] },
  { prefix: "/approvals", roles: ["ADMIN", "APPROVER"] },
];

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth.token?.role as Role | undefined;

    const guard = ROLE_GUARDS.find((g) => pathname.startsWith(g.prefix));
    if (guard && (!role || !guard.roles.includes(role))) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: { signIn: "/login" },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/requests/:path*",
    "/approvals/:path*",
    "/admin/:path*",
    "/reports/:path*",
    "/notifications/:path*",
  ],
};
