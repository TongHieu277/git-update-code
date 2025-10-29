import type { ReactNode } from 'react';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { ConfigProvider } from 'antd';

export default function CreateImage({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider theme={{ components: { Tabs: { inkBarColor: 'red', itemActiveColor: "#0958d9" } } }}>
      <AppLayoutNoloading>{children}</AppLayoutNoloading>
    </ConfigProvider>
  );
}
