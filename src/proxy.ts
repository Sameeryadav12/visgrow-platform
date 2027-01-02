import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Two-step login needs to know which admin page is being shown
 * (otherwise it redirects forever). Only runs for /admin.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  response.headers.append("x-pathname", request.nextUrl.pathname);
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
