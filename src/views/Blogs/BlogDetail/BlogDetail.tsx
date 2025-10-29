'use client';

import { discoverSelector, getDetailBlog, getRelationBlog } from '@/api/discover';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { Card, Spin } from 'antd';

import { useParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';
import { FC } from 'react';

import imageBlog from '@/assets/images/image_blog_default.jpg';
import Image from 'next/image';

import { PRIVATE_ROUTERS } from '@/config/routers';
import { Link } from '@/i18n/routing';
import clsx from 'clsx';
import cssModuleClasses from './BlogDetail.module.scss';
import { useTranslations } from 'next-intl';

const BlogDetail: FC = () => {
  const t = useTranslations('Blog');
  const dispatch = useAppDispatch();
  const { pendingGetDetailBlog, resGetDetailBlog, resGetRelationBlog } = useAppSelector(discoverSelector);

  const nextParams = useParams();
  const nextRouter = useRouter();

  useEffectOnce(() => {
    const blogSlug = nextParams['blog-slug'];

    if (blogSlug) {
      dispatch(getDetailBlog({ slug: String(blogSlug) }));
      dispatch(getRelationBlog({ slug: String(blogSlug) }));
    } else {
      nextRouter.back();
    }
  });

  return (
    <>
      <div className="block md:hidden fixed top-0 w-full h-10 bg-[#029697]"></div>

      <div className={`mt-10 lg:mt-0 h-full flex-1 overflow-hidden ${cssModuleClasses['main-detail-blog']}`}>
        <div className="py-2 lg:p-6 overflow-y-auto h-full flex flex-col lg:flex-row gap-6">
          {pendingGetDetailBlog ? (
            <div className="flex h-full justify-center items-center flex-1">
              <Spin />
          </div>
        ) : (
          resGetDetailBlog && (
            <div className={`px-2 py-2 lg:px-2 ${cssModuleClasses['info-blog']}`}>
              <div className={cssModuleClasses['blog-image']}>
                {resGetDetailBlog.thumbUrl ? (
                  <Image width={100} height={100} src={resGetDetailBlog.thumbUrl} alt="" unoptimized />
                ) : (
                  <Image src={imageBlog} alt="" />
                )}
              </div>

              <div className="mb-4 font-semibold text-lg lg:text-2xl">{resGetDetailBlog.title}</div>

              <div
                className={clsx(cssModuleClasses['blog-description'], 'px-2')}
                dangerouslySetInnerHTML={{ __html: resGetDetailBlog.description }}
              />
            </div>
          )
        )}

        <div className={clsx(cssModuleClasses['relation-blog'], 'px-2')}>
          {resGetRelationBlog && resGetRelationBlog.data && resGetRelationBlog.data.length > 0 && (
            <>
              <div className="uppercase font-semibold text-primary text-lg">{t('text_related_news')}</div>

              <div className="mt-5">
                <div className={clsx('flex flex-col gap-2', cssModuleClasses['card-blog'])}>
                  {resGetRelationBlog.data.map(
                    (item, index) =>
                      index < 6 && (
                        <Card key={item.id}>
                          <Link
                            href={`${PRIVATE_ROUTERS.BLOG.INDEX}/${item.slug}`}
                            className="flex gap-6 text-black hover:text-[#12a00d] items-center"
                          >
                            <div className="rounded overflow-hidden w-2/6 aspect-square">
                              <Image
                                src={item.thumbUrl}
                                width={320}
                                height={240}
                                className="object-cover w-full h-full object-center"
                                alt=""
                                unoptimized
                              />
                            </div>

                            <div className="text-justify flex-1">
                              <span className="line-clamp-4">{item.title}</span>
                            </div>
                          </Link>
                        </Card>
                      ),
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

export default BlogDetail;
