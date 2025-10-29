'use client';

import { useBotFilter } from '@/context/BotFilterContext';
import { useEffect, useState } from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const topQuestionsData = {
  all: [
    { name: 'Giá sản phẩm', value: 35, color: '#3b82f6' },
    { name: 'Thông tin vận chuyển', value: 25, color: '#22c55e' },
    { name: 'Chính sách đổi trả', value: 20, color: '#eab308' },
    { name: 'Khuyến mãi', value: 15, color: '#ec4899' },
    { name: 'Khác', value: 5, color: '#64748b' },
  ],
  support: [
    { name: 'Chính sách đổi trả', value: 30, color: '#eab308' },
    { name: 'Thông tin vận chuyển', value: 28, color: '#22c55e' },
    { name: 'Trạng thái đơn hàng', value: 22, color: '#3b82f6' },
    { name: 'Khiếu nại', value: 15, color: '#ec4899' },
    { name: 'Khác', value: 5, color: '#64748b' },
  ],
  product: [
    { name: 'Giá sản phẩm', value: 40, color: '#3b82f6' },
    { name: 'So sánh sản phẩm', value: 25, color: '#22c55e' },
    { name: 'Khuyến mãi', value: 20, color: '#eab308' },
    { name: 'Tính năng sản phẩm', value: 10, color: '#ec4899' },
    { name: 'Khác', value: 5, color: '#64748b' },
  ],
  technical: [
    { name: 'Lỗi đăng nhập', value: 35, color: '#3b82f6' },
    { name: 'Cài đặt phần mềm', value: 25, color: '#22c55e' },
    { name: 'Lỗi kết nối', value: 20, color: '#eab308' },
    { name: 'Cập nhật hệ thống', value: 15, color: '#ec4899' },
    { name: 'Khác', value: 5, color: '#64748b' },
  ],
};

export function TopQuestionsChart() {
  const { selectedBot } = useBotFilter();
  const [data, setData] = useState(topQuestionsData.all);

  useEffect(() => {
    setData(topQuestionsData[selectedBot as keyof typeof topQuestionsData] || topQuestionsData.all);
  }, [selectedBot]);

  return (
    <div className="flex flex-col items-center">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
            label
          >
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
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
