'use client';

import { chatbotDashboardSelector } from '@/api/chatbot-dashboard';
import { useAppSelector } from '@/hooks';
import { Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

export function BotPerformance() {
  const { resGetRatePieChart, pendingGetRatePieChart } = useAppSelector(chatbotDashboardSelector);

  const [data, setData] = useState([
    { name: 'Rất tốt', value: 0, color: '#22c55e' },
    { name: 'Tốt', value: 0, color: '#3b82f6' },
    { name: 'Trung bình', value: 0, color: '#eab308' },
    { name: 'Kém', value: 0, color: '#ef4444' },
  ]);

  useEffect(() => {
    if (resGetRatePieChart?.data) {
      setData([
        { name: 'Rất tốt', value: resGetRatePieChart.data.veryGoodRate || 0, color: '#22c55e' },
        { name: 'Tốt', value: resGetRatePieChart.data.goodRate || 0, color: '#3b82f6' },
        { name: 'Trung bình', value: resGetRatePieChart.data.midRate || 0, color: '#eab308' },
        { name: 'Kém', value: resGetRatePieChart.data.badRate || 0, color: '#ef4444' },
      ]);
    } else {
      // Giữ data mặc định khi không có dữ liệu từ API
      setData([
        { name: 'Rất tốt', value: 0, color: '#22c55e' },
        { name: 'Tốt', value: 0, color: '#3b82f6' },
        { name: 'Trung bình', value: 0, color: '#eab308' },
        { name: 'Kém', value: 0, color: '#ef4444' },
      ]);
    }
  }, [resGetRatePieChart]);

  return (
    <div className="flex flex-col items-center">
      <ResponsiveContainer width="100%" height={200}>
        {pendingGetRatePieChart ? (
          <div className="flex items-center justify-center h-full">
            <Spin />
          </div>
        ) : (
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: `1px solid #e4e4e7`,
                borderRadius: '6px',
                fontSize: '12px',
              }}
              formatter={(value) => [`${value}%`, 'Tỷ lệ']}
            />
          </PieChart>
        )}
      </ResponsiveContainer>
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-sm">
              {item.name}: {item.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
