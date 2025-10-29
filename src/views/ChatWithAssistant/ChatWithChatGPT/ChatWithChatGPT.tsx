'use client';

import type { FC } from 'react';

import { ChatSource } from '@/config/enum';

import { ChatWithAssistantComponent } from '../components/ChatWithAssistant';

const ChatWithChatGPT: FC = () => {
  return <ChatWithAssistantComponent chatSource={ChatSource.GPT} />;
};

export default ChatWithChatGPT;
