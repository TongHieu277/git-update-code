'use client';

import type { FC } from 'react';

import type { SoundEffectsSettingDrawerProps } from '@/types/components';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { memo } from 'react';

import { faGear } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Drawer, Form, InputNumber, Slider, Switch } from 'antd';

import cssModuleClasses from './SettingDrawer.module.scss';

const initialFormValues = { automaticallyPick: false, seconds: 8, promptInfluence: 0 };

const SettingDrawer: FC<SoundEffectsSettingDrawerProps> = ({ ...props }) => {
  const t = useTranslations('SoundEffects');
  const [formSD] = Form.useForm();

  const handleResetFormValues = (): void => {
    formSD.setFieldsValue(initialFormValues);
  };

  return (
    <Drawer
      {...props}
      destroyOnClose
      title={
        <>
          <div
            className={clsx(
              'w-9 h-9 rounded-xl overflow-hidden flex justify-center items-center text-sm',
              cssModuleClasses['sdh__icon'],
            )}
          >
            <FontAwesomeIcon icon={faGear} className="" />
          </div>

          <div className="font-medium">
            <span>{t('text_settings')}</span>
          </div>
        </>
      }
      classNames={{
        header: cssModuleClasses['sd__header'],
        body: clsx('flex flex-col justify-between', cssModuleClasses['sd__body']),
      }}
      className={cssModuleClasses['sd__wrap']}
    >
      <Form form={formSD} className={clsx('flex-1', cssModuleClasses['sd__form'])} initialValues={initialFormValues}>
        <div className={cssModuleClasses['sd-form__wrap']}>
          <div className={cssModuleClasses['sd-form__group']}>
            <div className="mb-2 font-medium">
              <span>{t('text_duration')}</span>
            </div>
            <div className={cssModuleClasses['form-group__body']}>
              <div className={clsx('text-justify', cssModuleClasses['fgb__des'])}>
                <span>{t('text_determine_how_long_your_generations_should_be_choose_between_05_and_22_seconds')}</span>
              </div>
              <Form.Item
                name="automaticallyPick"
                label={t('text_automatically_pick_the_best_length')}
                className={cssModuleClasses['fgb__form-item']}
                labelAlign="left"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
              <Form.Item
                name="seconds"
                label={t('text_seconds')}
                className={cssModuleClasses['fgb__form-item']}
                labelAlign="left"
              >
                <InputNumber />
              </Form.Item>
            </div>
          </div>

          <div className={clsx('my-6', cssModuleClasses['sd-form__divider'])}></div>

          <div className={cssModuleClasses['sd-form__group']}>
            <div className="mb-2 font-medium">
              <span>{t('text_prompt_influence')}</span>
            </div>
            <div className={cssModuleClasses['form-group__body']}>
              <div className={clsx('text-justify', cssModuleClasses['fgb__des'])}>
                <span>
                  {t(
                    'text_slide_the_scale_to_make_your_generation_perfectly_adhere_to_your_prompt_or_allow_for_a_little_creativity',
                  )}
                </span>
              </div>
              <Form.Item name="promptInfluence" className={cssModuleClasses['fgb__form-item']}>
                <Slider min={0} max={100} tooltip={{ formatter: (value) => `${value}%` }} />
              </Form.Item>
            </div>
          </div>
        </div>
      </Form>

      <div className="flex items-center gap-x-2">
        <div className="w-fit">
          <Button onClick={handleResetFormValues}>{t('text_reset')}</Button>
        </div>
        <div className="flex-1">
          <Button type="primary" block>
            {t('text_generate_sound_effects')}
          </Button>
        </div>
      </div>
    </Drawer>
  );
};

export default memo(SettingDrawer);
