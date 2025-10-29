'use client';

import type { FC } from 'react';

import type { SoundEffectsProps } from '@/types/components';

import { useRouter } from '@/i18n/routing';
import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';

import { Tabs } from 'antd';

import { PRIVATE_ROUTERS } from '@/config/routers';

import cssModuleClasses from './SoundEffects.module.scss';

export const KEYS_TAB = {
  KEY_GENERATE: 'KEY_GENERATE',
  KEY_EXPLORE: 'KEY_EXPLORE',
  KEY_HISTORY: 'KEY_HISTORY',
};

const SoundEffects: FC<SoundEffectsProps> = ({ childrenTab, activeKeyTab }) => {
  const t = useTranslations('SoundEffects');
  const nextRouter = useRouter();

  const handleChangeTabs = (key: string): void => {
    const { INDEX, EXPLORE, GENRATE, HISTORY } = PRIVATE_ROUTERS.SOUND_MODULE.SOUND_EFFECTS;

    switch (key) {
      case KEYS_TAB.KEY_GENERATE:
        nextRouter.push(`${INDEX}${GENRATE.INDEX}`);
        break;

      case KEYS_TAB.KEY_EXPLORE:
        nextRouter.push(`${INDEX}${EXPLORE.INDEX}`);
        break;

      case KEYS_TAB.KEY_HISTORY:
        nextRouter.push(`${INDEX}${HISTORY.INDEX}`);
        break;

      default:
        nextRouter.push(INDEX);
        break;
    }
  };

  return (
    <div className={clsx('w-full h-full', cssModuleClasses['se__wrap'])}>
      <div className={clsx('w-full h-full px-3', cssModuleClasses['se__container'])}>
        <Tabs
          onChange={handleChangeTabs}
          defaultActiveKey={activeKeyTab}
          items={[
            {
              key: KEYS_TAB.KEY_GENERATE,
              label: t('text_generate'),
              children: childrenTab,
            },
            {
              key: KEYS_TAB.KEY_EXPLORE,
              label: t('text_explore'),
              children: childrenTab,
            },
            {
              key: KEYS_TAB.KEY_HISTORY,
              label: t('text_history'),
              children: childrenTab,
            },
          ]}
          destroyInactiveTabPane
          className={clsx('w-full h-full', cssModuleClasses['se__tabs'])}
        />
      </div>
    </div>
  );
};

export default SoundEffects;
