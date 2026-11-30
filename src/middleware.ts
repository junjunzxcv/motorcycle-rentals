import { NextResponse, type NextRequest } from "next/server";
import { checkBasicAuth } from "@/lib/basic-auth";

export function middleware(req: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) {
    return new NextResponse("Admin is disabled. Set the ADMIN_PASSWORD environment variable.", { status: 503 });
  }
  if (checkBasicAuth(req.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="MotoRent admin"' },
  });
}

export const config = { matcher: ["/admin/:path*"] };
