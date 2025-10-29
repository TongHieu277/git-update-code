import clsx from 'clsx';
import { FC } from 'react';

import { promptSelector } from '@/api/prompt';
import { NEXT_PUBLIC_URL_IMAGE } from '@/config/constants';
import { useAppSelector } from '@/hooks';
import { HeaderPromptProps } from '@/types/components';
import { convertToInternationalCurrencySystem } from '@/utils';
import { faArrowAltCircleLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Image from 'next/image';
import cssModuleClasses from './HeaderPrompt.module.scss';

const HeaderPrompt: FC<HeaderPromptProps> = ({ handleClickDrawer }) => {
  const { resDetailPrompt } = useAppSelector(promptSelector);

  const handleShowDrawer = () => {
    handleClickDrawer(true);
  };

  return (
    <div className={clsx('bg-gray-100', cssModuleClasses['section-header'])}>
      {resDetailPrompt && resDetailPrompt.data && (
        <div className="relative h-full py-2 lg:py-0">
          <div className="flex h-full items-center">
            <div className="flex-1 ">
              <div className="w-full flex items-center gap-4 px-12 lg:px-5">
                <Image
                  alt="wfIcon"
                  width={24}
                  height={24}
                  src={`${NEXT_PUBLIC_URL_IMAGE}${resDetailPrompt.data.icon}`}
                  className="w-10 h-10 object-cover rounded-lg"
                  unoptimized
                />

                <div>
                  <p className="font-medium text-xs lg:text-base line-clamp-1" title={resDetailPrompt.data.titleVi}>
                    {resDetailPrompt.data.titleVi}
                  </p>
                  <p className="hidden lg:block">@admin</p>
                </div>
              </div>
            </div>

            <div className={clsx(cssModuleClasses['header-like'], 'hidden lg:grid grid-cols-2')}>
              <div>Like: {convertToInternationalCurrencySystem(Number(resDetailPrompt.data.like) || 0)}</div>
              <div>Chia sẻ: {0}</div>
              <div>
                Người dùng: {convertToInternationalCurrencySystem(Number(resDetailPrompt.data.numberUser) || 0)}
              </div>
              <div>Trò chuyện: {convertToInternationalCurrencySystem(Number(resDetailPrompt.data.numberUse) || 0)}</div>
            </div>
          </div>
          <div className="w-fit top-1/2 -translate-y-1/2 right-2 lg:right-5 absolute block lg:hidden">
            <FontAwesomeIcon
              icon={faArrowAltCircleLeft}
              className="text-lg cursor-pointer"
              onClick={handleShowDrawer}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default HeaderPrompt;
