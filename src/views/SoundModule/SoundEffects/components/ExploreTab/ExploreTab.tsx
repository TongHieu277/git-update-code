'use client';

import type { FC } from 'react';

import Image from 'next/image';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';

import { faCopy, faRotate, faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input } from 'antd';

import { PRIVATE_ROUTERS } from '@/config/routers';
import { Link } from '@/i18n/routing';

import imagePicture from '@/assets/images/picture.png';

import cssModuleClasses from './ExploreTab.module.scss';

const { SOUND_EFFECTS } = PRIVATE_ROUTERS.SOUND_MODULE;

const FAKE_DATA_CATEGORY_SOUND_EFFECTS = Array.from({ length: 30 }, (_, i) => ({
  imageSrc: imagePicture,
  name: 'Animal' + (i + 1),
  href: `${SOUND_EFFECTS.INDEX}${SOUND_EFFECTS.EXPLORE.INDEX}/cakeai`,
}));

const FAKE_DATA_LIST_PROPMT = Array.from({ length: 30 }, (_, i) => i);

const ExploreTab: FC = () => {
  const t = useTranslations('SoundEffects');

  return (
    <div className={clsx('w-full h-full', cssModuleClasses['et__wrap'])}>
      <div className={clsx('w-full h-full', cssModuleClasses['et__container'])}>
        <div className={clsx('h-fit overflow-x-auto w-full flex', cssModuleClasses['et__categories'])}>
          <div
            className={clsx('sticky min-h-full w-0 z-10 pointer-events-none', cssModuleClasses['category-layer__left'])}
          >
            <div className="relative min-h-full"></div>
          </div>
          <div className={clsx('flex flex-nowrap w-fit gap-x-4', cssModuleClasses['categories'])}>
            {FAKE_DATA_CATEGORY_SOUND_EFFECTS.map(({ href, imageSrc, name }, index) => (
              <div key={index} className={clsx('relative inline-block', cssModuleClasses['item-category__wrap'])}>
                <Link href={href} className={clsx('w-full h-full', cssModuleClasses['item-category__link'])}>
                  <div className={clsx('w-full h-full overflow-hidden', cssModuleClasses['item-category__img'])}>
                    <Image src={imageSrc} alt="" className="object-cover w-full h-full" />
                  </div>
                  <div className={clsx(cssModuleClasses['item-category__layer'])}></div>
                  <div
                    className={clsx(
                      'absolute bottom-3 left-4 lg:left-5 font-bold inline-block text-sm lg:text-base text-white',
                      cssModuleClasses['item-category__name'],
                    )}
                  >
                    <span>{name}</span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
          <div
            className={clsx(
              'sticky min-h-full w-0 z-10 pointer-events-none',
              cssModuleClasses['category-layer__right'],
            )}
          >
            <div className="relative min-h-full"></div>
          </div>
        </div>

        <div className={clsx(cssModuleClasses['se__form-search'])}>
          <div className={clsx(cssModuleClasses['form-search__container'])}>
            <div className={clsx('font-bold text-sm lg:text-lg mb-3', cssModuleClasses['form-search__title'])}>
              <span>{t('text_search_for_sound_effects')}</span>
            </div>

            <div className={clsx(cssModuleClasses['fsform__wap'])}>
              <Form className={clsx(cssModuleClasses['fsform__form'])} autoComplete="off">
                <Form.Item name="search" className={clsx(cssModuleClasses['fsform__form-item'])}>
                  <Input
                    prefix={<FontAwesomeIcon icon={faSearch} />}
                    className={clsx(cssModuleClasses['fsform__input'])}
                  />
                </Form.Item>
              </Form>
            </div>
          </div>
        </div>

        <div className={clsx(cssModuleClasses['se-prompt__group'])}>
          <div className={clsx('font-bold text-sm lg:text-lg', cssModuleClasses['se-prompt__title'])}>
            <span>Weekly top picks</span>
          </div>

          <div className={clsx(cssModuleClasses['se-prompt__des'])}>
            <span>Sound effects that got the most love over the last week.</span>
          </div>

          <div className={clsx('mt-3 flex flex-col', cssModuleClasses['se__list-prompt'])}>
            {FAKE_DATA_LIST_PROPMT.map((_, index) => (
              <div
                className={clsx(
                  'w-full flex justify-between items-center gap-x-2 p-3 cursor-pointer',
                  cssModuleClasses['se__item-prompt'],
                )}
                key={index}
              >
                <div className={clsx('flex-1 flex items-center gap-x-2', cssModuleClasses['item-prompt__info'])}>
                  <div className={clsx('overflow-hidden', cssModuleClasses['item-prompt__image'])}>
                    <Image src={imagePicture} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className={clsx('flex flex-col', cssModuleClasses['item-info__text'])}>
                    <div className={clsx('flex items-center gap-x-1.5', cssModuleClasses['item-info__name-group'])}>
                      <div className={clsx('font-normal', cssModuleClasses['name-group__name'])}>
                        <span>Tên prompt&nbsp;{index}</span>
                      </div>

                      <div
                        className={clsx(
                          'hidden justify-center items-center w-5 h-5 rounded-md cursor-pointer',
                          cssModuleClasses['name-group__icon-copy'],
                        )}
                      >
                        <FontAwesomeIcon icon={faCopy} />
                      </div>
                    </div>
                    <div className={clsx(cssModuleClasses['item-infor__des'])}>
                      <span>Danh mục</span>
                    </div>
                  </div>
                </div>
                <div className={clsx('flex items-center gap-x-2', cssModuleClasses['item-prompt__action'])}>
                  <Button icon={<FontAwesomeIcon icon={faRotate} />}>{t('text_use_prompt')}</Button>
                  <Button>{t('text_upgrade_to_download')}</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExploreTab;
