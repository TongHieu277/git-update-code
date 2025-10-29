'use client';

import { PRIVATE_ROUTERS } from '@/config/routers';
import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { FC, Fragment, UIEvent, useRef } from 'react';

import { createVideoSelector, getMediaScripts } from '@/api/create-video';
import iconDocSlide from '@/assets/icons/icon_doc_slide.svg';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { getImageUrlFromPathFile } from '@/views/CreaterImage/action';
import { Spin } from 'antd';

import { PAGE_SIZE_TABLE } from '@/config/constants';
import { TypeApi } from '@/config/enum';
import { tripleDESEncryptText } from '@/utils';
import clsx from 'clsx';
import { useRouter } from 'nextjs-toploader/app';
import { useDebounceCallback } from 'usehooks-ts';
import cssModuleClasses from './ListVideoScript.module.scss';

const ListVideoScript: FC = () => {
  const dispatch = useAppDispatch();
  const { pendingGetMediaScript, resGetMediaScripts, isLoadingMore } = useAppSelector(createVideoSelector);

  const nextRouter = useRouter();

  const currentPage = useRef<number>(0);

  const handleNextDetailMedia = (scriptId: number) => {
    const encryptscriptId = window.encodeURIComponent(tripleDESEncryptText(Number(scriptId).toString()) as string);

    nextRouter.push(
      `${PRIVATE_ROUTERS.CREATE_VIDEO.INDEX}${PRIVATE_ROUTERS.CREATE_VIDEO.LIST_VIDEO_SCRIPT.CREATE_VIDEO}?q=${encryptscriptId}`,
    );
  };

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    if (e.currentTarget.scrollTop + e.currentTarget.offsetHeight >= e.currentTarget.scrollHeight - 100) {
      if (resGetMediaScripts && Number(resGetMediaScripts.total) > PAGE_SIZE_TABLE * (currentPage.current + 1)) {
        debounceScroll();
      }
    }
  };

  const debounceScroll = useDebounceCallback(() => {
    currentPage.current += 1;
    dispatch(getMediaScripts({ page: currentPage.current, typeApi: TypeApi.GET_MORE }));
  }, 300);

  useEffectOnce(() => {
    dispatch(getMediaScripts({ page: currentPage.current, typeApi: TypeApi.GET_NEW }));
  });

  return (
    <div className="p-3 h-full overflow-auto" onScroll={handleScroll}>
      <div className="mt-5 flex flex-col gap-5">
        <div className="text-2xl font-bold">Bạn muốn làm gì?</div>
        <Link
          href={`${PRIVATE_ROUTERS.CREATE_VIDEO.INDEX}${PRIVATE_ROUTERS.CREATE_VIDEO.LIST_VIDEO_SCRIPT.CREATE_VIDEO}`}
          className="cursor-pointer flex items-center gap-4 rounded-xl p-4 shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)] transition-all duration-200 ease-in-out lg:max-w-[360px] border border-solid border-blue-200 bg-blue-50 hover:border-blue-600 hover:bg-blue-100 group"
        >
          <div className="flex flex-col text-left flex-1">
            <div className="font-semibold text-gray-900">Tạo video từ kịch bản</div>
            <div className="text-sm leading-tight text-gray-600">
              Sử dụng AI để tạo video từ kịch bản, tự động ghép hình ảnh, giọng nói và hiệu ứng, giúp sản xuất nội dung
              nhanh chóng.
            </div>
          </div>
        </Link>

        <div className="flex flex-col gap-5 mt-5">
          <div>
            <div
              className={`shadow-[0_1px_3px_0_rgba(0,0,0,0.1),_0_1px_2px_-1px_rgba(0,0,0,0.1)] flex w-fit gap-2 border border-solid border-gray-300 text-gray-700 py-2 px-3.5 rounded-lg`}
            >
              <Image src={iconDocSlide} alt="" />
              <span className="text-sm font-bold">Tất cả</span>
            </div>
          </div>

          <div className={cssModuleClasses['list-media-script']}>
            {pendingGetMediaScript ? (
              <div className="text-center">
                <Spin />
              </div>
            ) : (
              <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4">
                {resGetMediaScripts &&
                  resGetMediaScripts.items &&
                  resGetMediaScripts.items.length > 0 &&
                  resGetMediaScripts.items.map((item) => (
                    <div
                      onClick={() => handleNextDetailMedia(item.id)}
                      key={item.id}
                      className={clsx(
                        cssModuleClasses['item-media-script'],
                        item.character ? '' : 'border border-solid border-[#e8e7e7] rounded-md',
                      )}
                    >
                      {item.character ? (
                        item.character.pathFile &&
                        getImageUrlFromPathFile(item.character.pathFile)?.map(({ url }, index) => (
                          <Fragment key={url + index}>
                            <Image
                              src={url}
                              alt=""
                              width={200}
                              height={200}
                              className="w-full rounded-md object-cover"
                            />
                            <div className={cssModuleClasses['item-content']}>
                              <div title={item.title} className="line-clamp-1">
                                {item.title}
                              </div>
                              <div title={item.description} className="line-clamp-2">
                                {item.description}
                              </div>
                            </div>
                          </Fragment>
                        ))
                      ) : (
                        <div className={cssModuleClasses['item-content']}>
                          <div title={item.title} className="line-clamp-1">
                            {item.title}
                          </div>
                          <div title={item.description} className="line-clamp-2">
                            {item.description}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {isLoadingMore && (
            <div className="text-center">
              <Spin spinning />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListVideoScript;
