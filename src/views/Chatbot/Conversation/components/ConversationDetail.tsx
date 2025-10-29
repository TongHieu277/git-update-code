/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {
  addAssistantItem,
  chatSelector,
  chatWithChatGPTSummary,
  getAllConversations,
  resetAllConversations,
  updateConversationAutoRep,
} from '@/api/chat';
import logoSia from '@/assets/icons/brain_logo_white.svg';
import {
  KEY_CAKEAI_CHAT,
  NEXT_PUBLIC_BASE_URL_SOCKET,
  TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07,
} from '@/config/constants';
import { TypeApi } from '@/config/enum';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { GetConversationsRes } from '@/types/api/chatbot-dashboard';
import { Avatar, Button, Drawer, Dropdown, Input, MenuProps, Rate, Spin, Switch, Tag, Typography } from 'antd';
import { createHash } from 'crypto';
import dayjs from 'dayjs';
import {
  Bot,
  Clock,
  FileText,
  MessageCircle,
  MoreVertical,
  Paperclip,
  RefreshCcw,
  Send,
  Star,
  User,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { io } from 'socket.io-client';

const { Text } = Typography;

interface ConversationDetailProps {
  conversation: GetConversationsRes;
  onMessageSent?: () => void;
  onUpdateLastMessage?: (conversationId: number, newMessage: string) => void;
}

const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const formatRatingContent = (content: string) => {
  if (!content) return content;

  return (
    content
      // Handle Markdown headings (#, ##, ###, etc.)
      .replace(/^(#{1,6})\s+(.+)$/gm, (match, hashes, text) => {
        const level = hashes.length; // Number of # determines heading level
        return `<h${level} class="font-semibold text-gray-800">${text}</h${level}>`;
      })
      // Handle bold text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Handle list items
      .replace(/^- /gm, '• ')
      // Handle newlines
      .replace(/\n/g, '<br/>')
      // Normalize double newlines
      .replace(/<br\/><br\/>/g, '<br/><br/>')
  );
};

const formatSummaryContent = (content: string) => {
  if (!content) return content;

  return content
    .replace(/^([^:]+:)$/gm, '<h4 class="font-semibold text-gray-800">$1</h4>')
    .replace(/^- /gm, '• ')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>')
    .replace(/<br\/><br\/>/g, '<br/><br/>')
    .replace(
      /Tóm tắt nội dung chính:/g,
      '<h4 class="font-semibold text-blue-600 mt-4 mb-2">📋 Tóm tắt nội dung chính:</h4>',
    )
    .replace(/Thông tin liên hệ:/g, '<h4 class="font-semibold text-green-600 mt-4 mb-2">📞 Thông tin liên hệ:</h4>')
    .replace(
      /Nếu bạn có câu hỏi khác/g,
      '<div class="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400"><p class="text-blue-700 text-sm">💡 Nếu bạn có câu hỏi khác',
    );
};

export const ConversationDetail: React.FC<ConversationDetailProps> = ({
  conversation,
  onMessageSent,
  onUpdateLastMessage,
}) => {
  const dispatch = useAppDispatch();
  const translation = useTranslations('TrainBot');
  const [newMessage, setNewMessage] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState<'rating' | 'summary' | null>(null);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [localMessages, setLocalMessages] = useState<any[]>([]);
  const [valueTyping, setValueTyping] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);
  const debouncedMessage = useDebounce(inputValue, 300);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<any>(null);
  const { responseGetAllConversations, pendingNewConversation } = useAppSelector(chatSelector);

  useEffect(() => {
    setNewMessage(debouncedMessage);
  }, [debouncedMessage]);

  const handleShowConversation = useCallback(
    (id: number) => {
      dispatch(resetAllConversations());
      const hash = createHash('sha256')
        .update(id + KEY_CAKEAI_CHAT)
        .digest('hex');

      dispatch(
        getAllConversations({
          hash,
          page: 0,
          chatId: id,
          typeApi: TypeApi.GET_NEW,
        }),
      );
    },
    [dispatch],
  );

  useEffect(() => {
    if (conversation?.id) {
      handleShowConversation(conversation.id);
    }
  }, [conversation.id, handleShowConversation]);

  useEffect(() => {
    if (responseGetAllConversations?.items) {
      setLocalMessages(responseGetAllConversations.items);
    }
  }, [responseGetAllConversations?.items]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [localMessages]);

  const getTagName = (tagNumber: number) => {
    const ETag = [
      { value: 0, label: 'Chưa cần xử lý' },
      { value: 1, label: 'Cần xử lý gấp' },
      { value: 2, label: 'Hoàn thành' },
    ] as const;

    const tagItem = ETag.find((item) => item.value === tagNumber);
    return tagItem ? tagItem.label : `Tag ${tagNumber}`;
  };

  const calculateDuration = (startTime: string, endTime: string) => {
    if (startTime === endTime) return 'Đang diễn ra';

    const start = new Date(startTime);
    const end = new Date(endTime);
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 60) {
      return `${diffMins} phút`;
    } else {
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      return `${hours}h ${mins}m`;
    }
  };

  const isActive = conversation.updatedAt === conversation.updatedAt;

  const handleSendMessage = useCallback(() => {
    const messageContent = newMessage.trim();
    if (messageContent && conversation?.id) {
      const contentBase64 = Buffer.from(messageContent, 'utf8').toString('base64').replaceAll(' ', '+');

      const dataString = contentBase64 + conversation.id + KEY_CAKEAI_CHAT;
      const hash = createHash('sha256').update(dataString).digest('hex');

      const optimisticMessage = {
        id: Date.now(),
        role: 'assistant',
        title: messageContent,
        createdAt: new Date().toISOString(),
        isOptimistic: true,
      };

      setLocalMessages((prev) => [...prev, optimisticMessage]);

      setNewMessage('');
      setInputValue('');

      dispatch(
        addAssistantItem({
          chatId: conversation.id,
          content: contentBase64,
          hash,
        }),
      )
        .unwrap()
        .then((data) => {
          if (data) {
            if (onUpdateLastMessage) {
              onUpdateLastMessage(conversation.id, messageContent);
            } else if (onMessageSent) {
              onMessageSent();
            }
          }
        })
        .catch(() => {
          setLocalMessages((prev) => prev.filter((msg) => msg.id !== optimisticMessage.id));
          setInputValue(messageContent);
          setNewMessage(messageContent);
        });
    }
  }, [newMessage, conversation.id, dispatch, onMessageSent, onUpdateLastMessage]);

  useEffect(() => {
    setAutoReplyEnabled(conversation.autoReply === 1);
  }, [conversation.autoReply]);

  const handleDrawerOpen = (type: 'rating' | 'summary') => {
    setDrawerType(type);
    setDrawerOpen(true);
    if (conversation) {
      if (type === 'summary') {
        if (conversation.summarized && conversation.summarized.trim() !== '') {
          setValueTyping(conversation.summarized);
          setLoadingSummary(false);
        } else {
          setValueTyping('');
          setLoadingSummary(true);
          dispatch(
            chatWithChatGPTSummary({
              content: translation('inbox_content_payload'),
              checksum: createHash('sha256')
                .update(`${translation('inbox_content_payload')}${process.env.NEXT_PUBLIC_AGENT_CHAT_KEY}`)
                .digest('hex'),
              chatId: conversation.id,
              type: 0,
            }),
          );
        }
      } else if (type === 'rating') {
        if (conversation.ratingContent && conversation.ratingContent.trim() !== '') {
          setValueTyping(conversation.ratingContent);
          setLoadingSummary(false);
        } else {
          setValueTyping('');
          setLoadingSummary(true);
          dispatch(
            chatWithChatGPTSummary({
              content: translation('inbox_content_payload_rating'),
              checksum: createHash('sha256')
                .update(`${translation('inbox_content_payload_rating')}${process.env.NEXT_PUBLIC_AGENT_CHAT_KEY}`)
                .digest('hex'),
              chatId: conversation.id,
              type: 1,
            }),
          );
        }
      }
    }
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    setDrawerType(null);
    setValueTyping('');
    setLoadingSummary(false);
  };

  const handleAutoReplyToggle = (checked: boolean) => {
    setAutoReplyEnabled(checked);
    dispatch(updateConversationAutoRep({ id: conversation?.id, autoReply: checked }));
  };

  const handleRefreshText = (type: string) => {
    if (conversation) {
      setValueTyping('');
      setLoadingSummary(true);
      if (type === 'summary') {
        dispatch(
          chatWithChatGPTSummary({
            content: translation('inbox_content_payload'),
            checksum: createHash('sha256')
              .update(`${translation('inbox_content_payload')}${process.env.NEXT_PUBLIC_AGENT_CHAT_KEY}`)
              .digest('hex'),
            chatId: conversation.id,
            type: 0,
          }),
        );
      } else if (type === 'rating') {
        dispatch(
          chatWithChatGPTSummary({
            content: translation('inbox_content_payload_rating'),
            checksum: createHash('sha256')
              .update(`${translation('inbox_content_payload_rating')}${process.env.NEXT_PUBLIC_AGENT_CHAT_KEY}`)
              .digest('hex'),
            chatId: conversation.id,
            type: 1,
          }),
        );
      }
    }
  };

  useEffect(() => {
    if (conversation && drawerType) {
      socketRef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);

      socketRef.current?.on(`summary-message-${conversation.id}`, (res: any) => {
        if (res.data.message !== '[DONE]') {
          setLoadingSummary(true);
          setValueTyping((prev) => prev + res.data.message);
        } else {
          setLoadingSummary(false);
        }
      });

      return () => {
        socketRef.current?.removeAllListeners(`summary-message-${conversation.id}`);
        socketRef.current?.disconnect();
      };
    }
  }, [conversation, drawerType]);

  const actionItems: MenuProps['items'] = [
    {
      key: 'rating',
      icon: <Star size={16} />,
      label: 'Đánh giá',
      onClick: () => handleDrawerOpen('rating'),
    },
    {
      key: 'summary',
      icon: <FileText size={16} />,
      label: 'Tóm tắt',
      onClick: () => handleDrawerOpen('summary'),
    },
  ];

  return (
    <div className="h-full flex flex-col relative">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar
                className="!bg-gradient-to-r from-[#029597] !font-bold to-[#067AC6]"
                size={48}
                icon={<User size={24} />}
              />
              <div
                className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                  isActive ? 'bg-green-500' : 'bg-gray-400'
                }`}
              />
            </div>

            <div>
              <h2 className="mb-1">{conversation.title}</h2>

              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock size={16} />
                  <span>{calculateDuration(conversation.updatedAt, conversation.updatedAt)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Bot size={16} />
                  <span>{conversation.chatbotName || 'Bot hỗ trợ'}</span>
                </div>
                {conversation.rate && (
                  <div className="flex items-center gap-1">
                    <Rate className="!text-xs" disabled defaultValue={conversation.rate} />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <div className="flex items-center gap-2 w-full">
              <span>Trả lời tự động</span>
              <Switch
                size="default"
                checked={autoReplyEnabled}
                onChange={(checked) => handleAutoReplyToggle(checked)}
              />
            </div>
            <Dropdown menu={{ items: actionItems }} placement="bottomRight">
              <Button type="text" icon={<MoreVertical size={16} />} />
            </Dropdown>
          </div>
        </div>

        {conversation.tag && (
          <div className="py-2 flex flex-wrap gap-1">
            <Tag className="!rounded-xl font-semibold !text-[9px]" color="blue">
              {getTagName(conversation.tag)}
            </Tag>
          </div>
        )}
      </div>

      <Spin spinning={pendingNewConversation}>
        <div className={`${autoReplyEnabled ? 'h-[70vh]' : 'h-[62vh]'} overflow-auto py-2`}>
          {localMessages && localMessages.length > 0 ? (
            localMessages.map((message, index) => {
              const isAssistant = message.role === 'assistant';
              const formatTime = (dateString: string) => {
                const date = new Date(dateString);
                return date.toLocaleTimeString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit',
                });
              };

              return (
                <div key={message.id || index} className={`flex gap-3 mb-4 ${isAssistant ? 'justify-end' : ''}`}>
                  {!isAssistant && <Avatar className="!rounded-lg" icon={<User size={30} />} size="large" />}
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      isAssistant ? 'bg-[#067AC6] text-white' : 'bg-gray-100 border'
                    }`}
                  >
                    <p
                      className={`leading-relaxed whitespace-pre-line ${
                        isAssistant ? '!text-white' : '!text-gray-900'
                      }`}
                    >
                      <ReactMarkdown
                        className="prose max-w-none"
                        components={{
                          code({ children, ...props }) {
                            return (
                              <code className="bg-gray-100 px-1 py-0.5 rounded" {...props}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {message.title}
                      </ReactMarkdown>
                    </p>
                    <div className="mt-2 text-xs opacity-70 flex items-center gap-1">
                      <Clock size={10} className={isAssistant ? 'text-white' : 'text-gray-500'} />
                      <span>{formatTime(message.createdAt || new Date().toISOString())}</span>
                    </div>
                  </div>
                  {isAssistant && (
                    <div className="bg-yellow-500 h-fit rounded-lg p-2 flex items-center">
                      <Image
                        src={logoSia}
                        alt="Bot Avatar"
                        width={32}
                        height={32}
                        className="rounded-full transform scale-x-[-1]"
                      />
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <MessageCircle size={48} className="mx-auto mb-2 opacity-50" />
                <p>Chưa có tin nhắn nào trong cuộc hội thoại này</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </Spin>
      {!autoReplyEnabled && (
        <div className="flex items-center gap-2 bg-gray-50 rounded-md p-2">
          <div className="flex-1">
            <Input
              prefix={<Button icon={<Paperclip size={18} />} type="text" />}
              suffix={<Text className="text-xs text-gray-400">{inputValue.length}/1000</Text>}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Nhập tin nhắn..."
              onPressEnter={(e) => {
                if (!e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
          </div>
          <Button
            className="!bg-gradient-to-r !w-20 !h-10 from-[#029597] !font-bold to-[#067AC6]"
            type="primary"
            icon={<Send size={18} />}
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
          />
        </div>
      )}

      <Drawer
        title={drawerType === 'rating' ? 'Đánh giá cuộc hội thoại' : 'Tóm tắt cuộc hội thoại'}
        placement="right"
        onClose={handleDrawerClose}
        open={drawerOpen}
        width={400}
      >
        {drawerType === 'rating' && (
          <div className="space-y-4">
            <div>
              <div className="text-lg font-medium">Chat với {conversation?.title}</div>
              <div className="flex justify-between items-center">
                <p>Email: {conversation?.emailCustomer}</p>
                <Button className="!border-none" onClick={() => handleRefreshText('rating')}>
                  <RefreshCcw strokeWidth={3} size={16} />
                </Button>
              </div>
              <div className="flex flex-col items-center justify-between">
                {conversation.rate && (
                  <div>
                    <Rate className="!text-xs" disabled defaultValue={conversation.rate} count={10} />
                    <span className="ml-2 text-gray-600">({conversation.rate}/10 sao)</span>
                  </div>
                )}
                <div className="opacity-50 text-end py-1 italic">
                  {dayjs(conversation?.updatedAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <Spin spinning={loadingSummary}>
                  <div
                    className="text-gray-700 leading-relaxed prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: valueTyping
                        ? formatRatingContent(valueTyping)
                        : conversation.ratingContent
                        ? formatRatingContent(conversation.ratingContent)
                        : 'Chưa có nội dung đánh giá từ khách hàng.',
                    }}
                  />
                </Spin>
              </div>
            </div>
          </div>
        )}

        {drawerType === 'summary' && (
          <div className="space-y-4">
            <div>
              <div className="text-lg font-medium">Chat với {conversation?.title}</div>
              <div className="flex justify-between items-center">
                <p className="">Email: {conversation?.emailCustomer}</p>
                <Button className="!border-none" onClick={() => handleRefreshText('summary')}>
                  <RefreshCcw strokeWidth={3} size={16} />
                </Button>
              </div>
              <div className="opacity-50 text-end py-1 italic">
                {dayjs(conversation?.updatedAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
              </div>
              <h4 className="font-semibold mb-2">Tóm tắt cuộc hội thoại:</h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <Spin spinning={loadingSummary}>
                  <div
                    className="text-gray-700 leading-relaxed prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: valueTyping ? formatSummaryContent(valueTyping) : 'Đang tạo tóm tắt...',
                    }}
                  />
                </Spin>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
