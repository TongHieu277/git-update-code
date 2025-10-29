'use client';

import { chatbotDashboardSelector, getAllChatbot } from '@/api/chatbot-dashboard';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

type BotFilterContextType = {
  selectedBot: number | string;
  setSelectedBot: (bot: number | string) => void;
  availableBots: { label: string; value: number | string }[];
  codeBot: string | undefined;
};

const BotFilterContext = createContext<BotFilterContextType | undefined>(undefined);

export function BotFilterProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const [selectedBot, setSelectedBot] = useState<number | string>('all');
  const [codeBot, setCodeBot] = useState<string>();
  const { resGetAllChatbot } = useAppSelector(chatbotDashboardSelector);

  useEffect(() => {
    dispatch(getAllChatbot({ type: 3 }));
  }, [dispatch]);

  const availableBots = useMemo(() => {
    const arr = resGetAllChatbot?.data?.map((item) => ({ label: item.name, value: item.id })) || [];
    return [{ label: 'Tất cả bot', value: 'all' }, ...arr];
  }, [resGetAllChatbot?.data]);

  useEffect(() => {
    const saveBot = localStorage.getItem('selectedBot');
    if (saveBot) {
      const parsedBot = saveBot === 'all' ? 'all' : Number(saveBot);
      setSelectedBot(parsedBot);
    }
  }, []);

  useEffect(() => {
    if (selectedBot !== 'all' && availableBots.length > 1) {
      const botExists = availableBots.some((bot) => String(bot.value) === String(selectedBot));
      if (!botExists) {
        setSelectedBot('all');
        localStorage.setItem('selectedBot', 'all');
      }
    }
  }, [availableBots, selectedBot]);

  const handleSetSelectedBot = (bot: number | string) => {
    setSelectedBot(bot);
    localStorage.setItem('selectedBot', String(bot));

    if (bot === 'all') {
      setCodeBot(undefined);
    } else {
      const selectedBotData = resGetAllChatbot?.data?.find((item) => item.id === bot);
      setCodeBot(selectedBotData?.code || undefined);
    }
  };

  return (
    <BotFilterContext.Provider value={{ selectedBot, setSelectedBot: handleSetSelectedBot, availableBots, codeBot }}>
      {children}
    </BotFilterContext.Provider>
  );
}

export function useBotFilter() {
  const context = useContext(BotFilterContext);
  if (context === undefined) {
    throw new Error('useBotFilter must be used within a BotFilterProvider');
  }
  return context;
}
