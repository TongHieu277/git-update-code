/* eslint-disable @typescript-eslint/no-explicit-any */
import { TypeApi } from '@/config/enum';
import { BaseRes } from '..';

export type GetBotReq = {
  page: number;
  gender?: boolean;
  tagId?: number;
  typeApi: TypeApi;
};

export type GetTagReq = {
  page: number;
};

export type GetVituralBots = {
  deleted: number;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
  userId: number;
  type: number;
  gender: number;
  yourNickname: string;
  totalUser: number;
  totalMessage: number;
  avatarId: number;
  about: string;
  firstMessage: string;
  avatarUrl: string;
  tags: null | string;
};

export type CreateNewBotReq = {
  name: string;
  type: number;
  gender: boolean;
  yourNickname: string;
  avatarId: number;
  about: string;
  firstMessage: string;
  tags: number[];
};

export type GetTagsRes = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
};

export interface UploadFileRes {
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
  originUrl: string;
  thumbUrl: string;
  type: number;
  width: number;
  height: number;
  size: number;
  nameFile?: null;
  pathFile?: null;
  url?: string[];
  seed?: string;
  chatBorCode?: null;
  status?: null;
}

export type GenerateImageRes = {
  id: number;
};

export type GetImageReq = GenerateImageRes;

export type CreateNewTypeBotReq = {
  chatbotId?: number;
  appType?: number;
  title: string;
  promptId?: number;
  source?: number;
};

export type CreateNewTypeBotRes = {
  title: string;
  botId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
  promptId: number;
};

export type CreateNewChatReq = { chatId: number; content: string; hash: string; title: string; isSave: boolean };
// export type CreateChatToolRequest = { apiUrl?: string; header?: string; headerValue?: string };
// export type UpdateChatBotItemRequest = CreateNewChatRequest & { id: number };

export type CreateNewChatRes = {
  role: string;
  content: string;
  chatId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
};

export type DetailBotRes = GetVituralBots & {
  lastChatId: number;
};

export type HistoryConservationChatbotReq = {
  page: number;
  chatId: number;
  hash: string;
};

export type HistoryConservationChatbotRes = {
  id?: number;
  role: string;
  title: string;
  chatId?: number;
};

export type SettingChatbot = {
  name: string;
  nameCompany: string;
  urlIcon: string;
  colorCode: string;
  description: string;
  message: string;
  titleBox: string;
  frequentlyQuestion: { name: string }[];
  imageBot?: string;
  position?: string;
};

export type ResultMessageSocketIo = {
  data?: {
    message: string;
    data: string | null;
    id: number;
    assistant_chat_id: number;
  };
};

export type ManagerInitalState = {
  pendingGetBot?: boolean;
  pendingCreateBot?: boolean;
  pendingGetTag?: boolean;
  pendingUploadFile?: boolean;
  pendingGenerateImage?: boolean;
  pendingGetImage?: boolean;
  loadMore?: boolean;
  pendingNewTypeBot?: boolean;
  pendingNewChat?: boolean;
  pendingGetDetailBot?: boolean;
  pendingGetHistory?: boolean;

  error?: boolean;

  dataSettingChatbot?: SettingChatbot;
  appIdChatbot?: number;
  responseGetPublicBots?: BaseRes<GetVituralBots[]>;
  responseCreateNewBot?: any;
  responseGetTags?: BaseRes<GetTagsRes[]>;
  responseUploadFile?: UploadFileRes;
  responseGenerateImage?: GenerateImageRes;
  responseNewTypeBot?: CreateNewTypeBotRes;
  responseNewChat?: CreateNewChatRes;
  responseDetailBot?: DetailBotRes;
  responseHistoryConversation: HistoryConservationChatbotRes[];
};
