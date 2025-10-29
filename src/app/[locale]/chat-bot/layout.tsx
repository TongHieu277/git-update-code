'use client';

import { ReactNode } from 'react';
import ChatbotSidebar from '../../../components/Chatbot/Sidebar';
import { BotFilterProvider } from '@/context/BotFilterContext';
import { ChatbotHeaderProvider } from '@/context/ChatbotHeaderContext';
import ChatbotHeader from '@/components/Chatbot/Header';

export default function ChatbotLayout({ children }: { children: ReactNode }) {
  return (
    <BotFilterProvider>
      <ChatbotHeaderProvider>
        <div className="h-screen flex bg-gray-50">
          <ChatbotSidebar />

          <div className="flex-1 flex flex-col">
            <ChatbotHeader />
            <main className="flex-1 overflow-auto">{children}</main>
          </div>
        </div>
      </ChatbotHeaderProvider>
    </BotFilterProvider>
  );
}
