'use client';

import { getMyProfile } from '@/api/auth';
import { useAppDispatch, useEffectOnce } from '@/hooks';
import { getLogoUrl } from '@/utils/SystemConfig';
import { Button, Tooltip } from 'antd';
import { Bot, HelpCircle, LayoutDashboard, Menu, MessageSquare } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useState } from 'react';

const MENU_ITEMS = [
  {
    key: '/chat-bot',
    label: 'Tổng quan',
    icon: <LayoutDashboard size={16} />,
  },
  {
    key: '/chat-bot/conversation',
    label: 'Hội thoại',
    icon: <MessageSquare size={16} />,
  },
  {
    key: '/chat-bot/bot-management',
    label: 'Quản lý Bot',
    icon: <Bot size={16} />,
  },
];

export default function ChatbotSidebar() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffectOnce((): void => {
    dispatch(getMyProfile());
  });

  return (
    <aside className="bg-[#111828] flex flex-col transition-all duration-300" style={{ width: isCollapsed ? 72 : 250 }}>
      <div className="h-16 px-4 flex items-center justify-between">
        <Link href="/">
          {!isCollapsed && <Image src={getLogoUrl('logo')} width={88.16} height={20} priority alt="CakeAI Logo" />}
        </Link>

        <Tooltip title={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}>
          <Button
            type="text"
            icon={<Menu className="!text-white" size={20} />}
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex items-center justify-center hover:bg-accent transition-colors border-0"
            style={{
              backgroundColor: 'transparent',
              boxShadow: 'none',
            }}
          />
        </Tooltip>
      </div>

      <div className="flex-1 pt-6 px-3">
        <nav className="space-y-1">
          {MENU_ITEMS.map((item) => {
            const isActive = pathname === item.key;

            const menuItem = (
              <Link key={item.key} href={item.key} className="block">
                <div
                  className={`
                    flex items-center px-3 py-3 rounded-md transition-all duration-700 cursor-pointer
                    ${
                      isActive
                        ? '!bg-gradient-to-r from-[#029597] !font-bold to-[#067AC6] hover:opacity-[.80] text-white'
                        : '!text-[#8b93a1] hover:opacity-[.80]'
                    }
                    ${isCollapsed ? 'justify-center' : 'justify-start'}
                  `}
                >
                  <div className={`flex items-center ${isCollapsed ? '' : 'w-full'}`}>
                    <span
                      className={`
                        flex items-center justify-center
                        ${isCollapsed ? 'text-lg' : 'text-base mr-3'}
                      `}
                    >
                      {isCollapsed
                        ? React.cloneElement(item.icon, { size: 18, color: `${isActive ? '#fff' : '#8b93a1'}` })
                        : React.cloneElement(item.icon, { size: 16, color: `${isActive ? '#fff' : '#8b93a1'}` })}
                    </span>
                    {!isCollapsed && <span className="font-medium text-sm truncate ">{item.label}</span>}
                  </div>
                </div>
              </Link>
            );

            return isCollapsed ? (
              <Tooltip key={item.key} title={item.label} placement="right">
                {menuItem}
              </Tooltip>
            ) : (
              menuItem
            );
          })}
        </nav>
      </div>

      <div className="p-4">
        {!isCollapsed ? (
          <div className="bg-card rounded-lg p-4 shadow-sm text-white">
            {/* <h3 className="text-sm font-semibold mb-2">Trợ giúp</h3>
            <p className="text-xs mb-3">Cần hỗ trợ sử dụng Chatbot AI?</p>
            <Button type="primary" className="!bg-gradient-to-r from-[#029597] to-[#067AC6] hover:opacity-[.80]">
              Liên hệ hỗ trợ
            </Button> */}
          </div>
        ) : (
          <div className="flex justify-center">
            <Tooltip title="Trợ giúp" placement="right">
              <Button
                className="!bg-gradient-to-r from-[#029597] to-[#067AC6] hover:opacity-[.80]"
                type="text"
                icon={<HelpCircle size={16} />}
              />
            </Tooltip>
          </div>
        )}
      </div>
    </aside>
  );
}
