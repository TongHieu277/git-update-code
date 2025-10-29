'use client';

import { type EffectCallback, type FC } from 'react';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';

import { Button, Form, Input } from 'antd';

import { authLogin, authSelector } from '@/api/auth';
import { KEY_AGENT_CODE } from '@/config/constants';
import { PRIVATE_ROUTERS, PUBLIC_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { Link } from '@/i18n/routing';
import { cleanFormData } from '@/utils';

import { AppAuthorizationWrap } from '@/components/AppAuthorizationWrap';

import { getAgentCode } from '@/utils/SystemConfig';
import cssModuleClasses from './Login.module.scss';
const { HOME } = PRIVATE_ROUTERS;

const Login: FC = () => {
  const t = useTranslations('AppAuthorization');
  const nextRouter = useRouter();
  const searchParams = useSearchParams();

  const dispatch = useAppDispatch();

  const { pendingAuthLogin } = useAppSelector(authSelector);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSubmitForm = (values: any): void => {
    dispatch(authLogin(cleanFormData(values)))
      .unwrap()
      .then((res) => {
        if (res && res.data && res.data.token) {
          nextRouter.replace(HOME.INDEX);
        }
      });
  };

  useEffectOnce((): ReturnType<EffectCallback> => {
    const origin = window.location.origin;
    if (searchParams.has('agentCode') && searchParams.get('agentCode')) {
      window.localStorage.setItem(KEY_AGENT_CODE, searchParams.get('agentCode')!.toString());
    } else if (getAgentCode(origin)) {
      window.localStorage.setItem(KEY_AGENT_CODE, getAgentCode(origin) ?? '');
    }
  });

  return (
    <AppAuthorizationWrap title={t('text_login')} isLoginView isShowLoginWithGoogle>
      <Form className={cssModuleClasses['login__form-wrap']} onFinish={handleSubmitForm}>
        <Form.Item
          name="email"
          rules={[
            {
              required: true,
              whitespace: true,
              message: t('text_error_please_enter_account'),
            },
          ]}
        >
          <Input
            placeholder="Email"
            prefix={
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <g clipPath="url(#clip0_337_28)">
                  <path
                    d="M12.6667 0.666565H3.33333C2.4496 0.667624 1.60237 1.01915 0.97748 1.64404C0.352588 2.26894 0.00105857 3.11617 0 3.9999L0 11.9999C0.00105857 12.8836 0.352588 13.7309 0.97748 14.3558C1.60237 14.9806 2.4496 15.3322 3.33333 15.3332H12.6667C13.5504 15.3322 14.3976 14.9806 15.0225 14.3558C15.6474 13.7309 15.9989 12.8836 16 11.9999V3.9999C15.9989 3.11617 15.6474 2.26894 15.0225 1.64404C14.3976 1.01915 13.5504 0.667624 12.6667 0.666565ZM3.33333 1.9999H12.6667C13.0659 2.00068 13.4557 2.12091 13.786 2.3451C14.1163 2.56929 14.3719 2.8872 14.52 3.2579L9.41467 8.3639C9.03895 8.73811 8.53028 8.94821 8 8.94821C7.46972 8.94821 6.96105 8.73811 6.58533 8.3639L1.48 3.2579C1.6281 2.8872 1.88374 2.56929 2.21403 2.3451C2.54432 2.12091 2.93414 2.00068 3.33333 1.9999ZM12.6667 13.9999H3.33333C2.8029 13.9999 2.29419 13.7892 1.91912 13.4141C1.54405 13.039 1.33333 12.5303 1.33333 11.9999V4.9999L5.64267 9.30657C6.26842 9.93074 7.11617 10.2813 8 10.2813C8.88383 10.2813 9.73158 9.93074 10.3573 9.30657L14.6667 4.9999V11.9999C14.6667 12.5303 14.456 13.039 14.0809 13.4141C13.7058 13.7892 13.1971 13.9999 12.6667 13.9999Z"
                    fill="#788BA5"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_337_28">
                    <rect width="16" height="16" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            }
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[
            {
              required: true,
              whitespace: true,
              message: t('text_error_please_enter_password'),
            },
          ]}
        >
          <Input.Password
            placeholder={t('text_password')}
            prefix={
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <g clipPath="url(#clip0_337_37)">
                  <path
                    d="M12.6663 5.616V4.66667C12.6663 3.42899 12.1747 2.242 11.2995 1.36684C10.4243 0.491665 9.23735 0 7.99967 0C6.762 0 5.57501 0.491665 4.69984 1.36684C3.82467 2.242 3.33301 3.42899 3.33301 4.66667V5.616C2.73925 5.87514 2.23387 6.30168 1.87867 6.84347C1.52348 7.38527 1.33386 8.01882 1.33301 8.66667V12.6667C1.33407 13.5504 1.6856 14.3976 2.31049 15.0225C2.93538 15.6474 3.78261 15.9989 4.66634 16H11.333C12.2167 15.9989 13.064 15.6474 13.6889 15.0225C14.3138 14.3976 14.6653 13.5504 14.6663 12.6667V8.66667C14.6655 8.01882 14.4759 7.38527 14.1207 6.84347C13.7655 6.30168 13.2601 5.87514 12.6663 5.616ZM4.66634 4.66667C4.66634 3.78261 5.01753 2.93477 5.64265 2.30964C6.26777 1.68452 7.11562 1.33333 7.99967 1.33333C8.88373 1.33333 9.73158 1.68452 10.3567 2.30964C10.9818 2.93477 11.333 3.78261 11.333 4.66667V5.33333H4.66634V4.66667ZM13.333 12.6667C13.333 13.1971 13.1223 13.7058 12.7472 14.0809C12.3721 14.456 11.8634 14.6667 11.333 14.6667H4.66634C4.13591 14.6667 3.6272 14.456 3.25213 14.0809C2.87705 13.7058 2.66634 13.1971 2.66634 12.6667V8.66667C2.66634 8.13623 2.87705 7.62753 3.25213 7.25245C3.6272 6.87738 4.13591 6.66667 4.66634 6.66667H11.333C11.8634 6.66667 12.3721 6.87738 12.7472 7.25245C13.1223 7.62753 13.333 8.13623 13.333 8.66667V12.6667Z"
                    fill="#788BA5"
                  />
                  <path
                    d="M7.99968 9.33313C7.82287 9.33313 7.6533 9.40337 7.52827 9.52839C7.40325 9.65342 7.33301 9.82298 7.33301 9.9998V11.3331C7.33301 11.5099 7.40325 11.6795 7.52827 11.8045C7.6533 11.9296 7.82287 11.9998 7.99968 11.9998C8.17649 11.9998 8.34606 11.9296 8.47109 11.8045C8.59611 11.6795 8.66635 11.5099 8.66635 11.3331V9.9998C8.66635 9.82298 8.59611 9.65342 8.47109 9.52839C8.34606 9.40337 8.17649 9.33313 7.99968 9.33313Z"
                    fill="#374957"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_337_37">
                    <rect width="16" height="16" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            }
          />
        </Form.Item>

        <div className="flex justify-end mb-2">
          <Link
            href={PUBLIC_ROUTERS.FORGOT_PASSWORD.INDEX}
            className={clsx('text-primary', cssModuleClasses['text-forgot-password'])}
          >
            {t('text_forgot_password')}
          </Link>
        </div>

        <Form.Item>
          <Button
            htmlType="submit"
            type="primary"
            block
            loading={pendingAuthLogin}
            className={cssModuleClasses['form__button']}
          >
            {t('text_login')}
          </Button>
        </Form.Item>
      </Form>
    </AppAuthorizationWrap>
  );
};

export default Login;
