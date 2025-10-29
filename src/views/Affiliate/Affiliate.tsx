'use client';

import { Tabs } from 'antd';
import clsx from 'clsx';
import { FC } from 'react';
import { ManageUser } from './ManageUser';
import { Overview } from './Overview';

import cssModuleClasses from './Affiliate.module.scss';

const KEY_TABS = {
  TAB_OVERVIEW: 'TAB_OVERVIEW',
  TAB_LIST_USER: 'TAB_LIST_USER',
};

const Affiliate: FC = () => {
  const handleChangeTabs = () => {};
  return (
    <div
      className={clsx(
        'py-4 px-3.5 flex-1 overflow-hidden lg:overflow-auto w-full lg:h-full flex flex-col',
        cssModuleClasses['section-affiliate'],
      )}
    >
      <div className="font-semibold text-2xl text-slate-900">Kiếm tiền</div>

      <div className="mt-2 flex-1 overflow-hidden">
        <Tabs
          className={clsx('h-full')}
          onChange={handleChangeTabs}
          items={[
            {
              key: KEY_TABS.TAB_OVERVIEW,
              label: 'Tổng quan',
              children: <Overview />,
            },
            {
              key: KEY_TABS.TAB_LIST_USER,
              label: 'Danh sách người đăng ký',
              children: <ManageUser />,
            },
          ]}
          destroyInactiveTabPane
        />
      </div>
    </div>
  );
};

export default Affiliate;
