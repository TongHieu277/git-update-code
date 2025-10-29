import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider } from 'antd';
import enLocale from 'antd/locale/en_US';
import viLocale from 'antd/locale/vi_VN';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { Inter } from 'next/font/google';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import NextScript from 'next/script';

import { COLOR_PRIMARY, KEY_TOGGLE_SIDEBAR, LANGUAGE_VI, NEXT_PUBLIC_WEBSITE_DOMAIN } from '@/config/constants';
import { routing } from '@/i18n/routing';
import { getLanguage } from '@/utils';

import { Providers } from '@/store/Provider';
import RootLayoutClient from './layout.client';

import 'firebase/auth';
import 'firebase/database';
import 'firebase/storage';

import '@ant-design/v5-patch-for-react-19';

import '@fortawesome/fontawesome-svg-core/styles.css';

import '@xyflow/react/dist/style.css';
import 'swiper/css';
import 'swiper/css/navigation';

import '@/styles/tailwind.css';

import { BooleanProvider } from '@/context/BooleanContext';
import '@/styles/globals.scss';
import { getFavicon, getSitenameMetaTag, getTitleMetaTag } from '@/utils/SystemConfig';
import { headers } from 'next/headers';

const fontInter = Inter({
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  subsets: ['latin'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const requestHeaders = await headers();
  const host = requestHeaders.get('host') || ''; // ví dụ: "tqmai.vn"
  const t = await getTranslations({ locale, namespace: 'AppMetadata' });

  return {
    metadataBase: new URL(NEXT_PUBLIC_WEBSITE_DOMAIN),
    title: t(getTitleMetaTag(host)),
    description: t('text_description'),
    icons: getFavicon(host),
    openGraph: {
      type: 'website',
      url: NEXT_PUBLIC_WEBSITE_DOMAIN,
      title: t(getTitleMetaTag(host)),
      description: t('text_description'),
      siteName: t(getSitenameMetaTag(host)),
      images: [`${NEXT_PUBLIC_WEBSITE_DOMAIN}images/banner1.png`],
    },
    twitter: {
      card: 'summary_large_image',
      site: t(getSitenameMetaTag(host)),
      creator: t(getSitenameMetaTag(host)),
      images: [`${NEXT_PUBLIC_WEBSITE_DOMAIN}images/banner1.png`],
      title: t(getTitleMetaTag(host)),
      description: t('text_description'),
    },
    robots: {
      index: true,
      follow: true,
      indexifembedded: true,
      googleBot: {
        index: true,
        follow: true,
        indexifembedded: true,
      },
    },
    // verification: {
    //   google: 'O43KIvfs5rB6ztWsauApoOWyVwdIfYjt1Zw2bAhakIY',
    // },
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
  const cookieStore = await cookies();
  const myBoolean = cookieStore.get(KEY_TOGGLE_SIDEBAR)?.value === 'true';

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <ConfigProvider
      theme={{
        components: {
          Tabs: {
            inkBarColor: 'black',
            itemActiveColor: 'black',
            itemSelectedColor: 'black',
            itemHoverColor: 'black',
            itemColor: 'gray',
          },
          Input: {
            activeBorderColor: '#039696',
            hoverBorderColor: '#039696',
          },
        },
        token: {
          colorPrimary: COLOR_PRIMARY,
        },
      }}
      locale={getLanguage() === LANGUAGE_VI ? viLocale : enLocale}
    >
      <AntdRegistry>
        <html lang={locale} translate="no">
          {/* <Fragment>
            <noscript
              dangerouslySetInnerHTML={{
                __html: `<img height="1" width="1" style="display:none" 
                src="https://www.facebook.com/tr?id=1034931447868091&ev=PageView&noscript=1" 
                />`,
              }}
            />
          </Fragment> */}

          <NextScript async src="https://www.googletagmanager.com/gtag/js?id=AW-11308778515" />
          <NextScript
            id="gtag-script"
            async
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer = window.dataLayer || []; 
                function gtag(){dataLayer.push(arguments);} 
                gtag('js', new Date()); 
                gtag('config', 'AW-11308778515')`,
            }}
          />
          <NextScript
            id="fbq-script"
            async
            dangerouslySetInnerHTML={{
              __html: `!function(f,b,e,v,n,t,s) 
                        {if(f.fbq)return;n=f.fbq=function(){n.callMethod? 
                        n.callMethod.apply(n,arguments):n.queue.push(arguments)}; 
                        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0'; 
                        n.queue=[];t=b.createElement(e);t.async=!0; 
                        t.src=v;s=b.getElementsByTagName(e)[0]; 
                        s.parentNode.insertBefore(t,s)}(window, document,'script', 
                        'https://connect.facebook.net/en_US/fbevents.js'); 
                        fbq('init', '1034931447868091'); 
                        fbq('track', 'PageView');`,
            }}
          />

          {/* <NextScript src="https://apis.google.com/js/api.js" async /> */}
          {/* <NextScript src="https://accounts.google.com/gsi/client" async /> */}
          <script src="https://apis.google.com/js/api.js" async></script>
          <script src="https://accounts.google.com/gsi/client" async></script>

          <body className={fontInter.className} cz-shortcut-listen="true">
            <NextIntlClientProvider locale={locale} messages={messages}>
              <Providers>
                <RootLayoutClient>
                  <BooleanProvider initialBoolean={myBoolean}>{children}</BooleanProvider>
                </RootLayoutClient>
              </Providers>
            </NextIntlClientProvider>
          </body>
        </html>
      </AntdRegistry>
    </ConfigProvider>
  );
}
