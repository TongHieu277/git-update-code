import { Button, Modal, Tabs } from 'antd';
import { FC, MouseEvent, useEffect } from 'react';

import { recreateImage } from '@/api/discover';
import { GenFileType } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useResize } from '@/hooks';
import { ModalShowImageProps } from '@/types/components';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'nextjs-toploader/app';
import cssModuleClasses from './ModalShowImage.module.scss';

const ModalShowImage: FC<ModalShowImageProps> = ({ imageItem, ...props }) => {
  const dispatch = useAppDispatch();
  const t = useTranslations('Discover');

  const { screenWidth } = useResize();
  const nextRouter = useRouter();

  const handleBtnRecreate = () => {
    if (imageItem && props.open && props.onCancel) {
      dispatch(recreateImage(imageItem));
      props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
      if (imageItem.type === GenFileType.LEONARDO) {
        nextRouter.push(`${PRIVATE_ROUTERS.CREATE_IMAGE.CREATE_IMAGE_WITH_LEONARDO.INDEX}`);
      } else if (imageItem.type === GenFileType.DALL_E) {
        nextRouter.push(`${PRIVATE_ROUTERS.CREATE_IMAGE.CREATE_IMAGE_WITH_DALL_E.INDEX}`);
      } else if (imageItem.type === GenFileType.MIDJOURNEY) {
        nextRouter.push(`${PRIVATE_ROUTERS.CREATE_IMAGE.CREATE_IMAGE_WITH_MID_JOURNEY.INDEX}`);
      }
    }
  };

  useEffect(() => {
    if (!props.open && props.onCancel) {
      props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
    }
  }, [props.open]);

  return (
    <Modal
      {...props}
      className={cssModuleClasses['modal-video']}
      width={screenWidth >= 1024 ? '60%' : '100%'}
      footer={null}
    >
      {imageItem && (
        <div className="flex lg:flex-row flex-col">
          <div className="lg:w-1/2 w-full rounded-s-lg text-center lg:h-[500px] h-[300px]">
            <Image
              src={imageItem?.imageUrl}
              alt=""
              width={500}
              height={500}
              className="w-3/4 object-cover"
              unoptimized
            />
          </div>
          <div
            className={clsx(
              'flex gap-2 flex-col px-5 py-3 border-l border-0 border-gray-200 border-solid flex-1 rounded-e-lg overflow-hidden h-[500px]',
              cssModuleClasses['detail-info'],
            )}
          >
            <Tabs
              className="flex-1 overflow-hidden"
              items={[
                {
                  key: '1',
                  label: t('text_details'),
                  children: (
                    <div className="bg-[#ffffff14] rounded-lg overflow-y-scroll h-full">
                      <div className="  p-4">
                        <div className="text-lg font-medium">{imageItem.name}</div>
                        <div className="mt-2 mb-4 pb-4 border-b border-0 border-solid border-[#ffffff1f]">
                          {imageItem.prompt}
                        </div>
                        <div className="mt-3">
                          <div className="mb-2 font-medium text-lg">{t('text_details')}</div>
                          <div>
                            <div className="my-2 text-base">{t('text_prompt')}</div>
                            <div>{imageItem.prompt}</div>

                            <div className="flex justify-between items-center my-2">
                              <div className="text-base">{t('text_model_version')}</div>
                              <div className="uppercase">{imageItem.model}</div>
                            </div>

                            <div className="flex justify-between items-center my-2">
                              <div className=" text-base">Tỉ lệ khung hình</div>
                              <div>{imageItem.ratio}</div>
                            </div>

                            <div className="flex justify-between items-center my-2">
                              <div className="text-base">Style</div>
                              <div>{imageItem.style}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ),
                },
              ]}
            />
            <div className="text-end">
              <Button type="primary" onClick={handleBtnRecreate}>
                Tạo lại
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default ModalShowImage;
