import { BaseRes } from '..';

export type GetChatbotDashboardReq = {
  chatbotId?: number;
};

export type GetRatePieChartRes = {
  veryGoodRate: number;
  goodRate: number;
  midRate: number;
  badRate: number;
};

export type GetRateLineChartRes = {
  date: string;
  value: number;
};

export type GetChatbotAllReq = {
  type: number;
  chatbotId?: number;
};

export type GetAllChatbotRes = {
  id: number;
  code: string;
  name: string;
  description: string;
  prompt: string;
  note: string;
  userId: number;
  type: string;
  autoReply: boolean;
  numConversations: number;
  rate: number;
};

export type GetChatbotSummaryRes = {
  totalChats: number;
  totalChatbots: number;
  totalUsers: number;
  goodRate: number;
};

export type GetConversationChartRes = {
  date: string;
  value: number;
};

export type GetConversationsReq = {
  chatbotId?: number;
  page: number;
  size?: number;
  tag?: number;
  keyword?: string;
  tags?: number[];
};

export type GetConversationsRes = {
  id: number;
  title: string;
  userId: number | null;
  promptId: number | null;
  workspaceId: number | null;
  workspaceGroupId: number | null;
  type: number;
  emailCustomer: string;
  source: number;
  summarized: string;
  senderId: string | null;
  groupId: string | null;
  ratingContent: string;
  rate: number;
  autoReply: number;
  tag: number;
  note: string | null;
  updatedAt: string;
  chatBotId: number;
  chatbotName: string;
  lastMessage: string;
};

export type ChatbotDashboardInitialState = {
  pendingGetRatePieChart?: boolean;
  resGetRatePieChart?: BaseRes<GetRatePieChartRes>;
  errGetRatePieChart?: boolean;

  pendingGetRateLineChart?: boolean;
  resGetRateLineChart?: BaseRes<GetRateLineChartRes[]>;
  errGetRateLineChart?: boolean;

  pendingGetAllChatbot?: boolean;
  resGetAllChatbot?: BaseRes<GetAllChatbotRes[]>;
  errGetAllChatbot?: boolean;

  pendingGetChatbotSummary?: boolean;
  resGetChatbotSummary?: BaseRes<GetChatbotSummaryRes>;
  errGetChatbotSummary?: boolean;

  pendingGetConversationChart?: boolean;
  resGetConversationChart?: BaseRes<GetConversationChartRes[]>;
  errGetConversationChart?: boolean;

  pendingGetConversations?: boolean;
  resGetConversations?: BaseRes<GetConversationsRes[]>;
  errGetConversations?: boolean;
};
