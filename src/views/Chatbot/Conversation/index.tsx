'use client';

import { Button, Col, Empty, Row, Typography } from 'antd';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { chatbotDashboardSelector, getConversations } from '@/api/chatbot-dashboard';
import { useBotFilter } from '@/context/BotFilterContext';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { useChatbotPageTitle } from '@/hooks/useChatbotPageTitle';
import { GetConversationsReq, GetConversationsRes } from '@/types/api/chatbot-dashboard';
import { ConversationDetail, ConversationFilters, ConversationList } from './components';
import { useConversationFilters, useResponsive } from './hooks';

const { Text, Title } = Typography;

export default function ConversationPage() {
  useChatbotPageTitle('Hội thoại', 'Quản lý và xem lại tất cả các cuộc hội thoại của chatbot với người dùng.');
  const dispatch = useAppDispatch();
  const { selectedBot } = useBotFilter();
  const [selectedConversation, setSelectedConversation] = useState<GetConversationsRes | null>(null);
  const [filterParams, setFilterParams] = useState<Partial<GetConversationsReq>>({});
  const [localConversations, setLocalConversations] = useState<GetConversationsRes[]>([]);
  const { resGetConversations, pendingGetConversations } = useAppSelector(chatbotDashboardSelector);

  const conversations = useMemo(() => {
    if (resGetConversations?.data) {
      return resGetConversations.data;
    }
    return [];
  }, [resGetConversations]);

  useEffect(() => {
    if (conversations.length > 0) {
      setLocalConversations(conversations);
      setSelectedConversation(conversations[0]);
    }
  }, [conversations]);

  const { filteredConversations, allTags, handleSearch, handleStatusFilter, handleTagsFilter } = useConversationFilters(
    { conversations: localConversations },
  );

  useEffect(() => {
    setLocalConversations([]);
    setSelectedConversation(null);

    const timeoutId = setTimeout(() => {
      const apiParams: GetConversationsReq = {
        page: 0,
        size: 50,
        ...filterParams,
        ...(selectedBot !== 'all' && { chatbotId: Number(selectedBot) }),
      };
      dispatch(getConversations(apiParams));
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [dispatch, selectedBot, filterParams]);

  const handleFilterChange = useCallback((newFilters: Partial<GetConversationsReq>) => {
    setFilterParams((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const handleMessageSent = useCallback(() => {
    const apiParams: GetConversationsReq = {
      page: 0,
      size: 50,
      ...filterParams,
      ...(selectedBot !== 'all' && { chatbotId: Number(selectedBot) }),
    };
    dispatch(getConversations(apiParams));
  }, [dispatch, selectedBot, filterParams]);

  const handleUpdateLastMessage = useCallback(
    (conversationId: number, newMessage: string) => {
      setLocalConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId ? { ...conv, lastMessage: newMessage, updatedAt: new Date().toISOString() } : conv,
        ),
      );

      if (selectedConversation?.id === conversationId) {
        setSelectedConversation((prev) =>
          prev ? { ...prev, lastMessage: newMessage, updatedAt: new Date().toISOString() } : prev,
        );
      }
    },
    [selectedConversation?.id],
  );

  const {
    isMobile,
    isMobileDetailView,
    handleSelectConversation: handleMobileSelect,
    handleBackToList,
  } = useResponsive();

  const handleSelectConversation = useCallback(
    (conversation: GetConversationsRes) => {
      setSelectedConversation(conversation);
      handleMobileSelect();
    },
    [handleMobileSelect],
  );

  const handleBackToListAndClear = useCallback(() => {
    setSelectedConversation(null);
    handleBackToList();
  }, [handleBackToList]);

  return (
    <div className="h-full bg-white px-6 pt-6">
      <Row gutter={18}>
        <Col
          xs={isMobileDetailView ? 0 : 24}
          md={isMobileDetailView ? 0 : 24}
          lg={7}
          className={`h-full ${isMobileDetailView ? 'hidden' : ''}`}
        >
          <div className="h-full rounded-none border-r border-gray-200">
            <ConversationFilters
              onSearch={handleSearch}
              onStatusChange={handleStatusFilter}
              onTagsChange={handleTagsFilter}
              onApiFilterChange={handleFilterChange}
              allTags={allTags}
            />
            <ConversationList
              conversations={filteredConversations}
              onSelectConversation={handleSelectConversation}
              selectedConversationId={selectedConversation?.id || null}
              loading={pendingGetConversations}
            />
          </div>
        </Col>

        <Col
          xs={isMobileDetailView ? 24 : 0}
          md={isMobileDetailView ? 24 : selectedConversation ? 24 : 0}
          lg={17}
          className={`h-full ${!selectedConversation && !isMobileDetailView ? 'hidden lg:block' : ''}`}
        >
          <div className="h-full rounded-none">
            {selectedConversation ? (
              <>
                {isMobile && (
                  <div className="p-4 border-b border-gray-200">
                    <Button icon={<ArrowLeft size={16} />} onClick={handleBackToListAndClear} type="text">
                      Quay lại danh sách
                    </Button>
                  </div>
                )}
                <ConversationDetail
                  conversation={selectedConversation}
                  onMessageSent={handleMessageSent}
                  onUpdateLastMessage={handleUpdateLastMessage}
                />
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <Empty
                  description={
                    <div className="text-center">
                      <Title level={4}>Chọn một cuộc hội thoại</Title>
                      <Text type="secondary">Chọn một cuộc hội thoại từ danh sách bên trái để xem chi tiết</Text>
                    </div>
                  }
                  image={<MessageCircle size={64} className="text-gray-300" />}
                />
              </div>
            )}
          </div>
        </Col>
      </Row>
    </div>
  );
}
