import { NextResponse, type NextRequest } from 'next/server';

// Anything not listed here needs a session. Add routes as they are built.
const PUBLIC_PATHS = ['/onboard', '/login', '/forgot-password', '/reset-password', '/invite'];

/**
 * The API sets httpOnly `accessToken` / `refreshToken` cookies on the API
 * origin. The browser only sends them to that origin, so this middleware
 * cannot read them — it only knows whether the user has *ever* signed in by
 * the presence of the non-httpOnly `wh_session` hint cookie the login form
 * sets. Real authorisation is enforced by the API on every request.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const signedIn = Boolean(request.cookies.get('wh_session')?.value);
  const isPublic = PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (!signedIn && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }

  if (signedIn && pathname === '/login') {
    const url = request.nextUrl.clone();
    url.pathname = '/overview';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Everything except Next internals and static files.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)',
  ],
};
