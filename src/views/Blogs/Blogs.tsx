'use client';

import { discoverSelector, getBlogs } from '@/api/discover';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { Spin } from 'antd';
import clsx from 'clsx';
import Image from 'next/image';
import { useRouter } from 'nextjs-toploader/app';
import { FC } from 'react';

import cssModuleClasses from './Blogs.module.scss';

import imgBlogDefault from '@/assets/images/image_blog_default.jpg';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

const Blogs: FC = () => {
  const dispatch = useAppDispatch();
  const { resGetBlog, pendingGetBlog } = useAppSelector(discoverSelector);

  const nextRouter = useRouter();
  const t = useTranslations("Blog");

  const handleDetailBlog = (slug?: string) => {
    nextRouter.push(`${PRIVATE_ROUTERS.BLOG.INDEX}/${slug}`);
  };

  useEffectOnce(() => {
    dispatch(getBlogs({ page: 0 }));
  });

  return (
    <>
      <div className="block md:hidden fixed top-0 w-full h-10 bg-[#029697]"></div>

      <div className="h-full mt-10 lg:mt-0 overflow-y-auto p-3 lg:px-6 lg:py-5">
        {pendingGetBlog ? (
          <div className="h-full flex justify-center items-center">
            <Spin />
          </div>
      ) : (
        resGetBlog &&
        resGetBlog.items &&
        resGetBlog.items.length > 0 && (
          <div className="px-2 py-2 lg:px-2">
            <div className="font-semibold text-2xl lg:text-3xl mb-4">{t('text_news')}</div>

            <div className="flex flex-col gap-6">
              <Link
                href={`${PRIVATE_ROUTERS.BLOG.INDEX}/${resGetBlog?.items?.[0]?.slug ?? ''}`}
                className="flex items-center gap-3 lg:gap-5 text-black flex-col lg:flex-row"
              >
                <div className="w-full lg:w-1/2">
                  <Image
                    src={resGetBlog.items[0].thumbUrl}
                    alt=""
                    width={200}
                    height={260}
                    className="w-full object-cover rounded-xl cursor-pointer"
                    unoptimized
                  />
                </div>
                <div className="flex-1 flex gap-2 flex-col">
                  <div className="line-clamp-2 font-bold text-base lg:text-xl">{resGetBlog.items[0].title}</div>
                  <div className="line-clamp-4 font-medium text-sm lg:text-base">{resGetBlog.items[0].subDescription}</div>
                </div>
              </Link>

              <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                {resGetBlog.items.map(
                  ({ id, slug, thumbUrl, title, subDescription }, index) =>
                    index > 0 &&
                    index < 4 && (
                      <div
                        key={id}
                        className={clsx(
                          cssModuleClasses['item-blog'],
                          'cursor-pointer rounded-lg border border-solid border-[#52649a21]',
                        )}
                        onClick={() => handleDetailBlog(slug)}
                      >
                        <div className={cssModuleClasses['item-blog-image']}>
                          {thumbUrl ? (
                            <Image
                              src={thumbUrl}
                              alt=""
                              width={100}
                              height={200}
                              className="rounded-t-lg w-full object-cover"
                              unoptimized
                            />
                          ) : (
                            <Image
                              src={imgBlogDefault}
                              alt=""
                              width={100}
                              height={200}
                              className="rounded-t-lg w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="px-3 py-4 flex flex-col gap-2">
                          <p className="line-clamp-1 font-semibold text-sm lg:text-base" title={title}>
                            {title}
                          </p>
                          <p className="line-clamp-3 opacity-80 text-sm lg:text-base" title={subDescription}>
                            {subDescription}
                          </p>
                        </div>
                      </div>
                    ),
                )}
              </div>

              <div className="flex gap-5 flex-col lg:flex-row">
                <div className="w-full lg:w-1/2">
                  <div className="font-semibold text-lg lg:text-xl mb-4">{t('text_latest')}</div>

                  <div className="flex flex-col gap-3">
                    {resGetBlog.items.map(
                      (item, index) =>
                        index > 3 &&
                        index < 6 && (
                          <Link
                            href={`${PRIVATE_ROUTERS.BLOG.INDEX}/${item.slug}`}
                            key={index}
                            className="flex gap-3 items-center text-black"
                          >
                            <Image
                              src={item.thumbUrl}
                              alt=""
                              width={200}
                              height={200}
                              className="object-cover w-[160px] h-[160px] lg:w-[200px] lg:h-[200px] rounded-xl cursor-pointer"
                              unoptimized
                            />
                            <div className="">
                              <div className="line-clamp-2 font-semibold lg:font-bold lg:text-lg mb-2">
                                {item.title}
                              </div>
                              <div className="line-clamp-4 lg:font-medium lg:text-base">{item.subDescription}</div>
                            </div>
                          </Link>
                        ),
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-lg lg:text-xl mb-4">{t('text_popular')}</div>

                  <div className="flex flex-col gap-4">
                    {resGetBlog.items.map(
                      (item, index) =>
                        index > 5 &&
                        index < 11 && (
                          <Link
                            href={`${PRIVATE_ROUTERS.BLOG.INDEX}/${item.slug}`}
                            key={index}
                            className="flex gap-3 items-center text-black"
                          >
                            <Image
                              src={item.thumbUrl}
                              alt=""
                              width={68}
                              height={68}
                              className="object-cover rounded-xl"
                              unoptimized
                            />
                            <div className="border-b border-0 border-solid border-gray-300 pb-3">
                              <div className="line-clamp-1 font-medium text-sm lg:text-base mb-2">{item.title}</div>
                              <div className="line-clamp-1 text-sm lg:text-base">{item.subDescription}</div>
                            </div>
                          </Link>
                        ),
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="font-semibold text-lg lg:text-xl mb-4">{t('text_related')}</div>

                <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                  {resGetBlog.items.map(
                    ({ id, slug, thumbUrl, title, subDescription }, index) =>
                      index > 10 &&
                      index < 15 && (
                        <Link
                          href={`${PRIVATE_ROUTERS.BLOG.INDEX}/${slug}`}
                          key={id}
                          className={clsx(
                            cssModuleClasses['item-blog'],
                            'cursor-pointer rounded-lg border border-solid border-[#52649a21] text-black',
                          )}
                        >
                          <div className={cssModuleClasses['item-blog-image']}>
                            {thumbUrl ? (
                              <Image
                                src={thumbUrl}
                                alt=""
                                width={100}
                                height={200}
                                className="rounded-t-lg w-full object-cover"
                                unoptimized
                              />
                            ) : (
                              <Image
                                src={imgBlogDefault}
                                alt=""
                                width={100}
                                height={200}
                                className="rounded-t-lg w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="px-3 py-4 flex flex-col gap-2">
                            <p className="line-clamp-1 font-semibold text-sm lg:text-base" title={title}>
                              {title}
                            </p>
                            <p className="line-clamp-3 opacity-80 text-sm lg:text-base" title={subDescription}>
                              {subDescription}
                            </p>
                          </div>
                        </Link>
                      ),
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      )}
      {/* <BlogView viewBlog={BlogViewPage.ViewPage} /> */}
    </div>
    </>
  );
};

export default Blogs;
