import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// NOTE: This file is intentionally minimal.
// Heavy auth logic in proxy/middleware causes CPU overhead on every request.
// Auth protection is handled client-side by ProtectedRoute and useAuth().
export function proxy(request: NextRequest) {
  // Pass all requests through without processing.
  return NextResponse.next()
}

export const config = {
  // Narrow the matcher — only run on actual protected page routes, not on every asset.
  // The original broad '/((?!_next/static|_next/image|favicon.ico).*)' ran
  // on ALL API routes and page navigations, adding per-request overhead.
  matcher: [
    '/messages/:path*',
    '/notifications/:path*',
    '/settings/:path*',
    '/bookmarks/:path*',
    '/dashboard/:path*',
    '/admin/:path*',
    '/ai-studio/:path*',
  ],
}
