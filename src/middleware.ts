import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLogin = pathname.startsWith('/login');
  const isAuthApi = pathname.startsWith('/api/auth');
  const isApi = pathname.startsWith('/api/');

  // /api/auth/* (NextAuth) selalu lewat. /api/engine/* dan /api/* lainnya
  // pakai auth checking sendiri (return 401 JSON, bukan redirect HTML).
  if (isAuthApi || isApi) return NextResponse.next();

  if (!req.auth && !isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  if (req.auth && isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = '/';
    url.searchParams.delete('next');
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
});

export const config = {
  // Apply to all routes except Next internals + static files
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
