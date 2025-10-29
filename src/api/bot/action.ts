/* eslint-disable @typescript-eslint/no-explicit-any */

import type { BaseRes } from '@/types/api';
import type {
  CreateWorkflowReq,
  CreateWorkflowRes,
  DetailStoreRequest,
  GetPagesFacebookResponse,
  GetUserInforFacebookResponse,
  GetUserInforZaloResponse,
  OverviewChatbotReq,
  OverviewChatBotRes,
  OverviewRes,
  SetPagesFacebookRequest,
  UpdateStoreRequest,
} from '@/types/api/bot';

import axiosInstance from '@/config/api';
import { generateRequestParams } from '@/utils';
import { createAction } from '@reduxjs/toolkit';
import { createMyOwnAsyncThunk } from '..';

export const createWorkflow = createMyOwnAsyncThunk<BaseRes<CreateWorkflowRes>, CreateWorkflowReq>(
  'bot/create-work-flow',
  async (req) => {
    const { data } = await axiosInstance.post('v1/workflow/create', req);
    return data;
  },
);

export const getWorkflowByChatbot = createMyOwnAsyncThunk<BaseRes<CreateWorkflowRes[]>, { chatbotId: number }>(
  'bot/get-work-flow',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/workflow/get-workflow-by-chatbot${generateRequestParams(req)}`);
    return data;
  },
);

export const getDetailWorkflow = createMyOwnAsyncThunk<BaseRes<CreateWorkflowRes>, { code: string }>(
  'bot/get-detail-work-flow',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/workflow/get-detail/${req.code}`);
    return data;
  },
);

export const getUserInforFacebook = createMyOwnAsyncThunk<BaseRes<GetUserInforFacebookResponse>, { botId?: number }>(
  'bot/get-user-info',
  async () => {
    const { data } = await axiosInstance.get('v1/facebook/get-user-info');

    return data;
  },
);

export const getUserInforTikTok = createMyOwnAsyncThunk<BaseRes<GetUserInforFacebookResponse>, { botId?: number }>(
  'bot/get-tiktok-info',
  async () => {
    const { data } = await axiosInstance.get('v1/tiktok/get-user-info');

    return data;
  },
);

export const getPagesFacebook = createMyOwnAsyncThunk<BaseRes<GetPagesFacebookResponse>, undefined>(
  'bot/get-pages',
  async () => {
    const { data } = await axiosInstance.get('v1/facebook/get-pages');

    return data;
  },
);

export const setPageFacebookForBot = createMyOwnAsyncThunk<BaseRes<GetPagesFacebookResponse>, SetPagesFacebookRequest>(
  'bot/set-page-for-bot',
  async (req) => {
    const { data } = await axiosInstance.post('v1/facebook/set-page-for-bot', req);

    return data;
  },
);

export const getPageFacebookForBot = createMyOwnAsyncThunk<any, { botId: number }>(
  'bot/get-page-for-bot',
  async ({ botId }) => {
    const { data } = await axiosInstance.get(`v1/facebook/get-pages-of-bot?botId=${botId}`);

    return data;
  },
);
export const getUserInforZalo = createMyOwnAsyncThunk<BaseRes<GetUserInforZaloResponse>, { botId: number }>(
  'chat/get_url_login_zalo',
  async ({ botId }) => {
    const { data } = await axiosInstance.get(`v1/zalo/get-user-info?botId=${botId}`);

    return data;
  },
);

export const getDeleteZalo = createMyOwnAsyncThunk<BaseRes<GetUserInforZaloResponse>, { id: number }>(
  'chat/get_delete_zalo',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/zalo/delete`, req);

    return data;
  },
);

export const getDeleteFacebook = createMyOwnAsyncThunk<BaseRes<GetUserInforZaloResponse>, { id: number }>(
  'chat/get_delete_facebook',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/facebook/delete`, req);

    return data;
  },
);

export const getDetailStore = createMyOwnAsyncThunk<BaseRes<any>, DetailStoreRequest>(
  'bot/get_detail_store',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/upload-file/get-detail-store/${req.code}/${req.id}`);

    return data;
  },
);

export const updateStore = createMyOwnAsyncThunk<BaseRes<any>, UpdateStoreRequest>('bot/update_store', async (req) => {
  const { data } = await axiosInstance.post(`v1/upload-file/update-store`, req);

  return data;
});

export const getOverview = createMyOwnAsyncThunk<BaseRes<OverviewRes>, OverviewChatbotReq>(
  'bot/overview-overview',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/chat-bot/overview${generateRequestParams(req)}`);

    return data;
  },
);

export const overviewChatBot = createMyOwnAsyncThunk<BaseRes<OverviewChatBotRes[]>, OverviewChatbotReq>(
  'bot/overview-chat-bot',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/chat-bot/overview-chart${generateRequestParams(req)}`);

    return data;
  },
);

export const resetGetInfoFacebook = createAction<undefined>('chat-bot/reset-info-facebook');
