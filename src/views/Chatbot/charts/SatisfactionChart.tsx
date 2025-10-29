'use client';

import { chatbotDashboardSelector } from '@/api/chatbot-dashboard';
import { useAppSelector } from '@/hooks';
import { GetRateLineChartRes } from '@/types/api/chatbot-dashboard';
import { Spin } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function SatisfactionChart() {
  const { resGetRateLineChart, pendingGetRateLineChart } = useAppSelector(chatbotDashboardSelector);
  const [data, setData] = useState<GetRateLineChartRes[]>([]);

  useEffect(() => {
    if (resGetRateLineChart?.data && resGetRateLineChart.data.length > 0) {
      const chartData = resGetRateLineChart.data.map(({ date, value }) => ({
        date: dayjs(date).format('MMM DD'),
        value: Number(value) || 0,
      }));
      setData(chartData);
    } else {
      // Tạo data mặc định cho 7 ngày gần nhất với tỷ lệ hài lòng 0%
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
  }, [resGetRateLineChart]);

  const gridColor = '#e4e4e7';
  const textColor = '#71717a';

  return pendingGetRateLineChart ? (
    <div className="flex items-center justify-center h-full">
      <Spin />
    </div>
  ) : (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis dataKey="date" stroke={textColor} fontSize={12} tickLine={false} axisLine={{ stroke: gridColor }} />
        <YAxis
          stroke={textColor}
          fontSize={12}
          tickLine={false}
          axisLine={{ stroke: gridColor }}
          domain={[80, 100]}
          tickFormatter={(value) => `${value}%`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#ffffff',
            border: `1px solid #e4e4e7`,
            borderRadius: '6px',
            fontSize: '12px',
          }}
          formatter={(value) => [`${value}%`, 'Tỷ lệ hài lòng']}
        />
        <Line
          type="monotone"
          dataKey="value"
          name="Tỷ lệ hài lòng"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
