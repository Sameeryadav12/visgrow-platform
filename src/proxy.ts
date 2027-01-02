import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Two-step login needs to know which admin page is being shown
 * (otherwise it redirects forever). Only runs for /admin.
 *
 * The pathname is set on the REQUEST headers, which is the only way Next.js
 * reliably hands a value to server components. Setting it on the response
 * caused redirect loops.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = { matcher: ["/admin/:path*"] };
