import { ConfigProvider } from 'antd';
import type { ReactNode } from 'react';

export default function ChatbotLayout({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        components: {
          Segmented: {
            itemActiveBg: '#039696',
            itemSelectedBg: '#039696',
            itemSelectedColor: '#fff',
            itemHoverBg: '#039696',
            itemHoverColor: '#fff',
            // trackBg: '#bcbcbc',
          },
        },
      }}
    >
      <div>{children}</div>
    </ConfigProvider>
  );
}
