'use client';

import { Tabs } from 'antd';
import { TabsProps } from 'antd/lib';
import React from 'react';
import UserManagement from './UserManagement';
import DepartmentManagement from './DepartmentManagement';
import AssistantManagement from './AssistantManagement';
import ResourceManagement from './ResourceManagement';

export default function TabSetting() {
  const items: TabsProps['items'] = [
    {
      key: '1',
      label: 'Quản lý người dùng',
      children: <UserManagement />,
    },
    {
      key: '2',
      label: 'Quản lý phòng ban',
      children: <DepartmentManagement />,
    },
    {
      key: '3',
      label: 'Quản lý trợ lý',
      children: <AssistantManagement />,
    },
    {
      key: '4',
      label: 'Quản lý tài nguyên',
      children: <ResourceManagement />,
    },
  ];
  return (
    <div className="px-8 py-2">
      <Tabs defaultActiveKey="1" items={items} />
    </div>
  );
}
