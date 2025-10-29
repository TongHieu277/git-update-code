import axiosInstance from '@/config/api';
import { BaseRes, IdReq } from '@/types/api';
import {
  CreateNewBotReq,
  CreateNewChatReq,
  CreateNewChatRes,
  CreateNewTypeBotReq,
  CreateNewTypeBotRes,
  DetailBotRes,
  GenerateImageRes,
  GetBotReq,
  GetImageReq,
  GetTagReq,
  GetTagsRes,
  GetVituralBots,
  HistoryConservationChatbotReq,
  HistoryConservationChatbotRes,
  UploadFileRes,
} from '@/types/api/manager';
import { generateRequestParams } from '@/utils';
import { createAction } from '@reduxjs/toolkit';
import { createMyOwnAsyncThunk } from '..';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createNewBot = createMyOwnAsyncThunk<BaseRes<any>, CreateNewBotReq>(
  'manager/create_new_bot',
  async (req) => {
    const { data } = await axiosInstance.post('v1/bot/new-bot', req);
    return data;
  },
);

export const getPublicBots = createMyOwnAsyncThunk<{ data: BaseRes<GetVituralBots[]>; typeApi: number }, GetBotReq>(
  'manager/get_public_bot',
  async ({ typeApi, ...req }) => {
    const { data } = await axiosInstance.get(`v1/bot/get-public-bots${generateRequestParams(req)}`);
    return { data, typeApi };
  },
);

export const getTags = createMyOwnAsyncThunk<BaseRes<GetTagsRes[]>, GetTagReq>('manager/get-tag', async (req) => {
  const { data } = await axiosInstance.get(`v1/tag/get-all${generateRequestParams(req)}`);
  return data;
});

export const uploadFile = createMyOwnAsyncThunk<BaseRes<UploadFileRes>, File>('manager/file_image', async (payload) => {
  const formData = new FormData();
  formData.append('file', payload);
  const { data } = await axiosInstance.post('v1/upload-file/image', formData);
  return data;
});

export const generateImage = createMyOwnAsyncThunk<BaseRes<GenerateImageRes>, { prompt: string }>(
  'manager/generate_file_image',
  async (payload) => {
    const { data } = await axiosInstance.post('v1/upload-file/generate-image-anime', payload);
    return data;
  },
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getImage = createMyOwnAsyncThunk<BaseRes<any>, GetImageReq>('manager/get_file_image', async (req) => {
  const { data } = await axiosInstance.get(`v1/upload-file/get-image${generateRequestParams(req)}`);
  return data;
});

export const createNewTypeBotConversation = createMyOwnAsyncThunk<BaseRes<CreateNewTypeBotRes>, CreateNewTypeBotReq>(
  'chatbot/create_new_type_bot_conversation',
  async (req) => {
    const { data } = await axiosInstance.post('v1/conversation/new', req);
    return data;
  },
);

export const createNewChatConversation = createMyOwnAsyncThunk<BaseRes<CreateNewChatRes>, CreateNewChatReq>(
  'chatbot/create_new_chat_conversation',
  async (req) => {
    const { data } = await axiosInstance.post('v1/chat-item-v2/new', req);
    return data;
  },
);

export const getDetailChatbot = createMyOwnAsyncThunk<BaseRes<DetailBotRes>, IdReq>(
  'chatbot/get_detail_chatbot',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/bot/get-detail-bot${generateRequestParams(req)}`);
    return data;
  },
);

export const getHistoryConversationChatbot = createMyOwnAsyncThunk<
  BaseRes<HistoryConservationChatbotRes[]>,
  HistoryConservationChatbotReq
>('chatbot/get_history_conversation_chatbot', async (req) => {
  const { data } = await axiosInstance.get(`v1/chat-item/get-all-by-chat${generateRequestParams(req)}`);
  return data;
});

export const updateHistoryConversation = createAction<HistoryConservationChatbotRes | undefined>(
  'bot/update_history_conversation',
);

export const resetResponseHistoryConversation = createAction<undefined>('chat/reset_response_history_conversation');
export const resetResponseDetailChatbot = createAction<undefined>('chat/reset_response_detail_chatbot');

export const changeAppIdChatbot = createAction<number | undefined>('bot/change_app_id_chatbot');

export const resetResponseUploadFile = createAction<undefined>('manager/reset_response_upload_file');
export const updatePendingGenerate = createAction<boolean>('manager/update_loading');
export const resetCreateNewBot = createAction<undefined>('bot/reset_create_bot');
