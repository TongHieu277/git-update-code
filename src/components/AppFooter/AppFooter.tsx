'use client';

import type { FC } from 'react';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

import { KEY_LANGUAGE, LANGUAGE_EN, LANGUAGE_VI } from '@/config/constants';
import { Link, usePathname } from '@/i18n/routing';

import enFlag from '@/assets/images/es-flag.png';
import viFlag from '@/assets/images/vi-flag.png';

import cssModuleClasses from './AppFooter.module.scss';

const AppFooter: FC = () => {
  const t = useTranslations('AppFooter');

  const nextPathname = usePathname();
  const nextSearchParams = useSearchParams();

  const handleChangeLanguage = (language: string) => {
    if (window.localStorage.getItem(KEY_LANGUAGE)) {
      window.localStorage.setItem(KEY_LANGUAGE, language);
    }
  };

  return (
    <footer className={clsx('w-full h-8 hidden lg:block', cssModuleClasses['app-footer'])}>
      <div className="container h-full flex items-center justify-around text-white">
        <div className="italic">
          <span>{t('text_join_our_community')}</span>
        </div>

        <div className={cssModuleClasses['app-footer__link-social-wrap']}>
          <a href="https://www.facebook.com/sia.ai.vn" target="_blank" rel="noopener noreferrer">
            {t('text_facebook')}
          </a>
        </div>

        <div className={cssModuleClasses['app-footer__link-social-wrap']}>
          <a href="https://zalo.me/4137142263352630663" target="_blank" rel="noopener noreferrer">
            {t('text_zalo')}
          </a>
        </div>

        {/* <div className="flex items-center gap-x-2">
          <div className="">
            <span>{t('text_hotline')}:</span>
          </div>
          <div className={cssModuleClasses['app-footer__link-social-wrap']}>
            <a href="tel:+84977898969">0977 898 969</a>
          </div>
        </div> */}

        <div className="flex items-center gap-x-2">
          <div className="">
            <span>{t('text_language')}:</span>
          </div>

          <div className="flex items-center gap-x-2">
            <div className="w-8 h-8 overflow-hidden">
              <Link
                className="block w-full h-full"
                locale={LANGUAGE_VI}
                href={`${nextPathname}?${nextSearchParams}`.replace(/\?$/g, '')}
                onClick={() => handleChangeLanguage(LANGUAGE_VI)}
              >
                <Image src={viFlag} alt="" width="32" height="32" className="object-contain cursor-pointer" />
              </Link>
            </div>
            <div className="w-8 h-8 overflow-hidden">
              <Link
                className="block w-full h-full"
                locale={LANGUAGE_EN}
                href={`${nextPathname}?${nextSearchParams}`.replace(/\?$/g, '')}
                onClick={() => handleChangeLanguage(LANGUAGE_EN)}
              >
                <Image src={enFlag} alt="" width="32" height="32" className="object-contain cursor-pointer" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default AppFooter;
