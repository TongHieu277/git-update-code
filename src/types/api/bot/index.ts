import type { BaseRes } from '@/types/api';
/* eslint-disable @typescript-eslint/no-explicit-any */

export type GetUserInforFacebookResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  userId: number;
  name: string;
  accessToken: string;
  fbId: string;
  expiresAt: string;
};

export type GetUserInforZaloResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  chatBotId: number;
  name: any;
  oaId: any;
  avatar: any;
  accessToken: any;
  refreshToken: any;
  verifierCode: string;
  expiresAt: any;
};

export type GetPagesFacebookResponse = {
  data: Daum[];
  paging: Paging;
};
export type GetFacebookPageForBotResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  chatBotId: number;
  pageId: string;
  name: string;
  accessToken: string;
};

export type SetPagesFacebookRequest = {
  botId: number;
  pageId: string;
  name: string;
  accessToken: string;
};
export interface Daum {
  access_token: string;
  category: string;
  category_list: CategoryList[];
  name: string;
  id: string;
  tasks: string[];
}

export interface CategoryList {
  id: string;
  name: string;
}

export interface Paging {
  cursors: Cursors;
}

export interface Cursors {
  before: string;
  after: string;
}

export type DetailStoreRequest = {
  code?: string | string[];
  id: number;
};

export type UpdateStoreRequest = DetailStoreRequest & {
  data: any;
};

export type OverviewChatbotReq = {
  code?: string | string[];
  startTime: string;
  endTime: string;
};

export type OverviewRes = {
  conversations: IConversationsItem[];
  conversationsCount: number;
  messageCount: number;
  pendingConversationsCount: number;
};

export type IConversationsItem = {
  id: number;
  email: string;
  name: string;
  summarized: null;
  ratingContent: null;
  createdAt: string;
  tag: number;
  messageCount: string;
  firstMessageContent: string;
};

export type StoreResponse = {
  __data__: I__data__;
  __type__: string;
};

export type I__data__ = {
  id_: string;
  embedding: null;
  relationships: IRelationships;
  hash: string;
  text: string;
  start_char_idx: number;
  end_char_idx: number;
  text_template: string;
  metadata_template: string;
  metadata_seperator: string;
};

export type IRelationships = {
  1: I1;
  3: I1;
};

export type I1 = {
  node_id: string;
  node_type: null;
  hash: string;
};

export type OverviewChatBotRes = {
  month: string;
  totalChats: string;
  totalMessages: string;
};

export type CreateWorkflowReq = {
  name: string;
  chatbotId: number;
  description: string;
};

export type CreateWorkflowRes = {
  code: string;
  chatbotId: number;
  name: string;
  description: string;
  userId: number;
  nameFunc: string;
  logoId: null;
  result: null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  status: number;
};

export type BotInitialState = {
  pendingCreateWorkflow?: boolean;
  pendingDetailWorkflow?: boolean;
  pending?: boolean;
  pendingGetCategoryBlog?: boolean;
  pendingGetBlog?: boolean;
  error?: boolean;
  pendingAddUpdate?: boolean;
  responseGetUserInforFacebook?: GetUserInforFacebookResponse;
  responseGetPagesFacebook?: GetPagesFacebookResponse;
  responseSetPageFacebookForBot?: any;
  responseGetPageFacebookForBot?: any;
  responseGetUserInforZalo?: GetUserInforZaloResponse;
  responseGetDeleteZalo?: string;
  responseGetDeleteFacebook?: string;
  responseLoginTiktok?: BaseRes<any>;
  responseDetailStore?: BaseRes<any>;
  responseUpdateStore?: any;
  responseOverviewChatbot?: BaseRes<OverviewChatBotRes[]>;
  responseOverview?: OverviewRes;

  resCreateWorkflow?: CreateWorkflowRes;
  resGetWorkflow?: BaseRes<CreateWorkflowRes[]>;
  resGetDetailWorkflow?: CreateWorkflowRes;
};
