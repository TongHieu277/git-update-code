import { NextRequest, NextResponse } from 'next/server';

import createMiddleware from 'next-intl/middleware';

import { KEY_ACCESS_TOKEN, LANGUAGE_VI } from '@/config/constants';
import { PRIVATE_ROUTERS, PUBLIC_ROUTERS } from './config/routers';
import { routing } from './i18n/routing';

export function middleware(req: NextRequest) {
  const res = createMiddleware(routing)(req);

  if (!res.headers.has('x-default-locale')) {
    res.headers.set('x-default-locale', req.headers.get('x-default-locale') || LANGUAGE_VI);
  }

  if (req.nextUrl.pathname === '/new-chat-unlimited') {
    return NextResponse.redirect(
      new URL(
        `${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.INDEX}${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}`,
        req.nextUrl,
      ),
    );
  }

  const isLoggedIn = req.cookies.has(KEY_ACCESS_TOKEN);
  const isPublicRoute = Object.values(PUBLIC_ROUTERS)
    .flatMap((router) => Object.values(router))
    .some((router) => req.nextUrl.pathname.includes(router));

  const isDiscoverPage = req.nextUrl.pathname === PRIVATE_ROUTERS.HOME.INDEX;

  if (!isLoggedIn && (isDiscoverPage || isPublicRoute)) {
    return res;
  }

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL(PUBLIC_ROUTERS.LOGIN.INDEX, req.nextUrl));
  }

  if (isLoggedIn && req.nextUrl.pathname === PUBLIC_ROUTERS.LOGIN.INDEX) {
    return NextResponse.redirect(new URL(PRIVATE_ROUTERS.HOME.INDEX, req.nextUrl));
  }

  return res;
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
