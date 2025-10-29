'use client';

import { useEffect, useState, type FC } from 'react';

import { clsx } from 'clsx';
import Image from 'next/image';

import { authSelector } from '@/api/auth';
import { discoverSelector, getHomeData } from '@/api/discover';
import { getSuggestionPrompt } from '@/api/prompt';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { Image as IItemImage } from '@/types/api/discover';
import { Spin } from 'antd';
import { useBoolean } from 'usehooks-ts';
import { SuggestionPrompt } from '../ChatWithAssistant/components/ChatWithAssistant/SuggestionPrompt';
import { ModalShowImageView } from '../Discover/DiscoverImage/ModalShowImage';
import cssModuleClasses from './CreateImageNew.module.scss';
import { PromptType } from '@/config/enum';
import { useTranslations } from 'next-intl';

const CreateImageNew: FC = () => {
  const dispatch = useAppDispatch();
  const { responseGetHomeData, pendingGet } = useAppSelector(discoverSelector);
  const { responseMyProfile } = useAppSelector(authSelector);

  const isModalImage = useBoolean(false);
  const [itemImage, setItemImage] = useState<IItemImage>();
  const t = useTranslations('CreateImageNew');

  const handleShowImage = (data: IItemImage) => {
    isModalImage.setTrue();
    setItemImage(data);
  };

  const handleCloseModal = () => {
    setItemImage(undefined);
    isModalImage.setFalse();
  };

  useEffect(() => {
    const packageId = responseMyProfile?.packageId;
    dispatch(getHomeData({ packageId }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseMyProfile]);

  useEffectOnce(() => {
    dispatch(getSuggestionPrompt({ type: PromptType.IMAGE }));
  });

  return (
    <>
      <div className={clsx('w-full h-full overflow-auto', cssModuleClasses['chat-with-assistant__wrap'])}>
        <div className={clsx(`h-full flex-col`, cssModuleClasses['chat-with-assistant__container'])}>
          <div className={clsx('p-3 lg:p-4', cssModuleClasses['chat-with-assistant__chat-body'])}>
            <div className={clsx('h-full', cssModuleClasses['chat-body__wrap'])}>
              <div
                className={clsx(
                  'flex flex-col justify-between h-full w-full',
                  cssModuleClasses['chat-body__container'],
                )}
              >
                <div
                  className={clsx(
                    'text-center mb-3 mx-auto w-full flex flex-col gap-4',
                    cssModuleClasses['chat-body__title-may-i-help-you'],
                    // cssModuleClasses['chat-body__title-may-i-help-you--hidden'],
                  )}
                >
                  <div className={cssModuleClasses['title-welcome']}>
                    <span>{t('text_title_1')}</span>
                  </div>

                  <div className="flex justify-center gap-2.5 items-center">
                    <div className="bg-[#FFFEDA] rounded-[5px] text-[#047CC0] px-2">{t('text_title_2')}</div>
                    <div className="bg-[#F4F4F6] rounded-[5px] px-2">
                      <span className="text-[#1A1A1A] font-bold">41.80 M</span>
                      <span className="text-[#1A1A1A] ml-1">{t('text_title_3')}</span>
                    </div>
                  </div>

                  <div className="text-[#1A1A1A] font-semibold text-base">{t('text_title_4')}</div>

                  <SuggestionPrompt />
                </div>

                <div className={clsx('flex-1 mt-4  w-full', cssModuleClasses['chat-body__history-conversation'])}>
                  <div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="text-[#1A1A1A] text-2xl font-bold">{t('text_image_library')}</div>
                        <div className="border border-solid border-[#E5E7EB] rounded-full px-2 py-0.5 text-[#838383]">
                          {responseGetHomeData?.images.length}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3">
                      {pendingGet ? (
                        <div className="text-center">
                          <Spin />
                        </div>
                      ) : (
                        <div className={clsx(cssModuleClasses['item-images'], '')}>
                          {responseGetHomeData &&
                            responseGetHomeData.images.map((item) => {
                              const [width, height] = item.ratio.split('x').map(Number);
                              return (
                                <div key={item.id} onClick={() => handleShowImage(item)}>
                                  <Image
                                    src={item.imageUrl}
                                    alt=""
                                    width={200}
                                    height={200}
                                    style={{ aspectRatio: `${width}/${height}` }}
                                  />
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ModalShowImageView open={isModalImage.value} onCancel={handleCloseModal} imageItem={itemImage} />
    </>
  );
};

export default CreateImageNew;
