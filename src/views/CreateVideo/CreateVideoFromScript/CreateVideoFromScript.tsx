'use client';

import type { FC } from 'react';

import { clsx } from 'clsx';
// import dayjs from 'dayjs';
// import localeData from 'dayjs/plugin/localeData';
// import relativeTime from 'dayjs/plugin/relativeTime';

import { useEffect, useRef } from 'react';

import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Spin } from 'antd';
import Image from 'next/image';

import { createVideoSelector, getMediaScripts } from '@/api/create-video';
import { TypeApi } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { Link } from '@/i18n/routing';
import { tripleDESEncryptText } from '@/utils';

import { ButtonCustom } from '@/components/CustomButton';
import cssModuleClasses from './CreateVideoFromScript.module.scss';

// dayjs.extend(relativeTime);
// dayjs.extend(localeData);
// dayjs.locale('vi_VN');

const { VIDEO_FROM_SCRIPT } = PRIVATE_ROUTERS.LABS;

const CreateVideoFromScript: FC = () => {
  const dispatch = useAppDispatch();

  const { isLoadingMore, pendingGetMediaScript, resGetMediaScripts } = useAppSelector(createVideoSelector);

  const currentPage = useRef<number>(0);

  const handleGetMediaScripts = (typeApi: TypeApi): void => {
    dispatch(getMediaScripts({ page: currentPage.current, typeApi }));
  };

  const handleLoadMoreMediaScripts = (): void => {
    currentPage.current += 1;
    handleGetMediaScripts(TypeApi.GET_MORE);
  };

  useEffect(() => {
    handleGetMediaScripts(TypeApi.GET_NEW);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={clsx('w-full h-full overflow-hidden p-3 lg:px-4 lg:py-6', cssModuleClasses['vtbc__wrap'])}>
      <div
        className={clsx(
          'w-full h-full overflow-x-hidden overflow-y-auto flex flex-col gap-y-4 lg:gap-y-6',
          cssModuleClasses['vtbc__container'],
        )}
      >
        <div className={clsx('flex justify-between', cssModuleClasses['vtbc__header'])}>
          <div
            className={clsx(
              'text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl font-medium',
              cssModuleClasses['vtbc__title'],
            )}
          >
            <span>Video xây kênh</span>
          </div>

          <Link className="block h-fit" href={VIDEO_FROM_SCRIPT.INDEX + VIDEO_FROM_SCRIPT.GENERATE}>
            <ButtonCustom icon={<FontAwesomeIcon icon={faPlus} />}>Tạo video</ButtonCustom>
            {/* <Button
              type="primary"
              icon={<FontAwesomeIcon icon={faPlus} />}
              className={cssModuleClasses['vtbc__btn-generate']}
            >
              Tạo video
            </Button> */}
          </Link>
        </div>

        <div className={clsx('flex-auto', cssModuleClasses['vtbc__body'])}>
          {pendingGetMediaScript ? (
            <div className="w-full h-full flex justify-center items-center">
              <Spin spinning />
            </div>
          ) : (
            resGetMediaScripts &&
            resGetMediaScripts.items &&
            resGetMediaScripts.items.length > 0 && (
              <>
                <div
                  className={clsx(
                    'grid grid-cols-1 gap-y-3 md:grid-cols-2 md:gap-3 xl:grid-cols-3 xl:gap-4 2xl:grid-cols-4 2xl:gap-6',
                    cssModuleClasses['vtbc__list-video'],
                  )}
                >
                  {resGetMediaScripts.items.map(({ id, title, description, thumbUrl }) => (
                    <div
                      className={clsx(
                        'rounded-md md:rounded-lg lg:rounded-xl 2xl:rounded-2xl',
                        cssModuleClasses['vtbc__item-video'],
                      )}
                      key={id}
                    >
                      <Link
                        href={
                          VIDEO_FROM_SCRIPT.INDEX +
                          VIDEO_FROM_SCRIPT.VIDEO_DETAIL +
                          '/' +
                          window.encodeURIComponent(tripleDESEncryptText(id.toString())!)
                        }
                        title={title}
                        className={clsx(
                          'w-full h-full flex flex-col gap-y-3 rounded-md md:rounded-lg lg:rounded-xl 2xl:rounded-2xl',
                          cssModuleClasses['vtbc-item-video__link'],
                        )}
                      >
                        <div
                          className={clsx('flex justify-center items-center', cssModuleClasses['vtbc-item-video__img'])}
                        >
                          {thumbUrl ? (
                            <Image
                              src={thumbUrl}
                              alt=""
                              className="w-full object-cover h-auto object-center rounded-t-md md:rounded-t-lg lg:rounded-t-xl 2xl:rounded-t-2xl"
                              width={512}
                              height={512}
                              unoptimized
                            />
                          ) : (
                            <>
                              <Image
                                src="/logo.svg"
                                alt=""
                                width={180}
                                height={50}
                                className="hidden lg:block object-contain"
                              />
                            </>
                          )}
                        </div>

                        <div
                          className={clsx(
                            'flex flex-col justify-start gap-y-2 p-3 lg:p-4',
                            cssModuleClasses['vtbc-item-video__body'],
                          )}
                        >
                          <div
                            className={clsx(
                              'text-base text-white line-clamp-1',
                              cssModuleClasses['vtbc-item-video__title'],
                            )}
                          >
                            <span>{title}</span>
                          </div>
                          <div className={clsx('line-clamp-2', cssModuleClasses['vtbc-item-video__des'])}>
                            <span>{description}</span>
                          </div>

                          {/* <div
                            className={clsx('flex justify-end text-xs', cssModuleClasses['vtbc-item-video__date-ago'])}
                          >
                            <span>{dayjs(createdAt).fromNow()}</span>
                          </div> */}
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>

                {resGetMediaScripts.items.length < Number(resGetMediaScripts.total || 0) ? (
                  <>
                    {isLoadingMore ? (
                      <div className="w-full flex justify-center items-center my-3">
                        <Spin spinning />
                      </div>
                    ) : (
                      <div className={clsx('flex justify-center my-3', cssModuleClasses[''])}>
                        <div
                          className={clsx(
                            'underline underline-offset-1 text-primary cursor-pointer',
                            // cssModuleClasses[''],
                          )}
                          onClick={handleLoadMoreMediaScripts}
                        >
                          <span>Xem thêm</span>
                        </div>
                      </div>
                    )}
                  </>
                ) : null}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateVideoFromScript;
