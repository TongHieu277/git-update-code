'use client';

import type { ReactNode } from 'react';

import { GoogleOAuthProvider } from '@react-oauth/google';
import { getAnalytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';

import { COLOR_PRIMARY, GOOGLE_CLIENT_ID, KEY_LANGUAGE, LANGUAGE_VI } from '@/config/constants';
import { firebaseConfig } from '@/config/firebase';
import { useEffectOnce } from '@/hooks';

import NextTopLoader from 'nextjs-toploader';

export default function RootLayoutClient({ children }: { children: ReactNode }) {
  useEffectOnce((): void => {
    if (!window.localStorage.getItem(KEY_LANGUAGE)) {
      window.localStorage.setItem(KEY_LANGUAGE, LANGUAGE_VI);
    }

    getAnalytics(initializeApp(firebaseConfig));
  });

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID!}>
      <>
        <NextTopLoader
          color={COLOR_PRIMARY}
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
        />
        <main className="app-main-element">{children}</main>

        {/* <AppFooter /> */}
      </>
    </GoogleOAuthProvider>
  );
}
