'use client';

import type { FC } from 'react';

import { Tabs } from 'antd';
import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';

import { changeAuthInformation } from '@/api/auth';
import { useAppDispatch } from '@/hooks';

import { AccountTab } from './Account';
import { PackageTab } from './PackageTab';
import { SharedAccountTab } from './SharedAccountTab';

import cssModuleClasses from './Personalinformation.module.scss';

const KEY_TABS = {
  TAB_ACCOUNT: 'TAB_ACCOUNT',
  TAB_PACKAGE: 'TAB_PACKAGE',
  TAB_SHARED_ACCOUNT: 'TAB_SHARED_ACCOUNT',
};

const Personalinformation: FC = () => {
  const t = useTranslations('Information');

  const dispatch = useAppDispatch();

  const handleChangeTabs = (): void => {
    dispatch(changeAuthInformation());
  };

  return (
    <div
      className={clsx(
        'flex-1 overflow-hidden w-full lg:overflow-auto lg:h-full flex justify-center',
        cssModuleClasses['information-user__wrap'],
      )}
    >
      <div
        className={clsx(
          'py-4 px-3.5 flex-1 w-full h-full flex flex-col overflow-hidden',
          cssModuleClasses['information-user__container'],
        )}
      >
        <div className="font-semibold text-2xl text-slate-900">
          <span>{t('text_account')}</span>
        </div>

        <div className={clsx('mt-2 flex-1 overflow-hidden', cssModuleClasses['information-user__body'])}>
          <Tabs
            className={clsx('h-full', cssModuleClasses['information-user__tabs'])}
            onChange={handleChangeTabs}
            items={[
              {
                key: KEY_TABS.TAB_ACCOUNT,
                label: t('text_account'),
                children: <AccountTab />,
              },
              {
                key: KEY_TABS.TAB_PACKAGE,
                label: t('text_package'),
                children: <PackageTab />,
              },
              {
                key: KEY_TABS.TAB_SHARED_ACCOUNT,
                label: t('information_text_20'),
                children: <SharedAccountTab />,
              },
            ]}
            destroyInactiveTabPane
          />
        </div>
      </div>
    </div>
  );
};

export default Personalinformation;
