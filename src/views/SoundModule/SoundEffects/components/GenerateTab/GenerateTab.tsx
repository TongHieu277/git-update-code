'use client';

import type { FC } from 'react';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { useBoolean } from 'usehooks-ts';

import { Button, Form, Input } from 'antd';
import Image from 'next/image';

import { SettingDrawer } from './SettingDrawer';

import logoChatGPT from '@/assets/images/iconChatGpt.png';

import cssModuleClasses from './GenerateTab.module.scss';

const FAKE_DATA_LIST_PROMPT = Array.from({ length: 8 }, (_, i) => i);

const GenerateTab: FC = () => {
  const t = useTranslations('SoundEffects');
  const [formGSE] = Form.useForm();

  const isOpenSettingDrawer = useBoolean(false);

  return (
    <>
      <div className={clsx('w-full h-full', cssModuleClasses['gt__wrap'])}>
        <div className={clsx('w-full h-full', cssModuleClasses['gt__container'])}>
          <div className={clsx(cssModuleClasses[''])}>
            <div className={clsx(cssModuleClasses[''])}>
              <Form form={formGSE}>
                <Form.Item name="content">
                  <Input.TextArea
                    placeholder={t('text_Describe_your_sound_effect_and_then_click_generate')}
                    className="resize-none"
                  />
                </Form.Item>
              </Form>
            </div>

            <div className={clsx('flex items-center justify-between gap-x-1.5', cssModuleClasses[''])}>
              <div className={clsx(cssModuleClasses[''])}>
                <Button onClick={isOpenSettingDrawer.setTrue}>{t('text_settings')}</Button>
              </div>
              <div className={clsx('flex items-center gap-x-1.5', cssModuleClasses[''])}>
                <div className={clsx(cssModuleClasses[''])}>
                  <span>3</span>
                  <span>&nbsp;/&nbsp;</span>
                  <span>9000</span>
                </div>
                <div className={clsx(cssModuleClasses[''])}>
                  <Button type="primary">{t('text_generate_sound_effects')}</Button>
                </div>
              </div>
            </div>
          </div>

          <div className={clsx(cssModuleClasses[''])}>
            <div className={clsx(cssModuleClasses[''])}>
              <div className={clsx('text-center', cssModuleClasses[''])}>
                <span>{t('text_or_try_out_an_example_to_get_started')}</span>
              </div>

              <div className={clsx('flex flex-wrap items-center gap-3', cssModuleClasses[''])}>
                {FAKE_DATA_LIST_PROMPT.map((i) => (
                  <div key={i} className={clsx('flex items-center gap-x-2 cursor-pointer', cssModuleClasses[''])}>
                    <div className={clsx('w-6 h-6 rounded overflow-hidden', cssModuleClasses[''])}>
                      <Image src={logoChatGPT} alt="" className="object-contain w-full h-full" width={24} height={24} />
                    </div>
                    <div className={clsx(cssModuleClasses[''])}>
                      <span>Tên promp&nbsp;{i}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <SettingDrawer open={isOpenSettingDrawer.value} onClose={isOpenSettingDrawer.setFalse} />
    </>
  );
};

export default GenerateTab;
