'use client';

import type { FC } from 'react';

import type { FinalCompilationVideoVideoToBuildChannelsProps } from '@/types/components';

import { clsx } from 'clsx';
import { memo, useEffect, useMemo } from 'react';

import { Button, Spin } from 'antd';

import { createVideoSelector, genMediaScriptFinalVideo } from '@/api/create-video';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { Link } from '@/i18n/routing';

import cssModuleClasses from './FinalCompilationVideo.module.scss';

const FinalCompilationVideo: FC<FinalCompilationVideoVideoToBuildChannelsProps> = ({ onBackStep }) => {
  //   const [messageApi, contextMessage] = message.useMessage();

  const dispatch = useAppDispatch();

  const { resGenScenes, resGetDetailMedia, pendingGenMediaScriptFinalVideo, resGenMediaScriptFinalVideo } =
    useAppSelector(createVideoSelector);

  const handleGenMediaScriptFinalVideo = async (): Promise<void> => {
    let scriptId = null;

    if (resGetDetailMedia && !resGetDetailMedia.videoUrl) {
      if (resGetDetailMedia.scenes && resGetDetailMedia.scenes.length > 0) {
        scriptId = resGetDetailMedia.scenes.find(({ scriptId }) => typeof scriptId === 'number')?.scriptId;
      }
    } else if (resGenScenes && resGenScenes.data && resGenScenes.data.length > 0) {
      scriptId = resGenScenes.data.find(({ scriptId }) => typeof scriptId === 'number')?.scriptId;
    }

    if (scriptId) {
      await dispatch(
        genMediaScriptFinalVideo({
          scriptId,
        }),
      ).unwrap();
    }
  };

  const finalCompilationVideo = useMemo(() => {
    if (resGetDetailMedia && resGetDetailMedia.videoUrl) {
      return resGetDetailMedia;
    } else if (resGenMediaScriptFinalVideo && resGenMediaScriptFinalVideo.videoUrl) {
      return resGenMediaScriptFinalVideo;
    }

    return null;
  }, [resGetDetailMedia, resGenMediaScriptFinalVideo]);

  useEffect(() => {
    if (resGetDetailMedia || resGenScenes) {
      handleGenMediaScriptFinalVideo();
    } else {
      onBackStep();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resGenScenes, resGetDetailMedia]);

  return (
    <>
      {/* {contextMessage} */}

      {pendingGenMediaScriptFinalVideo ? (
        <div className="w-full h-full flex justify-center items-center">
          <Spin spinning />
        </div>
      ) : (
        finalCompilationVideo &&
        finalCompilationVideo.videoUrl && (
          <div
            className={clsx(
              'w-full h-full flex flex-col gap-y-4 md:gapy-6 2xl:gap-y-10  overflow-hidden p-3 lg:p-4 rounded md:rounded-md lg:rounded-lg xl:rounded-xl',
              cssModuleClasses['fcv__wrap'],
            )}
          >
            <div
              className={clsx(
                'flex-auto flex flex-col gap-y-3 md:gap-y-4 lg:flex-row lg:gap-x-6',
                cssModuleClasses['fcv__container'],
              )}
            >
              <div
                className={clsx(
                  'w-full flex flex-col gap-y-3 lg:flex-auto  p-3 rounded md:rounded-md lg:rounded-lg xl:rounded-xl',
                )}
              >
                <div className="flex flex-col gap-y-1.5">
                  <div className="text-base lg:text-lg 2xl:text-xl">
                    <span>Phụ đề</span>
                  </div>
                  <div className="text-[#000]">
                    <span>{finalCompilationVideo.title?.trim()}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-y-1.5">
                  <div className="text-base lg:text-lg 2xl:text-xl">
                    <span>Mô tả:</span>
                  </div>

                  <div className="text-[#000]">
                    <span>{finalCompilationVideo.description?.trim()}</span>
                  </div>
                </div>

                {finalCompilationVideo.content && (
                  <div className="flex flex-col gap-y-1.5">
                    <div className="text-base lg:text-lg 2xl:text-xl">
                      <span>Nội dung</span>
                    </div>

                    <div
                      className="text-[#000]"
                      dangerouslySetInnerHTML={{ __html: finalCompilationVideo.content?.replace(/\n/g, '<br/>') }}
                    ></div>
                  </div>
                )}
              </div>

              <div
                className={clsx(
                  'w-full h-fit overflow-hidden p-3 rounded md:rounded-md lg:rounded-lg lg:w-1/3 xl:rounded-xl',
                  cssModuleClasses['fcv-video__wrap'],
                )}
              >
                <video controls className={clsx('w-full h-full rounded lg:rounded-md', cssModuleClasses['fcv-video'])}>
                  <source src={finalCompilationVideo.videoUrl} type="video/mp4" />
                  Your browser does not support HTML video.
                </video>
              </div>
            </div>

            <div className={clsx('flex justify-center items-center')}>
              <Link href={PRIVATE_ROUTERS.LABS.VIDEO_FROM_SCRIPT.INDEX}>
                <Button type="primary">Trở về danh sách</Button>
              </Link>
            </div>
          </div>
        )
      )}
    </>
  );
};

export default memo(FinalCompilationVideo);
