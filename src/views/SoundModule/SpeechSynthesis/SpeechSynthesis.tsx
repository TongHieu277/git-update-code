'use client';

import type { EffectCallback, FC, ReactNode } from 'react';

import type { SpeechSynthesisProps } from '@/types/components';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { useBoolean } from 'usehooks-ts';

import { Tabs } from 'antd';

import { changeSelectedHistorySpeechSynthesis } from '@/api/sound-module';
import { FeatureSpeechSynthesis } from '@/config/enum';
import { useAppDispatch } from '@/hooks';

import { ChildrenTabHistory } from './ChildrenTab/ChildrenTabHistory';
import { ChildrenTabSetting } from './ChildrenTab/ChildrenTabSetting';
import { SpeechSynthesisAudio } from './SpeechSynthesisAudio';
import { SpeechToSpeechView } from './SpeechToSpeech';
import { TextToSpeechView } from './TextToSpeech';

import cssModuleClasses from './SpeechSynthesis.module.scss';

const KEY_TABS_SPEECH_SYNTHESIS = {
  KEY_TAB_SETTING: 'KEY_TAB_SETTING',
  KEY_TAB_HISTORY: 'KEY_TAB_HISTORY',
};

const SpeechSynthesis: FC<SpeechSynthesisProps> = ({ featureSpeechSynthesis }) => {
  const t = useTranslations('SpeechSynthesis');
  const dispatch = useAppDispatch();

  const isOpenSettingDrawer = useBoolean(false);
  const isOpenHistoryDrawer = useBoolean(false);

  const childrenSpeechSynthesis = useMemo((): ReactNode => {
    switch (featureSpeechSynthesis) {
      case FeatureSpeechSynthesis.TextToSpeech:
        return (
          <TextToSpeechView
            onOpenHistoryDrawer={isOpenHistoryDrawer.setTrue}
            onOpenSettingDrawer={isOpenSettingDrawer.setTrue}
          />
        );

      case FeatureSpeechSynthesis.SpeechToSpeech:
        return (
          <SpeechToSpeechView
            onOpenHistoryDrawer={isOpenHistoryDrawer.setTrue}
            onOpenSettingDrawer={isOpenSettingDrawer.setTrue}
          />
        );

      default:
        return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featureSpeechSynthesis]);

  useEffect((): ReturnType<EffectCallback> => {
    return () => {
      dispatch(changeSelectedHistorySpeechSynthesis(undefined));
    };
  }, []);

  return (
    <div className={clsx('w-full h-full', cssModuleClasses['ss__wrap'])}>
      <div className={clsx('w-full h-full flex flex-col', cssModuleClasses['ss__container'])}>
        <div className="flex-1 w-full flex flex-col lg:flex-row justify-between overflow-hidden">
          <div className={clsx('flex-1 h-full p-3')}>{childrenSpeechSynthesis}</div>

          <div className={clsx('hidden h-full lg:flex overflow-hidden py-2', cssModuleClasses['ss-tabs__wrap'])}>
            <Tabs
              items={[
                {
                  key: KEY_TABS_SPEECH_SYNTHESIS.KEY_TAB_SETTING,
                  label: t('text_settings'),
                  children: <ChildrenTabSetting />,
                },
                {
                  key: KEY_TABS_SPEECH_SYNTHESIS.KEY_TAB_HISTORY,
                  label: t('text_history'),
                  children: <ChildrenTabHistory />,
                },
              ]}
              destroyInactiveTabPane
              className={clsx('h-full overflow-hidden w-full', cssModuleClasses['tabs-ss__wrap'])}
            />
          </div>
        </div>

        <SpeechSynthesisAudio />
      </div>
    </div>
  );
};

export default SpeechSynthesis;
