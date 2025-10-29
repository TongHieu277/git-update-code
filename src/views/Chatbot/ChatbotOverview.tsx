'use client';

import {
  getChatbotSummary,
  getConversationChart,
  getRateLineChart,
  getRatePieChart,
  getConversations,
  chatbotDashboardSelector,
} from '@/api/chatbot-dashboard';
import { useBotFilter } from '@/context/BotFilterContext';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { useChatbotPageTitle } from '@/hooks/useChatbotPageTitle';
import { Card, Typography } from 'antd';
import { Activity, Clock, MessageSquare } from 'lucide-react';
import { useEffect } from 'react';
import { BotPerformance } from './charts/BotPerformance';
import { ConversationChart } from './charts/ConversationChart';
import { SatisfactionChart } from './charts/SatisfactionChart';
import { TopQuestionsChart } from './charts/TopQuestionsChart';
import StatsCards from './StatsCards';

const { Text } = Typography;

function ChatbotOverviewContent() {
  const dispatch = useAppDispatch();
  const { selectedBot } = useBotFilter();
  const { resGetConversations, pendingGetConversations } = useAppSelector(chatbotDashboardSelector);

  useEffect(() => {
    const apiParams = selectedBot === 'all' ? {} : { chatbotId: Number(selectedBot) };

    dispatch(getRatePieChart(apiParams));
    dispatch(getRateLineChart(apiParams));
    dispatch(getChatbotSummary(apiParams));
    dispatch(getConversationChart(apiParams));
    dispatch(getConversations({ page: 0, size: 5 }));
  }, [dispatch, selectedBot]);

  const calculateTimeAgo = (updatedAt: string) => {
    const now = new Date();
    const updated = new Date(updatedAt);
    const diffMs = now.getTime() - updated.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 60) {
      return `${diffMins} phút trước`;
    } else if (diffMins < 1440) {
      const hours = Math.floor(diffMins / 60);
      return `${hours} giờ trước`;
    } else {
      const days = Math.floor(diffMins / (60 * 24));
      return `${days} ngày trước`;
    }
  };

  const activityData =
    resGetConversations?.data?.map((conversation, index) => ({
      id: conversation.id || index,
      type: 'success',
      icon: <MessageSquare size={16} />,
      title: `Bot "${conversation.chatbotName || 'Bot hỗ trợ'}" đã xử lý hội thoại`,
      time: calculateTimeAgo(conversation.updatedAt),
      description: conversation.lastMessage || conversation.title || 'Hội thoại với khách hàng',
    })) || [];

  return (
    <div className="p-6 bg-white">
      <StatsCards />

      <div className="grid gap-4 mt-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="p-6 bg-white rounded-lg shadow lg:col-span-4">
          <h3 className="mb-4 text-lg font-medium">Lượng hội thoại</h3>
          <ConversationChart />
        </div>
        <div className="p-6 bg-white rounded-lg shadow lg:col-span-3">
          <h3 className="mb-4 text-lg font-medium">Hiệu suất Bot</h3>
          <BotPerformance />
        </div>
      </div>

      <div className="grid gap-4 mt-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="p-6 bg-white rounded-lg shadow lg:col-span-4">
          <h3 className="mb-4 text-lg font-medium">Tỷ lệ hài lòng</h3>
          <SatisfactionChart />
        </div>
        <div className="p-6 bg-white rounded-lg shadow lg:col-span-3">
          <h3 className="mb-4 text-lg font-medium">Câu hỏi phổ biến</h3>
          <TopQuestionsChart />
        </div>
      </div>

      <Card
        className="!mt-4"
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Activity size={20} className="text-green-600" />
            </div>
            <span className="text-lg font-semibold text-gray-800">Hoạt động gần đây</span>
          </div>
        }
      >
        <div className="">
          {pendingGetConversations ? (
            <div className="text-center text-gray-500">Đang tải dữ liệu...</div>
          ) : activityData.length > 0 ? (
            activityData.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-4 py-2 rounded-xl hover:bg-gray-50 transition-all duration-200 group"
              >
                <div
                  className={`p-2 rounded-full shadow-sm ${
                    activity.type === 'success'
                      ? 'bg-green-100'
                      : activity.type === 'info'
                      ? 'bg-blue-100'
                      : activity.type === 'warning'
                      ? 'bg-orange-100'
                      : 'bg-gray-100'
                  }`}
                >
                  <div
                    className={
                      activity.type === 'success'
                        ? 'text-green-600'
                        : activity.type === 'info'
                        ? 'text-blue-600'
                        : activity.type === 'warning'
                        ? 'text-orange-600'
                        : 'text-gray-600'
                    }
                  >
                    {activity.icon}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <Text strong className="text-gray-900 group-hover:text-gray-800 transition-colors">
                      {activity.title}
                    </Text>
                    <div className="flex items-center gap-1 text-gray-500 text-xs">
                      <Clock size={12} />
                      <span>{activity.time}</span>
                    </div>
                  </div>
                  <div className="max-w-[400px] overflow-hidden">
                    <Text ellipsis className="text-sm text-gray-600 leading-relaxed">
                      {activity.description}
                    </Text>
                  </div>

                  <div
                    className={`mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      activity.type === 'success'
                        ? 'bg-green-50 text-green-700'
                        : activity.type === 'info'
                        ? 'bg-blue-50 text-blue-700'
                        : activity.type === 'warning'
                        ? 'bg-orange-50 text-orange-700'
                        : 'bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        activity.type === 'success'
                          ? 'bg-green-500'
                          : activity.type === 'info'
                          ? 'bg-blue-500'
                          : activity.type === 'warning'
                          ? 'bg-orange-500'
                          : 'bg-gray-500'
                      }`}
                    />
                    {activity.type === 'success'
                      ? 'Thành công'
                      : activity.type === 'info'
                      ? 'Thông tin'
                      : activity.type === 'warning'
                      ? 'Cảnh báo'
                      : 'Khác'}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500">Không có hoạt động gần đây</div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function ChatbotOverviewPage() {
  useChatbotPageTitle('Tổng quan', 'Xem tổng quan về hiệu suất chatbot của bạn.');

  return <ChatbotOverviewContent />;
}
