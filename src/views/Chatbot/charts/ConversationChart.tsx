'use client';

import { chatbotDashboardSelector } from '@/api/chatbot-dashboard';
import { useAppSelector } from '@/hooks';
import { GetConversationChartRes } from '@/types/api/chatbot-dashboard';
import { Spin } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function ConversationChart() {
  const { resGetConversationChart, pendingGetConversationChart } = useAppSelector(chatbotDashboardSelector);
  const [data, setData] = useState<GetConversationChartRes[]>([]);

  useEffect(() => {
    if (resGetConversationChart?.data && resGetConversationChart.data.length > 0) {
      const chartData = resGetConversationChart.data.map(({ date, value }) => ({
        date: dayjs(date).format('MMM DD'),
        value: Number(value) || 0,
      }));
      setData(chartData);
    } else {
      // Tạo data mặc định cho 7 ngày gần nhất khi không có dữ liệu
      const defaultData = [];
      for (let i = 6; i >= 0; i--) {
        const date = dayjs().subtract(i, 'day');
        defaultData.push({
          date: date.format('MMM DD'),
          value: 0,
        });
      }
      setData(defaultData);
    }
  }, [resGetConversationChart]);

  return pendingGetConversationChart ? (
    <div className="flex items-center justify-center h-full">
      <Spin />
    </div>
  ) : (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <XAxis dataKey="date" stroke={'#888888'} fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke={'#888888'}
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${value}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#ffffff',
            border: `1px solid #e4e4e7`,
            borderRadius: '6px',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="value" fill={'#3b82f6'} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
