'use client';

import { GetConversationsRes } from '@/types/api/chatbot-dashboard';
import { Avatar, Badge, Empty, Spin, Tag } from 'antd';
import { User } from 'lucide-react';
import { memo, useMemo } from 'react';

interface ConversationListProps {
  conversations: GetConversationsRes[];
  onSelectConversation: (conversation: GetConversationsRes) => void;
  selectedConversationId: number | null;
  loading?: boolean;
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
};

const getTagName = (tagNumber: number) => {
  const ETag = [
    { value: 0, label: 'Chưa cần xử lý' },
    { value: 1, label: 'Cần xử lý gấp' },
    { value: 2, label: 'Hoàn thành' },
  ] as const;

  const tagItem = ETag.find((item) => item.value === tagNumber);
  return tagItem ? tagItem.label : `Tag ${tagNumber}`;
};

const ConversationListComponent: React.FC<ConversationListProps> = ({
  conversations,
  onSelectConversation,
  selectedConversationId,
  loading = false,
}) => {
  const processedConversations = useMemo(() => {
    return conversations.map((conversation) => ({
      ...conversation,
      userName: conversation.title || '-',
      botName: conversation.chatbotName || 'Bot hỗ trợ',
      tagName: conversation.tag !== undefined && conversation.tag !== null ? getTagName(conversation.tag) : null,
      formattedDate: formatDate(conversation.updatedAt),
      lastMessage: conversation.lastMessage || 'Không có tin nhắn',
      isActive: conversation.updatedAt === conversation.updatedAt,
    }));
  }, [conversations]);

  return (
    <div className="mt-2">
      <p className="text-sm pb-2 text-gray-500 font-semibold">{conversations.length} cuộc hội thoại</p>

      <Spin spinning={loading}>
        {conversations.length === 0 && !loading ? (
          <Empty description="Không tìm thấy cuộc hội thoại nào" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <div className="space-y-2 h-[68vh] overflow-auto">
            {processedConversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`cursor-pointer transition-all duration-200 p-2 rounded-md  ${
                  selectedConversationId === conversation.id ? 'bg-gray-100' : 'hover:bg-gray-100'
                }`}
                onClick={() => onSelectConversation(conversation)}
              >
                <div className="flex items-start gap-2">
                  <Avatar size={30} icon={<User size={16} />} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm truncate">{conversation.userName}</span>
                      <p className="text-xs text-gray-500 ml-2 flex-shrink-0">{conversation.formattedDate}</p>
                    </div>

                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500 truncate">{conversation.botName}</span>
                      </div>
                      <Badge size="small" status={conversation.isActive ? 'processing' : 'default'} />
                    </div>

                    <p className="text-xs text-gray-600 w-[280px] mb-2 truncate" title={conversation.lastMessage}>
                      {conversation.lastMessage}
                    </p>

                    {conversation.tagName && (
                      <div className="flex flex-wrap gap-1">
                        <Tag className="!rounded-xl font-semibold !text-[9px]" color="green">
                          {conversation.tagName}
                        </Tag>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Spin>
    </div>
  );
};

export const ConversationList = memo(ConversationListComponent);
