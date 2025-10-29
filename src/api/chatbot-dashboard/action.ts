import axiosInstance from '@/config/api';
import { BaseRes } from '@/types/api';
import {
  GetAllChatbotRes,
  GetChatbotAllReq,
  GetChatbotDashboardReq,
  GetChatbotSummaryRes,
  GetConversationChartRes,
  GetConversationsReq,
  GetConversationsRes,
  GetRateLineChartRes,
  GetRatePieChartRes,
} from '@/types/api/chatbot-dashboard';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const getRatePieChart = createMyOwnAsyncThunk<BaseRes<GetRatePieChartRes>, GetChatbotDashboardReq>(
  'chat-bot/rate-pie-chart',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/chat-bot/rate-pie-chart${generateRequestParams(req)}`);
    return data;
  },
);

export const getRateLineChart = createMyOwnAsyncThunk<BaseRes<GetRateLineChartRes[]>, GetChatbotDashboardReq>(
  'chat-bot/rate-line-chart',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/chat-bot/rate-line-chart${generateRequestParams(req)}`);
    return data;
  },
);

export const getAllChatbot = createMyOwnAsyncThunk<BaseRes<GetAllChatbotRes[]>, GetChatbotAllReq>(
  'chat-bot/get-all',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/chat-bot/get-all${generateRequestParams(req)}`);
    return data;
  },
);

export const getChatbotSummary = createMyOwnAsyncThunk<BaseRes<GetChatbotSummaryRes>, GetChatbotDashboardReq>(
  'chat-bot/dashboard-summary',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/chat-bot/dashboard-summary${generateRequestParams(req)}`);
    return data;
  },
);

export const getConversationChart = createMyOwnAsyncThunk<BaseRes<GetConversationChartRes[]>, GetChatbotDashboardReq>(
  'chat-bot/conversation-chart',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/chat-bot/conversation-chart${generateRequestParams(req)}`);
    return data;
  },
);

export const getConversations = createMyOwnAsyncThunk<BaseRes<GetConversationsRes[]>, GetConversationsReq>(
  'chat-bot/conversations',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/chat-bot/conversations${generateRequestParams(req)}`);
    return data;
  },
);
