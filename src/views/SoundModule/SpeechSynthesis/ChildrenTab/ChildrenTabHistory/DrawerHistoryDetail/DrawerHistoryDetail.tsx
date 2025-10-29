'use client';

import type { FC } from 'react';

import type { SpeechSynthesisPathFileType } from '@/types/api/sound-module';
import type { SoundModuleDrawerHistoryDetailProps } from '@/types/components';

import { clsx } from 'clsx';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { memo, useMemo } from 'react';

import { faPlay } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Divider, Drawer } from 'antd';
import Image from 'next/image';

import { changeSelectedHistorySpeechSynthesis, soundModuleSelector } from '@/api/sound-module';
import { TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07 } from '@/config/constants';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { checkIsJson } from '@/utils';

import imageSpeechSynthesis from '@/assets/images/speech-synthesis.webp';

import cssModuleClasses from './DrawerHistoryDetail.module.scss';

export const getDataAudioFromPathFileRes = (pathFile: string): SpeechSynthesisPathFileType | null => {
  if (pathFile && checkIsJson(pathFile)) {
    return JSON.parse(pathFile) as SpeechSynthesisPathFileType;
  }

  return null;
};

const DrawerHistoryDetail: FC<SoundModuleDrawerHistoryDetailProps> = ({ selectedHistoryId, ...props }) => {
  const t = useTranslations('SpeechSynthesis');

  const dispatch = useAppDispatch();

  const { resHistoryGeneratedSpeechSynthesis, resVoiceElevenlab, resModelElevenlab } =
    useAppSelector(soundModuleSelector);

  const handleClickPlayAudio = (): void => {
    if (dataItemGeneratedHistory) {
      dispatch(changeSelectedHistorySpeechSynthesis(dataItemGeneratedHistory));
    }
  };

  const dataItemGeneratedHistory = useMemo(() => {
    if (
      selectedHistoryId &&
      resHistoryGeneratedSpeechSynthesis &&
      resHistoryGeneratedSpeechSynthesis.items &&
      resHistoryGeneratedSpeechSynthesis.items.length > 0
    ) {
      return resHistoryGeneratedSpeechSynthesis.items.find(({ id }) => id === selectedHistoryId);
    }

    return null;
  }, [resHistoryGeneratedSpeechSynthesis, selectedHistoryId]);

  const dataGeneratedAudio = useMemo(() => {
    if (dataItemGeneratedHistory) {
      return getDataAudioFromPathFileRes(dataItemGeneratedHistory.pathFile);
    }
  }, [dataItemGeneratedHistory]);

  const dataVoice = useMemo(() => {
    if (dataGeneratedAudio && resVoiceElevenlab && resVoiceElevenlab.data && resVoiceElevenlab.data.length > 0) {
      return resVoiceElevenlab.data.find(({ voice_id }) => voice_id === dataGeneratedAudio.data.voiceId);
    }

    return null;
  }, [dataGeneratedAudio, resVoiceElevenlab]);

  const dataModel = useMemo(() => {
    if (dataGeneratedAudio && resModelElevenlab && resModelElevenlab.data && resModelElevenlab.data.length > 0) {
      return resModelElevenlab.data.find(({ model_id }) => model_id === dataGeneratedAudio.data.model);
    }

    return null;
  }, [dataGeneratedAudio, resModelElevenlab]);

  return (
    <Drawer
      {...props}
      destroyOnClose
      className={clsx(cssModuleClasses['dhd__wrap'])}
      classNames={{
        body: clsx(cssModuleClasses['dhd__body']),
      }}
    >
      <div className={clsx(cssModuleClasses[''])}>
        <div className={clsx('flex items-center gap-x-2', cssModuleClasses[''])}>
          <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-full overflow-hidden">
            <Image src={imageSpeechSynthesis} alt="" className="object-contain w-full h-full" />
          </div>
          <div className="flex flex-col gap-y-1">
            <div className="font-semibold">
              <span>{dataVoice?.name}</span>
            </div>
            <div className="text-xs text-slate-400">
              <span>
                {dayjs(dataItemGeneratedHistory?.createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-3 text-slate-400">
          <span>{dataItemGeneratedHistory?.prompt}</span>
        </div>

        <div className="w-full mt-3">
          <Button block icon={<FontAwesomeIcon icon={faPlay} />} onClick={handleClickPlayAudio}>
            {t('text_play')}
          </Button>
        </div>
      </div>

      <Divider />

      <div className={clsx(cssModuleClasses[''])}>
        <div className="font-semibold">
          <span>{t('text_settings')}</span>
        </div>
        <div className="mt-5 flex flex-col gap-y-2">
          <div className="flex items-center gap-x-5 justify-between text-gray-400">
            <span>{t('text_model')}</span>
            <div className="flex-1 self-center h-0 border-b border-dashed border-transparent border-b-gray-400"></div>
            <span>{dataModel?.name}</span>
          </div>
          <div className="flex items-center gap-x-5 justify-between text-gray-400">
            <span>{t('text_stability')}</span>
            <div className="flex-1 self-center h-0 border-b border-dashed border-transparent border-b-gray-400"></div>
            <span>{Number(dataGeneratedAudio?.data?.stability || 0) * 100}%</span>
          </div>
          <div className="flex items-center gap-x-5 justify-between text-gray-400">
            <span>{t('text_similarity')}</span>
            <div className="flex-1 self-center h-0 border-b border-dashed border-transparent border-b-gray-400"></div>
            <span>{Number(dataGeneratedAudio?.data?.similarityBoost || 0) * 100}%</span>
          </div>
          <div className="flex items-center gap-x-5 justify-between text-gray-400">
            <span>{t('text_style_exaggeration')}</span>
            <div className="flex-1 self-center h-0 border-b border-dashed border-transparent border-b-gray-400"></div>
            <span>{Number(dataGeneratedAudio?.data?.style || 0) * 100}%</span>
          </div>
          <div className="flex items-center gap-x-5 justify-between text-gray-400">
            <span>{t('text_speaker_boost')}</span>
            <div className="flex-1 self-center h-0 border-b border-dashed border-transparent border-b-gray-400"></div>
            <span>
              {dataGeneratedAudio?.data?.useSpeakerBoost ? t('text_boolean_enabled') : t('text_boolean_disabled')}
            </span>
          </div>
          {dataGeneratedAudio &&
            dataGeneratedAudio.data &&
            typeof dataGeneratedAudio.data.speed === 'number' &&
            dataGeneratedAudio.data.speed > 0 && (
              <div className="flex items-center gap-x-5 justify-between text-gray-400">
                <span>{t('text_speed')}</span>
                <div className="flex-1 self-center h-0 border-b border-dashed border-transparent border-b-gray-400"></div>
                <span>{dataGeneratedAudio?.data?.speed}</span>
              </div>
            )}
        </div>
      </div>
    </Drawer>
  );
};

export default memo(DrawerHistoryDetail);
