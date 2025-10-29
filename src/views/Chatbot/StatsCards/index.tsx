import { chatbotDashboardSelector } from '@/api/chatbot-dashboard';
import { useAppSelector } from '@/hooks';
import { Card, Col, Row } from 'antd';
import { Bot, MessageSquare, Plus, Star, TrendingDown, TrendingUp, Zap } from 'lucide-react';
import React from 'react';

type ColorKey = 'blue' | 'green' | 'yellow' | 'purple';
type ColorConfig = {
  bg: string;
  fromGradient: string;
  toGradient: string;
  circle: string;
  text: string;
  textLight: string;
};

type CardData = {
  icon: React.ReactNode;
  color: ColorKey;
  value: number;
  label: string;
  trendIcon: React.ReactNode;
  trendValue: string;
  trendLabel: string;
};

export default function StatsCards() {
  const { resGetChatbotSummary } = useAppSelector(chatbotDashboardSelector);

  const colorMap: Record<ColorKey, ColorConfig> = {
    blue: {
      bg: 'bg-blue-500',
      fromGradient: 'from-blue-50',
      toGradient: 'to-blue-100',
      circle: 'bg-blue-200',
      text: 'text-blue-700',
      textLight: 'text-blue-600',
    },
    green: {
      bg: 'bg-green-500',
      fromGradient: 'from-green-50',
      toGradient: 'to-green-100',
      circle: 'bg-green-200',
      text: 'text-green-700',
      textLight: 'text-green-600',
    },
    yellow: {
      bg: 'bg-yellow-500',
      fromGradient: 'from-yellow-50',
      toGradient: 'to-yellow-100',
      circle: 'bg-yellow-200',
      text: 'text-yellow-700',
      textLight: 'text-yellow-600',
    },
    purple: {
      bg: 'bg-purple-500',
      fromGradient: 'from-purple-50',
      toGradient: 'to-purple-100',
      circle: 'bg-purple-200',
      text: 'text-purple-700',
      textLight: 'text-purple-600',
    },
  };

  const cardData: CardData[] = [
    {
      icon: <MessageSquare size={20} className="text-white" />,
      color: 'blue',
      value: resGetChatbotSummary?.data?.totalChats || 0,
      label: 'Tổng hội thoại',
      trendIcon: <TrendingUp size={12} />,
      trendValue: '+12%',
      trendLabel: 'từ tháng trước',
    },
    {
      icon: <Bot size={20} className="text-white" />,
      color: 'green',
      value: resGetChatbotSummary?.data?.totalChatbots || 0,
      label: 'Bot hoạt động',
      trendIcon: <Plus size={12} />,
      trendValue: '+2',
      trendLabel: 'bot mới',
    },
    {
      icon: <Star size={20} className="text-white" />,
      color: 'yellow',
      value: resGetChatbotSummary?.data?.goodRate || 0,
      label: 'Độ hài lòng',
      trendIcon: <TrendingUp size={12} />,
      trendValue: '+3%',
      trendLabel: 'từ tuần trước',
    },
    {
      icon: <Zap size={20} className="text-white" />,
      color: 'purple',
      value: resGetChatbotSummary?.data?.totalUsers || 0,
      label: 'Người dùng hoạt động',
      trendIcon: <TrendingDown size={12} />,
      trendValue: '-0.3s',
      trendLabel: 'cải thiện',
    },
  ];

  const DashboardCard = ({ icon, color, value, label, trendIcon, trendValue, trendLabel }: CardData) => {
    const colors = colorMap[color];
    return (
      <Col xs={24} sm={12} lg={6}>
        <Card className={`${colors.fromGradient} ${colors.toGradient} overflow-hidden`}>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 ${colors.bg} rounded-xl shadow-md`}>{icon}</div>
              <div className="text-right">
                <div className={`text-2xl font-bold ${colors.text}`}>{value}</div>
                <div className={`text-sm ${colors.textLight} font-medium`}>{label}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full">
                {trendIcon}
                <span className="font-medium">{trendValue}</span>
              </div>
              <span className="text-gray-600">{trendLabel}</span>
            </div>
            <div
              className={`absolute top-0 right-0 w-20 h-20 ${colors.circle} rounded-full opacity-20 -mr-10 -mt-10`}
            />
          </div>
        </Card>
      </Col>
    );
  };
  return (
    <Row gutter={[16, 16]}>
      {cardData.map((card, index) => (
        <DashboardCard key={index} {...card} />
      ))}
    </Row>
  );
}
