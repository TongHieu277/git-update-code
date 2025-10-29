'use client';

import { useEffect, type FC } from 'react';

import type { AppLayoutProps } from '@/types/components';

import { Drawer, Dropdown } from 'antd';
import { clsx } from 'clsx';
import Image from 'next/image';
import { useBoolean } from 'usehooks-ts';

import { usePathname, useRouter } from '@/i18n/routing';

import { Sidebar } from '../Sidebar';

import { useAppDispatch, useAppSelector } from '@/hooks';
import { useSearchParams } from 'next/navigation';
import cssModuleClasses from './AppLayoutNoloading.module.scss';

import { authLogout, authSelector } from '@/api/auth';
import iconStar from '@/assets/icons/icon-star.svg';

import iconMenu from '@/assets/icons/menu.svg';
import defaultAvatar from '@/assets/images/ic_img_avatar.svg';
import { useBooleanToggle } from '@/context/BooleanContext';
import { useTranslations } from 'next-intl';

const AppLayoutNoloading: FC<AppLayoutProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { booleanValue } = useBooleanToggle();
  const { responseMyProfile } = useAppSelector(authSelector);

  const isOpenMenu = useBoolean(false);
  const isHideSiderbar = useBoolean(false);
  // const [hostname, setHostname] = useState<string | undefined>(undefined);
  const nextSearchParams = useSearchParams();
  const pathName = usePathname();
  const nextRouter = useRouter();
  const t = useTranslations('AppHeader');

  const handleNextPayment = () => {
    nextRouter.push('/payment');
  };

  const handlePageInfoPersonal = () => {
    nextRouter.push('/personal-information');
  };

  const handleLogout = () => {
    dispatch(authLogout());
  };

  useEffect(() => {
    if (nextSearchParams.has('hide') && nextSearchParams.get('hide')) {
      isHideSiderbar.setTrue();
    } else {
      isHideSiderbar.setFalse();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextSearchParams.get('hide')]);

  // useEffectOnce(() => {
  //   setHostname(window.location.origin);
  // });

  return (
    <div className={clsx('flex flex-row w-full', cssModuleClasses['app-layout__wrap'])}>
      <Drawer
        // className="lg:hidden"
        placement="left"
        classNames={{
          header: cssModuleClasses['app-meu-drawer__header'],
          body: cssModuleClasses['app-meu-drawer__body'],
        }}
        open={isOpenMenu.value}
        onClose={isOpenMenu.setFalse}
        width={260}
        destroyOnClose
      >
        {/* <div className="absolute top-6 right-3.5 w-5 h-6 flex justify-center" onClick={isOpenMenu.setFalse}>
          <FontAwesomeIcon icon={faClose} className="text-2xl w-full h-full text-slate-600" />
        </div> */}
        <Sidebar onToggleMenu={isOpenMenu.setFalse} isExpanded={isOpenMenu.value} />
      </Drawer>

      {/* {!isHideSiderbar.value && ( */}

      <div
        className={clsx(
          'hidden lg:block bg-[#111827]',
          cssModuleClasses['app-menu__desktop'],
          pathName !== '/support'
            ? booleanValue
              ? cssModuleClasses['app-menu__desktop--open']
              : cssModuleClasses['app-menu__desktop--collapse']
            : booleanValue
            ? cssModuleClasses['app-menu__desktop--open']
            : cssModuleClasses['app-menu__desktop--closed'],
        )}
      >
        <div className={cssModuleClasses['sidebar-nav']}>
          <Sidebar />
        </div>
      </div>

      {/* )} */}

      <div className={clsx('flex-1 flex flex-col overflow-hidden relative', cssModuleClasses['app-body__wrap'])}>
        <div className="block lg:hidden z-40 fixed top-0 w-full h-10 bg-[#029697]">
          <Image
            src={iconMenu}
            alt=""
            onClick={isOpenMenu.toggle}
            className={`cursor-pointer ml-3 mt-2 z-50 fixed md:hidden`}
          />
        </div>

        {pathName !== '/support' && (
          <header className="text-white text-base relative hidden lg:block">
            <Image src={iconStar} alt="" />
            {responseMyProfile?.packageId && responseMyProfile?.packageId != 1 ? (
              <span className="font-semibold">{t('text_title_1')}</span>
            ) : (
              <div className="contents">
                <span className="font-semibold">{t('text_title_2')} </span>
                <span>{t('text_title_3')}</span>
                <div
                  className="bg-white text-[#1A1A1A] font-medium rounded-full text-sm px-1.5 cursor-pointer uppercase"
                  onClick={handleNextPayment}
                >
                  {t('text_claim')}
                </div>
              </div>
            )}
            {responseMyProfile ? (
              <Dropdown
                menu={{
                  items: [
                    {
                      key: 1,
                      label: t('text_profile'),
                      onClick: handlePageInfoPersonal,
                    },
                    { key: 2, label: t('text_logout'), onClick: handleLogout },
                  ],
                }}
              >
                <div className="absolute right-10 top-0 bottom-0 flex items-center">
                  {responseMyProfile.avatar ? (
                    <Image
                      src={responseMyProfile.avatar.originUrl}
                      alt=""
                      width={24}
                      height={24}
                      className="rounded-full cursor-pointer object-cover"
                      unoptimized
                    />
                  ) : (
                    <Image src={defaultAvatar} alt="" width={24} height={24} className="rounded-full cursor-pointer" />
                  )}
                </div>
              </Dropdown>
            ) : (
              <div
                onClick={() => nextRouter.push('/login')}
                className="absolute text-sm right-10 top-1.5 bottom-0 cursor-pointer bg-white text-black h-6 text-center rounded-[20px] w-24 flex items-center justify-center"
              >
                {t('text_login')}
              </div>
            )}
          </header>
        )}
        {children}
      </div>
    </div>
  );
};

export default AppLayoutNoloading;
