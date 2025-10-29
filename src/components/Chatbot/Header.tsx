'use client';

import { authLogout, authSelector } from '@/api/auth';
import { useChatbotHeader } from '@/context/ChatbotHeaderContext';
import { useAppDispatch, useAppSelector } from '@/hooks';
import type { MenuProps } from 'antd';
import { Avatar, Dropdown, Space, Typography } from 'antd';
import { ChevronDown, LogOut, User } from 'lucide-react';
import { BotSelector } from './components/BotSelector';
import { useRouter } from 'nextjs-toploader/app';
import { usePathname } from 'next/navigation';
const { Text } = Typography;

export default function ChatbotHeader() {
  const dispatch = useAppDispatch();
  const nextRouter = useRouter();
  const pathname = usePathname();
  const { title, subtitle } = useChatbotHeader();
  const { responseMyProfile } = useAppSelector(authSelector);

  const shouldHideBotSelector = pathname === '/chat-bot/bot-management';

  const handlePageInfoPersonal = () => {
    nextRouter.push('/personal-information');
  };
  const handleLogout = () => {
    dispatch(authLogout());
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <User size={16} />,
      label: 'Thông tin cá nhân',
      onClick: () => handlePageInfoPersonal(),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogOut size={16} />,
      label: 'Đăng xuất',
      danger: true,
      onClick: () => handleLogout(),
    },
  ];

  return (
    <>
      <header className="h-20 bg-white px-6 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
          {subtitle && (
            <Text type="secondary" className="text-sm">
              {subtitle}
            </Text>
          )}
        </div>
        <Space size="middle">
          {!shouldHideBotSelector && <BotSelector />}

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
            <Space>
              <Avatar size="default" icon={<User size={16} />} />
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium text-gray-900">{responseMyProfile?.name}</div>
                <div className="text-xs text-gray-500">{responseMyProfile?.phone}</div>
              </div>
              <ChevronDown size={14} className="text-gray-400" />
            </Space>
          </Dropdown>
        </Space>
      </header>
    </>
  );
}
