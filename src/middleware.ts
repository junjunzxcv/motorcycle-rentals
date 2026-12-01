import { NextResponse, type NextRequest } from "next/server";
import { checkBasicAuth } from "@/lib/basic-auth";

export function middleware(req: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) {
    return new NextResponse("Admin is disabled. Set the ADMIN_PASSWORD environment variable.", { status: 503 });
  }
  if (checkBasicAuth(req.headers.get("authorization"))) return NextResponse.next();
  // Background requests (Next.js prefetch / RSC) must not trigger the browser's login popup.
  const background = req.headers.get("next-router-prefetch") || req.headers.get("rsc") || req.headers.get("purpose") === "prefetch";
  if (background) return new NextResponse(null, { status: 401 });
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="MotoRent admin"' },
  });
}

export const config = { matcher: ["/admin/:path*"] };
