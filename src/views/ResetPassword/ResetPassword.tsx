'use client';

import { type FC } from 'react';

import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { Button, Form, Input } from 'antd';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

import { authResetPassword, authSelector } from '@/api/auth';
import { PUBLIC_ROUTERS } from '@/config/routers';
import { useRouter } from 'nextjs-toploader/app';

import { AppAuthorizationWrap } from '@/components/AppAuthorizationWrap';

import cssModuleClasses from './ResetPassword.module.scss';

const PrefixInputAntd: FC = () => {
  return (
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
  );
};

const ResetPassword: FC = () => {
  const t = useTranslations('AppAuthorization');
  const [formRP] = Form.useForm();

  const nextRouter = useRouter();
  const nextSearchParams = useSearchParams();

  const dispatch = useAppDispatch();

  const { pendingAuthResetPassword } = useAppSelector(authSelector);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSubmitForm = (values: any): void => {
    dispatch(
      authResetPassword({
        email: values['email']?.trim(),
        password: values['password']?.trim(),
        otp: values['code']?.trim(),
      }),
    )
      .unwrap()
      .then((res) => {
        if (res.data) {
          nextRouter.push(PUBLIC_ROUTERS.LOGIN.INDEX);
        }
      });
  };

  useEffectOnce((): void => {
    if (nextSearchParams.has('q') || nextSearchParams.has('email')) {
      formRP.setFieldValue(
        'email',
        window.decodeURIComponent((nextSearchParams.get('q') || nextSearchParams.get('email'))!),
      );

      if (nextSearchParams.has('code')) {
        formRP.setFieldValue('code', window.decodeURIComponent(nextSearchParams.get('code')!));
      }
    } else {
      nextRouter.back();
    }
  });

  return (
    <AppAuthorizationWrap title={t('text_reset_password')}>
      <Form className={cssModuleClasses['register__form-wrap']} form={formRP} onFinish={handleSubmitForm}>
        <Form.Item style={{ display: 'none' }} name="email">
          <Input
            placeholder={t('text_enter_email')}
            prefix={
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <g clipPath="url(#clip0_435_15)">
                  <path
                    d="M15.3332 10.6669C15.1564 10.6669 14.9868 10.7371 14.8618 10.8621C14.7367 10.9872 14.6665 11.1567 14.6665 11.3335V12.6669C14.6665 13.1973 14.4558 13.706 14.0807 14.0811C13.7056 14.4561 13.1969 14.6669 12.6665 14.6669H11.3332C11.1564 14.6669 10.9868 14.7371 10.8618 14.8621C10.7367 14.9871 10.6665 15.1567 10.6665 15.3335C10.6665 15.5103 10.7367 15.6799 10.8618 15.8049C10.9868 15.93 11.1564 16.0002 11.3332 16.0002H12.6665C13.5502 15.9991 14.3975 15.6476 15.0223 15.0227C15.6472 14.3978 15.9988 13.5506 15.9998 12.6669V11.3335C15.9998 11.1567 15.9296 10.9872 15.8046 10.8621C15.6795 10.7371 15.51 10.6669 15.3332 10.6669Z"
                    fill="#788BA5"
                  />
                  <path
                    d="M0.666667 5.33333C0.843478 5.33333 1.01305 5.2631 1.13807 5.13807C1.2631 5.01305 1.33333 4.84348 1.33333 4.66667V3.33333C1.33333 2.8029 1.54405 2.29419 1.91912 1.91912C2.29419 1.54405 2.8029 1.33333 3.33333 1.33333H4.66667C4.84348 1.33333 5.01305 1.2631 5.13807 1.13807C5.2631 1.01305 5.33333 0.843478 5.33333 0.666667C5.33333 0.489856 5.2631 0.320286 5.13807 0.195262C5.01305 0.0702379 4.84348 0 4.66667 0L3.33333 0C2.4496 0.00105857 1.60237 0.352588 0.97748 0.97748C0.352588 1.60237 0.00105857 2.4496 0 3.33333L0 4.66667C0 4.84348 0.0702379 5.01305 0.195262 5.13807C0.320286 5.2631 0.489856 5.33333 0.666667 5.33333Z"
                    fill="#788BA5"
                  />
                  <path
                    d="M4.66667 14.6669H3.33333C2.8029 14.6669 2.29419 14.4561 1.91912 14.0811C1.54405 13.706 1.33333 13.1973 1.33333 12.6669V11.3335C1.33333 11.1567 1.2631 10.9872 1.13807 10.8621C1.01305 10.7371 0.843478 10.6669 0.666667 10.6669C0.489856 10.6669 0.320286 10.7371 0.195262 10.8621C0.0702379 10.9872 0 11.1567 0 11.3335L0 12.6669C0.00105857 13.5506 0.352588 14.3978 0.97748 15.0227C1.60237 15.6476 2.4496 15.9991 3.33333 16.0002H4.66667C4.84348 16.0002 5.01305 15.93 5.13807 15.8049C5.2631 15.6799 5.33333 15.5103 5.33333 15.3335C5.33333 15.1567 5.2631 14.9871 5.13807 14.8621C5.01305 14.7371 4.84348 14.6669 4.66667 14.6669Z"
                    fill="#788BA5"
                  />
                  <path
                    d="M12.6665 0H11.3332C11.1564 0 10.9868 0.0702379 10.8618 0.195262C10.7367 0.320286 10.6665 0.489856 10.6665 0.666667C10.6665 0.843478 10.7367 1.01305 10.8618 1.13807C10.9868 1.2631 11.1564 1.33333 11.3332 1.33333H12.6665C13.1969 1.33333 13.7056 1.54405 14.0807 1.91912C14.4558 2.29419 14.6665 2.8029 14.6665 3.33333V4.66667C14.6665 4.84348 14.7367 5.01305 14.8618 5.13807C14.9868 5.2631 15.1564 5.33333 15.3332 5.33333C15.51 5.33333 15.6795 5.2631 15.8046 5.13807C15.9296 5.01305 15.9998 4.84348 15.9998 4.66667V3.33333C15.9988 2.4496 15.6472 1.60237 15.0223 0.97748C14.3975 0.352588 13.5502 0.00105857 12.6665 0V0Z"
                    fill="#788BA5"
                  />
                  <path
                    d="M8.00016 7.3333C8.52758 7.3333 9.04315 7.17691 9.48168 6.88389C9.92021 6.59087 10.262 6.1744 10.4638 5.68713C10.6657 5.19986 10.7185 4.66368 10.6156 4.1464C10.5127 3.62911 10.2587 3.15396 9.88578 2.78102C9.51284 2.40808 9.03769 2.1541 8.5204 2.05121C8.00312 1.94832 7.46694 2.00112 6.97967 2.20296C6.4924 2.40479 6.07593 2.74659 5.78291 3.18512C5.48989 3.62365 5.3335 4.13922 5.3335 4.66664C5.3335 5.37388 5.61445 6.05216 6.11454 6.55226C6.61464 7.05235 7.29292 7.3333 8.00016 7.3333ZM8.00016 3.3333C8.26387 3.3333 8.52166 3.4115 8.74092 3.55801C8.96019 3.70452 9.13109 3.91276 9.232 4.15639C9.33292 4.40003 9.35932 4.66812 9.30788 4.92676C9.25643 5.1854 9.12944 5.42298 8.94297 5.60945C8.7565 5.79592 8.51892 5.9229 8.26028 5.97435C8.00164 6.0258 7.73355 5.99939 7.48992 5.89848C7.24628 5.79756 7.03805 5.62666 6.89154 5.4074C6.74503 5.18813 6.66683 4.93035 6.66683 4.66664C6.66683 4.31302 6.80731 3.97388 7.05735 3.72383C7.3074 3.47378 7.64654 3.3333 8.00016 3.3333Z"
                    fill="#788BA5"
                  />
                  <path
                    d="M12.0002 13.3335C12.177 13.3335 12.3465 13.2633 12.4716 13.1383C12.5966 13.0133 12.6668 12.8437 12.6668 12.6669C12.6658 11.6063 12.244 10.5895 11.4941 9.83961C10.7442 9.0897 9.72737 8.66793 8.66683 8.66687H7.3335C6.27295 8.66793 5.25615 9.0897 4.50624 9.83961C3.75632 10.5895 3.33456 11.6063 3.3335 12.6669C3.3335 12.8437 3.40373 13.0133 3.52876 13.1383C3.65378 13.2633 3.82335 13.3335 4.00016 13.3335C4.17697 13.3335 4.34654 13.2633 4.47157 13.1383C4.59659 13.0133 4.66683 12.8437 4.66683 12.6669C4.66683 11.9596 4.94778 11.2813 5.44788 10.7813C5.94797 10.2812 6.62625 10.0002 7.3335 10.0002H8.66683C9.37407 10.0002 10.0524 10.2812 10.5524 10.7813C11.0525 11.2813 11.3335 11.9596 11.3335 12.6669C11.3335 12.8437 11.4037 13.0133 11.5288 13.1383C11.6538 13.2633 11.8234 13.3335 12.0002 13.3335Z"
                    fill="#788BA5"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_435_15">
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
            {
              min: 6,
              message: t('text_error_password_minimum_characters', { minimumLength: 6 }),
            },
          ]}
        >
          <Input.Password placeholder={t('text_enter_password')} prefix={<PrefixInputAntd />} />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          rules={[
            {
              required: true,
              whitespace: true,
              message: t('text_error_please_re-enter_password'),
            },
            {
              validator: (_, value) => {
                if (value && value.trim()) {
                  if (value === formRP.getFieldValue('password')) {
                    return Promise.resolve();
                  }

                  return Promise.reject(t('text_error_passwords_do_not_match'));
                }

                return Promise.reject();
              },
            },
          ]}
        >
          <Input.Password placeholder={t('text_re-enter_password')} prefix={<PrefixInputAntd />} />
        </Form.Item>

        <Form.Item
          name="code"
          rules={[
            {
              required: true,
              whitespace: true,
              message: t('text_error_please_enter_password'),
            },
          ]}
        >
          <Input placeholder={t('text_enter_otp')} prefix={<PrefixInputAntd />} />
        </Form.Item>

        <Form.Item>
          <Button
            block
            type="primary"
            htmlType="submit"
            className={cssModuleClasses['form__button']}
            loading={pendingAuthResetPassword}
          >
            {t('text_send')}
          </Button>
        </Form.Item>
      </Form>
    </AppAuthorizationWrap>
  );
};

export default ResetPassword;
