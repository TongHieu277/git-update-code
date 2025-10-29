import { FC } from 'react';

import { PRIVATE_ROUTERS } from '@/config/routers';

import Image from 'next/image';

import cssModuleClasses from './Home.module.scss';

import { authLogout, authSelector } from '@/api/auth';
import iconAssisant from '@/assets/icons/2 User.svg';
import iconChat from '@/assets/icons/Chat.svg';
import iconHeart from '@/assets/icons/Heart.svg';
import iconImage from '@/assets/icons/Image.svg';
import iconMenu from '@/assets/icons/menu.svg';
import iconVideoAI from '@/assets/icons/Video.svg';
import defaultAvatar from '@/assets/images/ic_img_avatar.svg';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { Dropdown } from 'antd';
import clsx from 'clsx';

import { KEY_TOGGLE_SIDEBAR } from '@/config/constants';
import { useBooleanToggle } from '@/context/BooleanContext';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';

const { CHAT_WITH_ASSISTANT, WORK_SPACE, LABS } = PRIVATE_ROUTERS;

const TABS_ITEM = [
  {
    title: 'text_chat_ai',
    icon: iconChat,
    url: `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}`,
  },
  { title: 'text_assistant_ai', icon: iconAssisant, url: `${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_COMMUNITY}` },
  { title: 'text_create_video_ai', icon: iconVideoAI, url: LABS.VIDEO_FROM_SCRIPT.INDEX },
  { title: 'text_create_image_ai', icon: iconImage, url: `/create-image-new` },
  { title: 'text_support', icon: iconHeart, url: '#' },
];

const Home: FC = () => {
  const { booleanValue, setBooleanValue } = useBooleanToggle();
  const dispatch = useAppDispatch();
  const { responseMyProfile } = useAppSelector(authSelector);

  const nextRouter = useRouter();

  const t = useTranslations('Home');

  const handleNextPage = (url: string) => {
    nextRouter.push(url);
  };

  const handleToggleSidebar = () => {
    setBooleanValue(!booleanValue);

    // Cập nhật cookie (client-side)
    document.cookie = `${KEY_TOGGLE_SIDEBAR}=${!booleanValue}; path=/; max-age=604800`; // Lưu 7 ngày
  };

  const handleLogout = () => {
    dispatch(authLogout());
  };

  return (
    <div className={cssModuleClasses['home-view']}>
      <video
        src="https://reavol-dev.s3.ap-southeast-1.amazonaws.com/unKnown/Professional_Mode_The_majestic_whale_soars_through+(4).mp4"
        autoPlay
        loop
        muted
        className="w-full h-full object-cover"
      />

      <div className={clsx(cssModuleClasses['home-header'], booleanValue ? 'justify-end' : 'justify-between')}>
        {!booleanValue && <Image src={iconMenu} alt="" onClick={handleToggleSidebar} className="cursor-pointer" />}

        <div className="flex gap-2.5 items-center">
          {responseMyProfile ? (
            <Dropdown
              menu={{
                items: [
                  {
                    key: 1,
                    label: t('text_profile'),
                    onClick: () => {
                      nextRouter.push(PRIVATE_ROUTERS.ACCOUNT.PERSONAL_INFORMATION);
                    },
                  },
                  { key: 2, label: t('text_logout'), onClick: handleLogout },
                ],
              }}
            >
              <Image src={defaultAvatar} alt="" width={24} height={24} className="cursor-pointer" />
            </Dropdown>
          ) : (
            <div className="flex items-center gap-2">
              <div
                onClick={() => nextRouter.push('/register')}
                className="cursor-pointer bg-[#2F3F4C] rounded-[20px] h-7 flex items-center justify-center text-white w-[120px]"
              >
                {t('text_register')}
              </div>
              <div
                onClick={() => nextRouter.push('/login')}
                className="cursor-pointer border border-solid border-[#D9D9D9] h-7 text-center rounded-[20px] w-[120px] bg-black text-white flex items-center justify-center"
              >
                {t('text_login')}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={cssModuleClasses['home-footer']}>
        {/* <div>
          <span className="text-[59px] text-white font-semibold">Welcome to</span>&nbsp;&nbsp;
          <span className="text-[59px] text-[#7ED957] font-semibold">CAKEAI</span>
        </div> */}

        <div className={cssModuleClasses['home-footer__tab']}>
          <div className="flex items-center lg:gap-12 justify-between w-full">
            {TABS_ITEM.map((item, index) => (
              <div
                key={index}
                className={clsx('flex flex-col items-center cursor-pointer', cssModuleClasses['item-tab'])}
                onClick={() => handleNextPage(item.url)}
              >
                <Image src={item.icon} alt="" className="w-5 h-4 lg:w-[30px] lg:h-[30px]" />
                <span className="text-[#B9BBC1] font-medium text-[10px] lg:text-base">{t(item.title)}</span>

                <div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
