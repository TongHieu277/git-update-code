import { ChatbotDashboardInitialState } from '@/types/api/chatbot-dashboard';
import { handleApiError } from '@/utils';
import { createReducer } from '@reduxjs/toolkit';
import {
  getRatePieChart,
  getRateLineChart,
  getAllChatbot,
  getChatbotSummary,
  getConversationChart,
  getConversations,
} from './action';

export const chatbotDashboardReducer = createReducer({} as ChatbotDashboardInitialState, (builder) => {
  builder
    // Get Rate Pie Chart
    .addCase(getRatePieChart.pending, (state) => {
      state.pendingGetRatePieChart = true;
      state.resGetRatePieChart = undefined;
      state.errGetRatePieChart = false;
    })
    .addCase(getRatePieChart.fulfilled, (state, { payload }) => {
      state.resGetRatePieChart = payload;
      state.pendingGetRatePieChart = false;
      state.errGetRatePieChart = false;
    })
    .addCase(getRatePieChart.rejected, (state, { payload }) => {
      state.pendingGetRatePieChart = false;
      state.resGetRatePieChart = undefined;
      state.errGetRatePieChart = true;
      handleApiError(payload);
    })

    // Get Rate Line Chart
    .addCase(getRateLineChart.pending, (state) => {
      state.pendingGetRateLineChart = true;
      state.resGetRateLineChart = undefined;
      state.errGetRateLineChart = false;
    })
    .addCase(getRateLineChart.fulfilled, (state, { payload }) => {
      state.resGetRateLineChart = payload;
      state.pendingGetRateLineChart = false;
      state.errGetRateLineChart = false;
    })
    .addCase(getRateLineChart.rejected, (state, { payload }) => {
      state.pendingGetRateLineChart = false;
      state.resGetRateLineChart = undefined;
      state.errGetRateLineChart = true;
      handleApiError(payload);
    })

    // Get All Chatbot
    .addCase(getAllChatbot.pending, (state) => {
      state.pendingGetAllChatbot = true;
      state.resGetAllChatbot = undefined;
      state.errGetAllChatbot = false;
    })
    .addCase(getAllChatbot.fulfilled, (state, { payload }) => {
      state.resGetAllChatbot = payload;
      state.pendingGetAllChatbot = false;
      state.errGetAllChatbot = false;
    })
    .addCase(getAllChatbot.rejected, (state, { payload }) => {
      state.pendingGetAllChatbot = false;
      state.resGetAllChatbot = undefined;
      state.errGetAllChatbot = true;
      handleApiError(payload);
    })

    // Get Chatbot Summary
    .addCase(getChatbotSummary.pending, (state) => {
      state.pendingGetChatbotSummary = true;
      state.resGetChatbotSummary = undefined;
      state.errGetChatbotSummary = false;
    })
    .addCase(getChatbotSummary.fulfilled, (state, { payload }) => {
      state.resGetChatbotSummary = payload;
      state.pendingGetChatbotSummary = false;
      state.errGetChatbotSummary = false;
    })
    .addCase(getChatbotSummary.rejected, (state, { payload }) => {
      state.pendingGetChatbotSummary = false;
      state.resGetChatbotSummary = undefined;
      state.errGetChatbotSummary = true;
      handleApiError(payload);
    })

    // Get Conversation Chart
    .addCase(getConversationChart.pending, (state) => {
      state.pendingGetConversationChart = true;
      state.resGetConversationChart = undefined;
      state.errGetConversationChart = false;
    })
    .addCase(getConversationChart.fulfilled, (state, { payload }) => {
      state.resGetConversationChart = payload;
      state.pendingGetConversationChart = false;
      state.errGetConversationChart = false;
    })
    .addCase(getConversationChart.rejected, (state, { payload }) => {
      state.pendingGetConversationChart = false;
      state.resGetConversationChart = undefined;
      state.errGetConversationChart = true;
      handleApiError(payload);
    })

    // Get Conversations
    .addCase(getConversations.pending, (state) => {
      state.pendingGetConversations = true;
      state.resGetConversations = undefined;
      state.errGetConversations = false;
    })
    .addCase(getConversations.fulfilled, (state, { payload }) => {
      state.resGetConversations = payload;
      state.pendingGetConversations = false;
      state.errGetConversations = false;
    })
    .addCase(getConversations.rejected, (state, { payload }) => {
      state.pendingGetConversations = false;
      state.resGetConversations = undefined;
      state.errGetConversations = true;
      handleApiError(payload);
    });
});
