/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseRes } from '..';

export type GetHomeDataRes = {
  banner: Banner[];
  today: Today;
  assistantPopular: AssistantPopular[];
  assistantMostUsed: AssistantPopular[];
  images: Image[];
  videos: Video[];
  manga: Manga[];
};

export type Manga = {
  deleted: number;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
  userId: number;
  type: number;
  gender: number;
  yourNickname: string;
  avatarId: number;
  about: string;
  firstMessage: string;
  totalUser: number;
  totalMessage: number;
  avatarUrl: string;
};

export type Video = {
  id: number;
  name: string;
  prompt: string;
  videoUrl: string;
  ratio: string;
  model: string;
  generationMode: string;
  negativePrompt: string;
  length: number;
  creativity: number;
  imageUrl: string;
  type: number;
};

// @flow
export type Image = {
  id: number;
  name: string;
  prompt: string;
  imageUrl: string;
  ratio: string;
  model: string;
  generationMode: string;
  style: string;
  type: number;
};

// @flow
export type Banner = {
  title: string;
  description: string;
  image: string;
  url: string;
};

// @flow
export type AssistantMostUsed = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  categoryId?: number;
  jobId?: any;
  numberUser: number;
  numberUse: number;
  like: number;
  priority: number;
  icon: string;
  free: number;
  type: number;
  sourceChat?: any;
  sourceImage?: any;
  sourceVideo?: any;
  trending?: any;
  hot: boolean;
};

// @flow
export type AssistantPopular = {
  access: boolean;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  categoryId: number;
  jobId?: any;
  numberUser: number;
  numberUse: number;
  like: number;
  priority?: any;
  icon: string;
  free: number;
  type: number;
  sourceChat: number;
  sourceImage: number;
  sourceVideo?: any;
  trending: boolean;
  hot: boolean;
};

// @flow
export type Today = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  categoryId: number;
  jobId?: any;
  numberUser: number;
  numberUse: number;
  like: number;
  priority?: any;
  icon: string;
  free: number;
  type: number;
  sourceChat?: any;
  sourceImage?: any;
  sourceVideo?: any;
  trending?: any;
  hot: boolean;
  access: boolean;
};

export type GetBlogReq = {
  page: number;
};

export type GetDetailBlogReq = {
  slug: string;
};

export type GetBlogRes = {
  id: number;
  title: string;
  slug: string;
  subDescription: string;
  categoryId: null;
  createdAt: string;
  thumbUrl: string;
};

export type GetDetailBlogRes = GetBlogRes & {
  description: string;
  originUrl?: string;
};

export type GetHistoryAllRes = {
  chatHistory: ChatHistory[];
  assistantHistory: AssistantHistory[];
  chatbotHistory: ChatbotHistory[];
};

// @flow
export type ChatbotHistory = {
  deleted: number;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
  description: string;
  uploadFileId?: number;
  code: string;
  userId: number;
  note?: string;
  orderId?: number;
  type: number;
  autoReply: number;
  useAzureCrm: number;
};

// @flow
export type AssistantHistory = {
  chatId: number;
  chatTitle: string;
  chatSource: number;
  createdAt: string;
  promptId: number;
  promptDescription: string;
  icon: string;
};

// @flow
export type ChatHistory = {
  id: number;
  title: string;
  source: number;
  createdAt: string;
};

export type DiscoverInitState = {
  pendingGet?: boolean;
  pendingGetBlog?: boolean;
  pendingGetDetailBlog?: boolean;
  pendingGetHistory?: boolean;
  pendingGetRelationBlog?: boolean;

  error?: boolean;

  responseGetHomeData?: GetHomeDataRes;
  resGetBlog?: BaseRes<GetBlogRes[]>;
  resGetDetailBlog?: GetDetailBlogRes;
  resGetHistory?: GetHistoryAllRes;
  resRecreateVideo?: Video;
  resRecreateImage?: Image;
  resGetRelationBlog?: BaseRes<GetBlogRes[]>;
};
