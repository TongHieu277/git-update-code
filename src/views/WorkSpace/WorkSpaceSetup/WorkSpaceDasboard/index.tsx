'use client';

import { Tabs, TabsProps } from 'antd';
import TabSetting from './TabsComponents/TabSetting';
import TabDasboard from './TabsComponents/TabDasboard';

export default function WorkSpaceDasboard() {
  const items: TabsProps['items'] = [
    {
      key: '1',
      label: 'Cài đặt',
      children: <TabSetting />,
    },
    {
      key: '2',
      label: 'Bảng điều khiển',
      children: <TabDasboard />,
    },
  ];

  return (
    <>
      <div className="block lg:hidden fixed top-0 w-full h-10 bg-[#029697]"></div>

      <div className="px-3 lg:px-8 py-2 mt-10 lg:mt-0">
        <Tabs defaultActiveKey="2" items={items} />
      </div>
    </>
  );
}
