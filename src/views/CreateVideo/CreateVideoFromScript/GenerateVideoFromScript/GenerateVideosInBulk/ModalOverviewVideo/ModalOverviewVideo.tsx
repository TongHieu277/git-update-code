'use client';

import type { FC } from 'react';

import type { ModalOverviewVideoVideoToBuildChannelsProps } from '@/types/components';

import { clsx } from 'clsx';
import { memo } from 'react';

import { Modal, Tabs } from 'antd';

import { getImageUrlFromPathFile } from '@/views/CreaterImage/action';

import Image from 'next/image';
import cssModuleClasses from './ModalOverviewVideo.module.scss';

const ModalOverviewVideo: FC<ModalOverviewVideoVideoToBuildChannelsProps> = ({ dataVideoOverview, ...props }) => {
  return (
    <Modal
      {...props}
      destroyOnClose
      centered
      footer={null}
      title={null}
      closeIcon={null}
      classNames={{
        content: cssModuleClasses['mov__content'],
        body: clsx('flex flex-col gap-y-3 md:gap-y-4 lg:flex-row lg:gap-x-6', cssModuleClasses['mov__body']),
      }}
      className={clsx(cssModuleClasses['mov__wrap'])}
    >
      {dataVideoOverview && (
        <>
          <div
            className={clsx(
              'overflow-hidden rounded md:rounded-md lg:rounded-lg 2xl:rounded-xl',
              cssModuleClasses['mov-video__wrap'],
            )}
          >
            {dataVideoOverview &&
              dataVideoOverview.video &&
              getImageUrlFromPathFile(dataVideoOverview.video.pathFile) &&
              getImageUrlFromPathFile(dataVideoOverview.video.pathFile)!.length > 0 && (
                <video controls className="w-full h-full">
                  <source src={getImageUrlFromPathFile(dataVideoOverview.video.pathFile)![0].url} type="video/mp4" />
                  Your browser does not support HTML video.
                </video>
              )}
          </div>

          <div className={clsx(cssModuleClasses['mov-video__info'])}>
            <Tabs
              items={[
                {
                  key: '1',
                  label: <span className="font-semibold text-base lg:text-lg">Chi tiết</span>,
                  children: (
                    <div className="flex flex-col gap-y-3">
                      <div className="flex flex-col gap-y-1">
                        <div className="text-base ">
                          <span>Phụ đề</span>
                        </div>
                        <div className="">
                          <span>{dataVideoOverview?.title}</span>
                        </div>
                      </div>

                      {dataVideoOverview?.content && (
                        <div className="flex flex-col gap-y-1">
                          <div className="text-base ">
                            <span>Nội dung</span>
                          </div>
                          <div
                            className=""
                            dangerouslySetInnerHTML={{ __html: dataVideoOverview.videoPrompt?.replace(/\n/, '<br/>') }}
                          ></div>
                        </div>
                      )}

                      {dataVideoOverview &&
                        dataVideoOverview.image &&
                        getImageUrlFromPathFile(dataVideoOverview.image.pathFile) &&
                        getImageUrlFromPathFile(dataVideoOverview.image.pathFile)!.length > 0 && (
                          <div className="flex flex-col gap-y-1">
                            <div className="text-base ">
                              <span>Ảnh mẫu</span>
                            </div>

                            <div
                              className="max-w-36 rounded overflow-hidden lg:rounded-lg lg:max-w-56"
                              style={{
                                aspectRatio: dataVideoOverview.image.width / dataVideoOverview.image.height,
                              }}
                            >
                              <Image
                                src={getImageUrlFromPathFile(dataVideoOverview.image.pathFile)![0].url}
                                alt=""
                                width={dataVideoOverview.image.width || 512}
                                height={dataVideoOverview.image.height || 512}
                                className="object-contain w-full block hover:scale-110 transition-transform h-auto"
                              />
                            </div>
                          </div>
                        )}
                    </div>
                  ),
                },
              ]}
              className={cssModuleClasses['mov-video__tabs']}
            />
          </div>
        </>
      )}
    </Modal>
  );
};

export default memo(ModalOverviewVideo);
