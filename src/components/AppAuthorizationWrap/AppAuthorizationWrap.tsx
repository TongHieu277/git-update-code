'use client';

import { useState, type FC } from 'react';

import type { AppAuthorizationWrapProps } from '@/types/components';

import { useGoogleLogin } from '@react-oauth/google';
import { Button, ConfigProvider } from 'antd';
import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';

import { authLoginWithGoogle } from '@/api/auth';
import { KEY_AGENT_CODE, LANGUAGE_EN, LANGUAGE_VI } from '@/config/constants';
import { PRIVATE_ROUTERS, PUBLIC_ROUTERS } from '@/config/routers';
import { useAppDispatch, useEffectOnce } from '@/hooks';
import { Link, usePathname } from '@/i18n/routing';

import logoGoogle from '@/assets/icons/google.svg';
import enFlag from '@/assets/images/es-flag.png';
import viFlag from '@/assets/images/vi-flag.png';

import { getLogoUrl } from '@/utils/SystemConfig';
import cssModuleClasses from './AppAuthorizationWrap.module.scss';
const { HOME } = PRIVATE_ROUTERS;

const AppAuthorizationWrap: FC<AppAuthorizationWrapProps> = ({
  title,
  children,
  isShowLoginWithGoogle,
  isLoginView,
}) => {
  const t = useTranslations('AppAuthorization');

  const nextPathname = usePathname();
  const nextSearchParams = useSearchParams();
  const nextRouter = useRouter();
  const [hostname, setHostname] = useState<string | undefined>(undefined);

  const dispatch = useAppDispatch();

  const handleLoginWithGoogle = useGoogleLogin({
    onSuccess: async (res): Promise<void | undefined> => {
      dispatch(
        authLoginWithGoogle({
          token: res.access_token,
          // deviceKey: window.localStorage.getItem('SET_DEVICE_KEY'),
          agentCode: window.localStorage.getItem(KEY_AGENT_CODE)!,
        }),
      )
        .unwrap()
        .then(({ data }) => {
          if (data && data.token) {
            nextRouter.replace(`${HOME.INDEX}`);
          }
        });
    },
  });

  useEffectOnce(() => {
    setHostname(window.location.origin);
  });

  return (
    <ConfigProvider
      theme={{
        components: {
          Input: {
            controlHeight: 36,
          },
          Button: {
            controlHeight: 36,
          },
        },
      }}
    >
      <div
        className={clsx(
          'h-full flex justify-between px-5 py-3 lg:p-0',
          cssModuleClasses['app-authorization-wrap__wrapper'],
        )}
      >
        <div className={clsx('flex-1 flex flex-col', cssModuleClasses['app-authorization-wrap__left'])}>
          <div
            className={clsx(
              'flex justify-center lg:justify-start lg:ml-3',
              cssModuleClasses['app-authorization-wrap__logo-wrap'],
            )}
          >
            {hostname ? (
              hostname === 'https://tqmai.vn' ? (
                <Image
                  src={getLogoUrl(hostname)}
                  width="100"
                  height="80"
                  priority
                  className={cssModuleClasses['app-authorization-wrap__logo']}
                  alt=""
                />
              ) : (
                <Image
                  src={getLogoUrl(hostname)}
                  width="189"
                  height="80"
                  priority
                  className={cssModuleClasses['app-authorization-wrap__logo']}
                  alt=""
                />
              )
            ) : (
              ''
            )}
          </div>

          <div
            className={clsx(
              'flex-1 flex justify-center items-center',
              cssModuleClasses['app-authorization-wrap__form-wrapper'],
            )}
          >
            <div className={clsx('w-full h-fit', cssModuleClasses['form-wrapper__wrap'])}>
              <div className="text-center font-medium text-2xl mb-3 lg:mb-6">
                <span>{title}</span>
              </div>

              {children}

              <div
                className={clsx(
                  'flex justify-center items-center gap-x-3 lg:hidden',
                  cssModuleClasses['multiple-language__wrap'],
                )}
              >
                <div className={cssModuleClasses['multiple-language__item']}>
                  <Link
                    className="block w-full h-full"
                    locale={LANGUAGE_VI}
                    href={`${nextPathname}?${nextSearchParams}`.replace(/\?$/g, '')}
                  >
                    <Image src={viFlag} alt="" width="32" height="32" className="object-contain cursor-pointer" />
                  </Link>
                </div>
                <div className={cssModuleClasses['multiple-language__item']}>
                  <Link
                    className="block w-full h-full"
                    locale={LANGUAGE_EN}
                    href={`${nextPathname}?${nextSearchParams}`.replace(/\?$/g, '')}
                  >
                    <Image src={enFlag} alt="" width="32" height="32" className="object-contain cursor-pointer" />
                  </Link>
                </div>
              </div>

              {isShowLoginWithGoogle && (
                <div className={clsx('mt-3 lg:mt-6', cssModuleClasses['login-with-google__wrap'])}>
                  <div
                    className={clsx(
                      'flex items-center justify-center gap-x-2 cursor-pointer',
                      cssModuleClasses['login-with-google__box'],
                    )}
                    onClick={() => {
                      handleLoginWithGoogle();
                    }}
                  >
                    <div className="w-5 h-5">
                      <Image src={logoGoogle} width="20" height="20" alt="" />
                    </div>

                    <div className={cssModuleClasses['register-with-google__text']}>
                      <span>{t('text_login_with_Google')}</span>
                    </div>
                  </div>
                </div>
              )}

              <div
                className={clsx(
                  'flex items-center justify-center gap-x-1 lg:hidden mt-3',
                  cssModuleClasses['suggest__wrap'],
                )}
              >
                <div className={clsx('italic', cssModuleClasses['suggest__text'])}>
                  <span>
                    {t(isLoginView ? 'text_if_you_do_not_have_an_account' : 'text_if_you_already_have_an_account')}
                  </span>
                </div>
                <div className={cssModuleClasses['suggest__link']}>
                  {isLoginView ? (
                    <Link href={PUBLIC_ROUTERS.REGISTER.INDEX}>{t('text_register')}</Link>
                  ) : (
                    <Link href={PUBLIC_ROUTERS.LOGIN.INDEX}>{t('text_login')}</Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className={clsx(
            'hidden lg:flex justify-center items-center text-white',
            cssModuleClasses['app-authorization-wrap__right'],
          )}
        >
          <div className={clsx('w-fit h-fit', cssModuleClasses['suggest-register__wrap'])}>
            <div className="text-2xl font-medium">
              <span>{t('text_hello')}</span>
            </div>
            <div className="mt-2">
              <p className="mb-1">
                <span>{t('text_we_are_delighted_to_welcome_you_to')}&nbsp;</span>
                <span className="font-medium">{hostname === 'https://tqmai.vn' ? 'TQMAI' : 'CakeAI'} Chat</span>
              </p>
              <p className="mb-2">{t('text_this_is_the_best_AI_tool_for_you')}</p>
            </div>
            <div className="italic underline underline-offset-4">
              <span>{t('text_if_you_already_have_an_account')}</span>
            </div>
            <div className={clsx('flex justify-end mt-3', cssModuleClasses['suggest-register__btn'])}>
              <Link
                href={isLoginView ? PUBLIC_ROUTERS.REGISTER.INDEX : PUBLIC_ROUTERS.LOGIN.INDEX}
                className="w-fit h-fit"
              >
                <Button type="primary" className="font-medium">
                  {t(isLoginView ? 'text_register_now' : 'text_login_now')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default AppAuthorizationWrap;
