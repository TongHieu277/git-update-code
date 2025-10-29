'use client';

import { useBotFilter } from '@/context/BotFilterContext';
import { Select } from 'antd';
import { Filter } from 'lucide-react';

export function BotSelector() {
  const { selectedBot, setSelectedBot, availableBots } = useBotFilter();

  return (
    <Select
      value={selectedBot}
      onChange={setSelectedBot}
      options={availableBots}
      className="min-w-[180px]"
      placeholder="Chọn bot"
      size="middle"
      variant="outlined"
      suffixIcon={<Filter size={16} />}
    />
  );
}
