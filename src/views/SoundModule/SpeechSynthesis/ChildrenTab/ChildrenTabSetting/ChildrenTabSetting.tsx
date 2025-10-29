'use client';

import type { FormProps, SelectProps, SliderSingleProps } from 'antd';
import type { FC } from 'react';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { memo, useEffect } from 'react';
import { useBoolean } from 'usehooks-ts';

import { faUndo } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Select, Slider, Switch } from 'antd';

import {
  getModelElevenlab,
  getVoiceElevenlab,
  handleChangeValuesFormSettingSpeechSynthesis,
  soundModuleSelector,
} from '@/api/sound-module';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { usePathname } from '@/i18n/routing';

import { DrawerSelectModel } from './DrawerSelectModel';
import { DrawerSelectVoice } from './DrawerSelectVoice';

import cssModuleClasses from './ChildrenTabSetting.module.scss';

const initialFormValues: FormProps['initialValues'] = {
  stability: 0.5,
  similarityBoost: 0.75,
  style: 0,
  useSpeakerBoost: true,
  removeBackgroundNoise: false,
  speed: 1,
};

const formatter: NonNullable<SliderSingleProps['tooltip']>['formatter'] = (value) => `${Number(value) * 100}%`;

const ChildrenTabSetting: FC = () => {
  const [formCTS] = Form.useForm();
  const t = useTranslations('SpeechSynthesis');
  const nextPathname = usePathname();

  const dispatch = useAppDispatch();

  const { pendingGetModelElevenlab, pendingGetVoiceElevenlab, resModelElevenlab, resVoiceElevenlab } =
    useAppSelector(soundModuleSelector);

  const isOpenDrawerSelectVoice = useBoolean(false);
  const isOpenDrawerSelectModel = useBoolean(false);
  const isShowFormSliderSpeech = useBoolean(false);

  const handleResetFormValues = (): void => {
    formCTS.setFieldsValue(initialFormValues);
  };

  const handleGetVoiceElevenlab = (): void => {
    dispatch(getVoiceElevenlab({}))
      .unwrap()
      .then((res) => {
        if (res && res.data && res.data.length > 0) {
          formCTS.setFieldValue('voiceId', res.data[0].voice_id);

          dispatch(handleChangeValuesFormSettingSpeechSynthesis({ voiceId: res.data[0].voice_id }));
        }
      });
  };

  const handleGetModelElevenlab = (): void => {
    dispatch(getModelElevenlab({}))
      .unwrap()
      .then((res) => {
        if (res && res.data && res.data.length > 0) {
          const { SPEECH_TO_SPEECH, TEXT_TO_SPEECH } = PRIVATE_ROUTERS.SOUND_MODULE.SPEECH_SYNTHESIS;

          if (nextPathname.includes(TEXT_TO_SPEECH)) {
            const filterModelCanDoTTS = res.data.filter(({ can_do_text_to_speech }) => can_do_text_to_speech);
            if (filterModelCanDoTTS) {
              formCTS.setFieldValue('modelId', filterModelCanDoTTS[0].model_id);
              dispatch(handleChangeValuesFormSettingSpeechSynthesis({ modelId: filterModelCanDoTTS[0].model_id }));
            }
          } else if (nextPathname.includes(SPEECH_TO_SPEECH)) {
            const filterModelCanDoSTS = res.data.filter(({ can_do_voice_conversion }) => can_do_voice_conversion);
            if (filterModelCanDoSTS) {
              formCTS.setFieldValue('modelId', filterModelCanDoSTS[0].model_id);
              dispatch(handleChangeValuesFormSettingSpeechSynthesis({ modelId: filterModelCanDoSTS[0].model_id }));
            }
          }
        }
      });
  };

  const handleSelectModel = (modelId: string): void => {
    formCTS.setFieldValue('modelId', modelId);
    dispatch(handleChangeValuesFormSettingSpeechSynthesis({ modelId }));
    isOpenDrawerSelectModel.setFalse();
  };

  const handleSelectVoice = (voiceId: string): void => {
    formCTS.setFieldValue('voiceId', voiceId);
    dispatch(handleChangeValuesFormSettingSpeechSynthesis({ voiceId }));
    isOpenDrawerSelectVoice.setFalse();
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleValuesFormChange = (_: any, values: any): void => {
    dispatch(handleChangeValuesFormSettingSpeechSynthesis(values));
  };

  useEffect((): void => {
    handleGetVoiceElevenlab();
    handleGetModelElevenlab();

    if (nextPathname.includes(PRIVATE_ROUTERS.SOUND_MODULE.SPEECH_SYNTHESIS.TEXT_TO_SPEECH)) {
      isShowFormSliderSpeech.setTrue();
    } else {
      delete initialFormValues.speed;
    }

    dispatch(handleChangeValuesFormSettingSpeechSynthesis(initialFormValues));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className={clsx('h-full overflow-hidden', cssModuleClasses['cts__wrap'])}>
        <div
          className={clsx(
            'h-full flex flex-col justify-between gap-y-3 overflow-x-hidden overflow-y-auto px-5',
            cssModuleClasses['cts__container'],
          )}
        >
          <Form
            className={clsx('flex-1', cssModuleClasses['cts__form'])}
            form={formCTS}
            initialValues={initialFormValues}
            layout="vertical"
            onValuesChange={handleValuesFormChange}
          >
            <Form.Item name="voiceId" label={t('text_voice')}>
              <Select
                open={false}
                options={resVoiceElevenlab?.data?.reduce(
                  (prev, { name, voice_id }) =>
                    [
                      ...prev!,
                      {
                        value: voice_id,
                        label: <span className="font-semibold">{name}</span>,
                      },
                    ] as SelectProps['options'],
                  [] as SelectProps['options'],
                )}
                loading={pendingGetVoiceElevenlab}
                onClick={isOpenDrawerSelectVoice.setTrue}
              />
            </Form.Item>

            <Form.Item name="modelId" label={t('text_model')}>
              <Select
                open={false}
                options={resModelElevenlab?.data?.reduce(
                  (prev, { name, model_id }) =>
                    [
                      ...prev!,
                      {
                        value: model_id,
                        label: <span className="font-semibold">{name}</span>,
                      },
                    ] as SelectProps['options'],
                  [] as SelectProps['options'],
                )}
                loading={pendingGetModelElevenlab}
                onClick={isOpenDrawerSelectModel.setTrue}
              />
            </Form.Item>

            {isShowFormSliderSpeech.value && (
              <Form.Item name="speed" label={t('text_speed')}>
                <Slider min={0.7} max={1.2} step={0.1} />
              </Form.Item>
            )}

            <Form.Item name="stability" label={t('text_stability')}>
              <Slider
                min={0}
                max={1}
                step={0.1}
                tooltip={{ formatter }}
                // marks={{
                //   0: t('text_more_variable'),
                //   100: t('text_more_stable'),
                // }}
              />
            </Form.Item>

            <Form.Item name="similarityBoost" label={t('text_similarity')}>
              <Slider
                min={0}
                max={1}
                step={0.1}
                tooltip={{ formatter }}
                // marks={{
                //   0: t('text_low'),
                //   100: t('text_high'),
                // }}
              />
            </Form.Item>

            <Form.Item name="style" label={t('text_style_exaggeration')}>
              <Slider
                min={0}
                max={1}
                step={0.1}
                tooltip={{ formatter }}
                // marks={{
                //   0: t('text_none'),
                //   100: t('text_exaggerated'),
                // }}
              />
            </Form.Item>

            <Form.Item name="removeBackgroundNoise" label={t('text_remove_background_noise')} valuePropName="checked">
              <Switch />
            </Form.Item>

            <Form.Item name="useSpeakerBoost" label={t('text_speaker_boost')} valuePropName="checked">
              <Switch />
            </Form.Item>
          </Form>

          <div className="flex justify-end items-center">
            <Button type="primary" icon={<FontAwesomeIcon icon={faUndo} />} onClick={handleResetFormValues}>
              {t('text_reset_values')}
            </Button>
          </div>
        </div>
      </div>

      <DrawerSelectModel
        open={isOpenDrawerSelectModel.value}
        onClose={isOpenDrawerSelectModel.setFalse}
        onSelectModel={handleSelectModel}
      />

      <DrawerSelectVoice
        open={isOpenDrawerSelectVoice.value}
        onClose={isOpenDrawerSelectVoice.setFalse}
        onSelectVoice={handleSelectVoice}
      />
    </>
  );
};

export default memo(ChildrenTabSetting);
