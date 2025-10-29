/* eslint-disable @typescript-eslint/no-explicit-any */

import type { BaseRes } from '@/types/api';
import type {
  AddFeedbackReq,
  AddFeedBackRes,
  AddNewChatBotItemResponse,
  AddNewChatBotResponse,
  AllSiteMap,
  BodyAddBot,
  BodyAutoRep,
  BodyAutoRepConversation,
  BookTicketRequest,
  BookTicketResponse,
  ChatItem,
  ChatItemConversationReq,
  ChatItemRelationReq,
  ChatWithChatGPTSummaryReq,
  ChatWithChatGPTSummaryRes,
  ConversationItem,
  ConversationsRequest,
  CreateNewChatBotResponse,
  DeleteChatItemRequest,
  DeleteOrUpdateChatItemResponse,
  DeleteUploadFileResponse,
  DetailInfoBot,
  GetAllChatBotResponse,
  GetAllChatRequest,
  GetAllHistoryChatBotResponse,
  GetDetailChatBotResponse,
  GetGroupConversationListReq,
  GetGroupConversationListRes,
  GetLastChatPdfBot,
  GetPublishBanksResponse,
  GetVoiceByIdItemChatRequest,
  GetVoiceByIdItemChatResponse,
  IFilesItem,
  NewChatRequest,
  NewChatResponse,
  NewConversationResponse,
  UpdateChatItemRequest,
  UploadLinkSuccess,
} from '@/types/api/chat';

import { createAction } from '@reduxjs/toolkit';

import axiosInstance, { axiosInstanceBookTicket } from '@/config/api';
import { TypeApi } from '@/config/enum';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const createNewChat = createMyOwnAsyncThunk<
  { data: BaseRes<NewChatResponse>; chatAIType?: number },
  NewChatRequest
>('chat/create_new_chat', async ({ chatAIType, ...req }) => {
  const { data } = await axiosInstance.post('v1/conversation/new', req);
  return { data, chatAIType };
});

export const getAllChatItems = createMyOwnAsyncThunk<
  { data: BaseRes<ChatItem[]>; typeApi?: TypeApi },
  GetAllChatRequest
>('chat/get_all_chat_items', async ({ typeApi, ...req }) => {
  const { data } = await axiosInstance.get(`v1/conversation/get-all${generateRequestParams(req)}`);
  return { data, typeApi };
});

export const getGroupConversationList = createMyOwnAsyncThunk<
  { data: BaseRes<GetGroupConversationListRes[]>; typeApi?: TypeApi },
  GetGroupConversationListReq
>('chat/conversation-list', async ({ typeApi, id, ...req }) => {
  const { data } = await axiosInstance.get(`v3/workspace-group/${id}/conversation-list${generateRequestParams(req)}`);
  return { data, typeApi };
});

export const createNewConversationV2 = createMyOwnAsyncThunk<BaseRes<NewConversationResponse>, ChatItemConversationReq>(
  'chat/create_new_conversation_v2',
  async (payload) => {
    const { data } = await axiosInstance.post('v1/chat-item-v2/new', payload);
    return data;
  },
);

export const addAnswerChatStop = createMyOwnAsyncThunk<BaseRes<NewConversationResponse>, ChatItemConversationReq>(
  'chat/add_answer_chat_stop',
  async (payload) => {
    const { data } = await axiosInstance.post('v1/chat-item-v2/answer', payload);
    return data;
  },
);

export const getAllConversations = createMyOwnAsyncThunk<BaseRes<ConversationItem[]>, ConversationsRequest>(
  'chat/get_all_conversations',
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async ({ typeApi, ...req }) => {
    const { data } = await axiosInstance.get(`v1/chat-item/get-all-by-chat${generateRequestParams(req)}`);

    return data;
  },
);

export const getAllConversationAssistants = createMyOwnAsyncThunk<BaseRes<ConversationItem[]>, ConversationsRequest>(
  'chat/get_all_conversations_assistant',
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async ({ typeApi, ...req }) => {
    const { data } = await axiosInstance.get(`v1/chat-item/get-all-by-chat${generateRequestParams(req)}`);

    return data;
  },
);

export const getAllConversationsBot = createMyOwnAsyncThunk<
  { data: BaseRes<ConversationItem[]>; typeApi: TypeApi },
  ConversationsRequest
>('chat/get_all_conversations_bot', async ({ typeApi, ...req }) => {
  const { data } = await axiosInstance.get(`v1/chat-item/get-all-by-chat${generateRequestParams(req)}`);

  return { data, typeApi };
});

export const addMessageConversationsBot = createAction<ConversationItem>('chat/add_message_conversations_bot');

export const updateChatItem = createMyOwnAsyncThunk<BaseRes<DeleteOrUpdateChatItemResponse>, UpdateChatItemRequest>(
  'chat/update_chat_item',
  async ({ id, ...req }) => {
    const { data } = await axiosInstance.put(`v1/conversation/update/${id}`, req);
    return data;
  },
);

export const deleteChatItem = createMyOwnAsyncThunk<
  { data: BaseRes<DeleteOrUpdateChatItemResponse>; chatAIType?: number },
  DeleteChatItemRequest
>('chat/delete_chat_item', async ({ chatAIType, id }) => {
  const { data } = await axiosInstance.delete(`v1/conversation/delete/${id}`);
  return { data, chatAIType };
});

export const getAllChatBot = createMyOwnAsyncThunk<
  { data: BaseRes<GetAllChatBotResponse[]>; typeChatBot: TypeApi },
  { page?: number; type?: number; typeChatBot: number }
>('chat/get_all_chat_bot', async ({ typeChatBot, ...req }) => {
  const { data } = await axiosInstance.get(`v1/chat-bot/get-all${generateRequestParams(req)}`);

  return { data, typeChatBot };
});

export const trainChatBot = createMyOwnAsyncThunk<BaseRes<GetAllChatBotResponse>, { code: string; payload: FormData }>(
  'chat/train_chat_bot',
  async ({ code, payload }) => {
    const { data } = await axiosInstance.put(`v1/chat-bot/train/${code}`, payload);
    return data;
  },
);

export const addNewBots = createMyOwnAsyncThunk<
  BaseRes<AddNewChatBotResponse>,
  { name: string; description: string; type?: number }
>('chat/add_new_chat_bot', async (payload) => {
  const { data } = await axiosInstance.post(`v1/chat-bot/new`, payload);
  return data;
});

export const getDetailChatBot = createMyOwnAsyncThunk<BaseRes<GetDetailChatBotResponse[]>, { code?: string }>(
  'chat/get_detail_chat_bot',
  async ({ code }) => {
    const { data } = await axiosInstance.get(`v1/upload-file/get-train-file/${code}`);
    return data;
  },
);

export const createNewChatBot = createMyOwnAsyncThunk<
  BaseRes<CreateNewChatBotResponse>,
  { chatBotCode?: string; name: string; email: string }
>('chat/create_new_chat_bot', async (payload) => {
  const { data } = await axiosInstance.post(`v1/conversation/new-type-bot`, payload);
  return data;
});

export const createNewTypeBotV2 = createMyOwnAsyncThunk<
  BaseRes<CreateNewChatBotResponse>,
  { chatBotCode?: string; name: string; email: string }
>('chat/create_new_type_bot_v2', async (payload) => {
  const { data } = await axiosInstance.post(`v1/conversation/new-type-bot-v2`, payload);
  return data;
});

export const addNewChatBotItem = createMyOwnAsyncThunk<
  BaseRes<AddNewChatBotItemResponse>,
  { chatId?: number; content: string; hash: string; imageUrl?: string }
>('chat/add_new_chat_bot_item', async (payload) => {
  const { data } = await axiosInstance.post(`v1/chat-bot-item/new`, payload);
  return data;
});

export const getAllHistoryChatBot = createMyOwnAsyncThunk<
  BaseRes<GetAllHistoryChatBotResponse[]>,
  { page?: number; chatBotId: number; name?: string }
>('chat/get_all_history_chat_bot', async ({ page, chatBotId, name }) => {
  const { data } = await axiosInstance.get(
    `v1/conversation/history-chat-bot?page=${page || 0}&chatBotId=${chatBotId}${name ? `&name=${name}` : ''}`,
  );
  return data;
});

export const deleteUploadFile = createMyOwnAsyncThunk<BaseRes<DeleteUploadFileResponse>, { id: number }>(
  'chat/delete_upload_file',
  async ({ id }) => {
    const { data } = await axiosInstance.delete(`v1/upload-file/delete/${id}`);
    return data;
  },
);

export const deleteChatBot = createMyOwnAsyncThunk<BaseRes<DeleteUploadFileResponse>, { id: number }>(
  'chat/delete_chat_bot',
  async ({ id }) => {
    const { data } = await axiosInstance.delete(`v1/chat-bot/delete/${id}`);
    return data;
  },
);

export const detailSettingBot = createMyOwnAsyncThunk<BaseRes<DetailInfoBot>, { code: string }>(
  'chat/detail_bot',
  async ({ code }) => {
    const { data } = await axiosInstance.get(`v1/chat-bot/detail/${code}`);
    return data;
  },
);

export const updateSettingBot = createMyOwnAsyncThunk<BaseRes<DetailInfoBot>, BodyAddBot>(
  'chat/update_bot',
  async ({ id, ...req }) => {
    const { data } = await axiosInstance.put(`v1/chat-bot/update/${id}`, req);
    return data;
  },
);

export const updateSettingBotAutoRep = createMyOwnAsyncThunk<BaseRes<DetailInfoBot>, BodyAutoRep>(
  'chat/update_bot_auto_rep',
  async ({ id, ...req }) => {
    const { data } = await axiosInstance.put(`v1/chat-bot/auto-rep/${id}`, req);
    return data;
  },
);

export const updateConversationAutoRep = createMyOwnAsyncThunk<BaseRes<DetailInfoBot>, BodyAutoRepConversation>(
  'chat/update_conversation_auto_rep',
  async ({ id, ...req }) => {
    const { data } = await axiosInstance.put(`v1/conversation/auto-rep/${id}`, req);
    return data;
  },
);

export const uploadLinkWebsite = createMyOwnAsyncThunk<UploadLinkSuccess, { code: string; urls: string[] }>(
  'chat/upload_link_bot',
  async ({ code, ...req }) => {
    const { data } = await axiosInstance.post(`v1/chat-bot/train-all-page/${code}`, req);
    return data;
  },
);

export const getAllSiteMap = createMyOwnAsyncThunk<BaseRes<AllSiteMap[]>, { url: string }>(
  'chat/all_site_map',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/chat-bot/get-site-map`, req);
    return data;
  },
);
export const getUrlLoginZalo = createMyOwnAsyncThunk<BaseRes<{ url: string }>, { botKey: string }>(
  'chat/get_url_login_zalo',
  async (req) => {
    const { data } = await axiosInstance.post('v1/zalo/get-url_login', req);
    return data;
  },
);

export const getUrlLoginFaceBook = createMyOwnAsyncThunk<
  BaseRes<{ url: string }>,
  { botKey?: string; screen?: string }
>('chat/get_url_login_facebook', async (req) => {
  const { data } = await axiosInstance.get(`v1/facebook/get-url_login${generateRequestParams(req)}`);
  return data;
});

export const getLastChatPdf = createMyOwnAsyncThunk<GetLastChatPdfBot, { code?: string }>(
  'chat/get_last_chat_pdf',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/chat-bot/last-chat-pdf${generateRequestParams(req)}`);
    return data.data;
  },
);

export const addAssistantItem = createMyOwnAsyncThunk<null, { chatId?: number; content: string; hash: string }>(
  'chat/add_assistant_item',
  async (req) => {
    const { data } = await axiosInstance.post('v1/chat-item/add-assistant-item', req);
    return data;
  },
);

export const getVoiceByIdItemChat = createMyOwnAsyncThunk<
  { data: BaseRes<GetVoiceByIdItemChatResponse>; req: GetVoiceByIdItemChatRequest },
  GetVoiceByIdItemChatRequest
>('chat/get_voice_by_id_item_chat', async (req) => {
  const { data } = await axiosInstance.post('v1/chat-item/get-voice', req);
  return { data, req };
});

export const uploadImage = createMyOwnAsyncThunk<BaseRes<GetDetailChatBotResponse>, { file: File }>(
  'chat/upload_image',
  async ({ file }) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await axiosInstance.post(`v1/upload-file/image`, formData, {
      headers: {
        'content-type': 'multipart/form-data',
      },
    });
    return data;
  },
);

export const uploadFileByChat = createMyOwnAsyncThunk<
  BaseRes<GetDetailChatBotResponse>,
  { file: File; source: number }
>('chat/upload_image_gemini', async ({ file, source }) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('source', String(source));
  const { data } = await axiosInstance.post(`v1/upload-file/new-file-by-chat`, formData, {
    headers: {
      'content-type': 'multipart/form-data',
    },
  });
  return data;
});

export const uploadFilesAssistant = createMyOwnAsyncThunk<BaseRes<IFilesItem[]>, { file: File[]; source: number }>(
  'chat/upload_image_gemini_assistant',
  async (req) => {
    const formData = new FormData();
    for (let i = 0; i < req.file.length; i++) {
      formData.append('files', req.file[i]);
    }
    formData.append('source', String(req.source));
    const { data } = await axiosInstance.post(`v1/upload-file/new-files-by-chat`, formData, {
      headers: {
        'content-type': 'multipart/form-data',
      },
    });
    return data;
  },
);

export const getPublishBanks = createMyOwnAsyncThunk<GetPublishBanksResponse[], undefined>(
  'chat/get_publish_banks',
  async () => {
    const { data } = await axiosInstanceBookTicket.get('v1/publish/banks');
    return data;
  },
);

export const bookTicketChat = createMyOwnAsyncThunk<BookTicketResponse, BookTicketRequest>(
  'chat/book_ticket_chat',
  async (req) => {
    const { data } = await axiosInstanceBookTicket.post('v2/publish/book/makeReservation', req);
    return data.data;
  },
);

export const chatItemRelation = createMyOwnAsyncThunk<BaseRes<NewConversationResponse>, ChatItemRelationReq>(
  'chat/chat-item-relation',
  async (req) => {
    const { data } = await axiosInstance.post('v1/chat-item-relation/new', req);
    return data;
  },
);

export const chatItemRelationAnswer = createMyOwnAsyncThunk<BaseRes<NewConversationResponse>, ChatItemRelationReq>(
  'chat/chat-item-relation_stop',
  async (payload) => {
    const { data } = await axiosInstance.post('v1/chat-item-relation/answer', payload);
    return data;
  },
);

export const chatWithChatGPTSummary = createMyOwnAsyncThunk<
  BaseRes<ChatWithChatGPTSummaryRes>,
  ChatWithChatGPTSummaryReq
>('chat/chat_with_chat_gpt_no_stream', async (req) => {
  const { data } = await axiosInstance.post('v1/chat-item/summary', req);

  return data;
});

export const addFeedback = createMyOwnAsyncThunk<BaseRes<AddFeedBackRes>, AddFeedbackReq>(
  'chat/add_feedback',
  async (payload) => {
    const { data } = await axiosInstance.post('v3/chat-item/like', payload);
    return data;
  },
);

export const chatCoverCreateAssistant = createMyOwnAsyncThunk<BaseRes<any>, ChatItemConversationReq>(
  'chat/chat_cover_assistant',
  async (payload) => {
    const { data } = await axiosInstance.post('v1/chat-item-v2/cover-create-assistant', payload);
    return data;
  },
);

export const addAnswerChatCoverAssistantStop = createMyOwnAsyncThunk<
  BaseRes<NewConversationResponse>,
  ChatItemConversationReq
>('chat/add_answer_chat_cover_stop', async (payload) => {
  const { data } = await axiosInstance.post('v1/chat-item-v2/answer', payload);
  return data;
});

export const updateIdForChat = createAction<{ idChat: number }>('chat/update_id_for_chat');
export const updateMessageChatAiva = createMyOwnAsyncThunk(
  'chat/update_message_chat_aiva',
  async (payload: { title: string; content: string; id: number }) => {
    return payload;
  },
);

export const resetGetChatCoverAssistant = createAction<undefined | []>('chat/reset_chat_cover_assistant');
export const addNewChatCoverAssistant = createAction<NewConversationResponse>('add_new_chat_assistant');
export const updateHistoryChatPdf = createAction<NewConversationResponse | undefined>(
  'chat/update_history_conversation',
);
export const changeModelChatGPT = createAction<{ value: string }>('chat/change_model_chat_gpt');
export const resetResponseGetUrlLoginZalo = createAction<undefined>('chat/reset_response_get_url_login_zalo');
export const resetResponseGetUrlLoginFaceBook = createAction<undefined>('chat/reset_response_get_url_login_facebook');
export const resetDataAllSiteMap = createAction<undefined>('chat/reset_data_site_map');
export const resetImageUpload = createAction<undefined>('chat/reset_image_upload');

export const resetResponseCreateNewChatBot = createAction<undefined>('chat/reset_response_create_new_chatbot');
export const resetResponseCreateNewTypeBotV2 = createAction<undefined>('chat/reset_response_create_new_type_bot_v2');
export const resetResponseAddNewChatBotItem = createAction<undefined>('chat/reset_response_add_new_chatbot_item');

export const resetResponseDetailChatBot = createAction<undefined>('chat/reset_response_detail_chat_bot');
export const resetResponseAddNewChatBot = createAction<undefined>('chat/reset_response_add_new_chat_bot');
export const resetLastChatBot = createAction<undefined>('chat/reset_last_chat_bot');
export const resetLastChatBotConservation = createAction<undefined>('chat/reset_last_chat_bot_conservation');
export const resetResponseAllConservation = createAction<undefined>('chat/reset_response_all_conservation');
export const resetResponseTrainBot = createAction<undefined>('chat/reset_response_train_bot');
export const resetCreateResponseNewChat = createAction<undefined>('chat/reset_response_create_new_chat');

export const addNewChat = createAction<NewConversationResponse>('add_new_chat');

export const resetAllConversations = createAction<undefined | []>('chat/reset_all_conversations');
export const menuHistoryChat = createAction<ChatItem[]>('chat/menu_history_chat');
export const menuHistoryChatPDF = createAction<GetAllChatBotResponse[]>('chat/menu_history_chat_pdf');
export const resetBookTicket = createAction<undefined>('chat/reset_book_ticket');

export const deleteFileUpload = createAction<undefined>('chat/delete-file-upload');
export const deleteFileUploadAssistant = createAction<{ id?: number } | undefined>('chat/delete-file-upload-assistant');
export const updateMediaUrl = createAction<{ url: string }>('chat_update_media_url');
