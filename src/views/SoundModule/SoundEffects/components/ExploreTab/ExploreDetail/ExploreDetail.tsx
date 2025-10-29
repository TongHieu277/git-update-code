'use client';

import type { FC } from 'react';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';

import { faCopy, faRotate } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Select } from 'antd';
import Image from 'next/image';

import imagePicture from '@/assets/images/picture.png';

import cssModuleClasses from './ExploreDetail.module.scss';

const FAKE_DATA_LIST_PROPMT = Array.from({ length: 30 }, (_, i) => i);

const ExploreDetail: FC = () => {
  const t = useTranslations('SoundEffects');

  const handleFormValuesChange = (): void => {};

  return (
    <div className={clsx('w-full h-full', cssModuleClasses['sed__wrap'])}>
      <div
        className={clsx(
          'w-full h-full p-3 lg:py-6 overflow-x-hidden overflow-y-auto',
          cssModuleClasses['sed__container'],
        )}
      >
        <div className={clsx('w-full rounded-xl overflow-hidden relative mb-8', cssModuleClasses['sed-banner__wrap'])}>
          <Image src={imagePicture} alt="" className="w-full object-cover object-center" />

          <div className={clsx('absolute', cssModuleClasses['sed-banner__blur'])}></div>

          <div
            className={clsx(
              'absolute text-white text-lg font-bold lg:bottom-6 lg:left-8',
              cssModuleClasses['sed-banner__name'],
            )}
          >
            <span>Tên của prompt</span>
          </div>
        </div>

        <div className={clsx(cssModuleClasses['sed__body'])}>
          <Form onValuesChange={handleFormValuesChange} className={clsx('w-fit', cssModuleClasses['sed__form'])}>
            <Form.Item name="sortBy" className={clsx('w-fit', cssModuleClasses['sed__form-item'])}>
              <Select
                options={[
                  {
                    value: 0,
                    label: 'Trending',
                  },
                ]}
                className={cssModuleClasses['sed-form__select']}
              />
            </Form.Item>
          </Form>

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

export default ExploreDetail;
