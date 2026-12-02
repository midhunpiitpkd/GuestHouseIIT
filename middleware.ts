import { NextRequest, NextResponse } from "next/server";

const AUDIT_USER = process.env.AUDIT_AUTH_USER;
const AUDIT_PASS = process.env.AUDIT_AUTH_PASS;

function isBasicAuthEnabled() {
  return !!(AUDIT_USER && AUDIT_PASS);
}

function unauthorized() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Restricted"',
    },
  });
}

export function middleware(request: NextRequest) {
  if (!isBasicAuthEnabled()) return NextResponse.next();

  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Basic ")) return unauthorized();

  const decoded = atob(authHeader.slice(6));
  const [user, pass] = decoded.split(":");

  if (user !== AUDIT_USER || pass !== AUDIT_PASS) return unauthorized();

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png).*)",
  ],
};
