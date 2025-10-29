import { useEffect } from 'react';
import { useChatbotHeader } from '@/context/ChatbotHeaderContext';

export function useChatbotPageTitle(title: string, subtitle?: string) {
  const { setHeaderInfo } = useChatbotHeader();

  useEffect(() => {
    setHeaderInfo(title, subtitle);
  }, [title, subtitle, setHeaderInfo]);
}