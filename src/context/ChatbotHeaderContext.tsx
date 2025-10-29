'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface HeaderContextType {
  title: string;
  subtitle?: string;
  setHeaderInfo: (title: string, subtitle?: string) => void;
}

const ChatbotHeaderContext = createContext<HeaderContextType | undefined>(undefined);

export function ChatbotHeaderProvider({ children }: { children: ReactNode }) {
  const [title, setTitle] = useState('Chatbot');
  const [subtitle, setSubtitle] = useState<string | undefined>();

  const setHeaderInfo = (newTitle: string, newSubtitle?: string) => {
    setTitle(newTitle);
    setSubtitle(newSubtitle);
  };

  return (
    <ChatbotHeaderContext.Provider value={{ title, subtitle, setHeaderInfo }}>
      {children}
    </ChatbotHeaderContext.Provider>
  );
}

export function useChatbotHeader() {
  const context = useContext(ChatbotHeaderContext);
  if (context === undefined) {
    throw new Error('useChatbotHeader must be used within a ChatbotHeaderProvider');
  }
  return context;
}