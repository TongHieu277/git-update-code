/* eslint-disable @typescript-eslint/no-explicit-any */
import { TypeApi } from '@/config/enum';
import type { BaseReq, BaseRes } from '..';
import type { CategoryPromptRes } from '../category-prompt';

export type PromptRes = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  categoryId: number;
  jobId: null;
  numberUser: number;
  numberUse: number;
  numberShare: number;
  numSaved: number;
  priority: number;
  like?: number;
  icon: string;
  free: number;
  type: number;
  category?: CategoryPromptRes;
  sourceChat: number;
  sourceImage?: number | null;
  sourceChat?: number;
  sourceImage?: number;
  sourceVideo?: number | null;
  trending: null;
  hot: null;
  liked?: boolean;
  guide: string;
  access: boolean;
  connectDriver?: boolean;
  code: string;
  uploadFiles: IUploadFilesItem[];
  chatId: number | null;
  personal?: boolean;
};

export type IUploadFilesItem = {
  deleted: number;
  createdAt: string;
  updatedAt: string;
  id: number;
  originUrl: null;
  thumbUrl: null;
  type: number;
  nameFile: string;
  status: number;
  chatBorCode: string;
  pathFile: null | string;
  mimeType: null;
  relationId: null;
};

export type PromptRequest = {
  page: number;
  name?: string;
  categoryId?: string | number;
};

export type PromptRequestUnlimit = {
  page: number;
  name?: string;
  jobId?: string | number;
  type?: number;
};

export type UsePrompt = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  categoryId: number;
  numberUse: number;
  priority: number;
};

export type UsePromptRequest = {
  id: number;
};

export type JobByCategoryResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  title: string;
  icon: string;
  titleVi: string;
  categoryId: number;
};

export type SuggestionPromptResponse = {
  titleVi: string;
  id: number;
  priority: number;
  icon: string;
  free: number;
  categoryTitle: string;
};

/**
 * * Date: 28/02/2025
 * * New prompt
 * * Start
 */

export type GetListPromptReq = BaseReq & {
  categoryId?: number;
  jobId?: number;
  numberUse?: number;
  priority?: number;
  type?: number;
  types?: number[];
  free?: number;
};

/**
 * * Date: 28/02/2025
 * * New prompt
 * * Start
 */

// @flow
export type DetailDescriptionRes = {
  _id: string;
  status: string;
  children: Child[];
  attachmentObjId: AttachmentObjId;
  name: string;
  code: string;
  description: string;
  updatedBy: string;
  flagTranslate: string;
  descriptionTranslates: NameTranslates;
  nameTranslates: NameTranslates;
  promptWorkflowId: number;
  linkHelp: string;
  autoRun: string;
  pins: string[];
  tagObjIds: TagObjId[];
  assistantObjId: AssistantObjId;
  votes: string[];
  isDuplicate: string;
  countVote: number;
  countRun: number;
  quickMessages: string[];
};

export type DetailPromptImageRes = {
  attributeObjIds: AttributeObjId[];
  content: string;
  description: string;
  model: string;
  name: string;
  quanlity: number;
  ratio: string;
  hint?: string;
};

// @flow
export type AttributeObjId = {
  name: string;
  code: string;
  type: string;
  options: [];
  hint?: string;
};

// @flow
export type AssistantObjId = {
  _id: string;
  name: string;
  positionName: string;
  attachmentObjId: AttachmentObjId;
  skills: string[];
  assistantId: number;
};

// @flow
export type TagObjId = {
  name: string;
};

export type Child = {
  beforePrompt?: any;
  name: string;
  content?: string;
  step: number;
  isApprovedRun: string;
  isAutoGenImg: string;
  stepType: string;
  actionType?: any;
  _id: string;
  promptObjId?: PromptObjId;
  nameTranslates: NameTranslates;
};

export type PromptObjId = {
  _id: string;
  attributeObjIds: AttributeObjId[];
  attachmentObjId: AttachmentObjId;
  name: string;
  summary: string;
  content: string;
  hint: string;
  promptId: number;
  nameTranslates: NameTranslates;
  summaryTranslates: NameTranslates;
  chatGPTObjId: ChatGPTObjId;
  isLocked: boolean;
};

// @flow
export type ChatGPTObjId = {
  _id: string;
  code: string;
  name: string;
};

// @flow
export type AttachmentObjId = {
  name: string;
  link: string;
};

// @flow
export type AttributeObjId = {
  _id: string;
  promptObjId: string;
  name: string;
  code: string;
  type: string;
  required: string;
  hint?: any;
  options: Option[];
  nameTranslates: NameTranslates;
};

// @flow
export type NameTranslates = {
  en: string;
  ja: string;
};

// @flow
export type Option = {
  label?: any;
  value?: any;
};

export type AddPostCommentReq = {
  content?: string;
  relationId: number;
  objectType: number;
};

export type GetPostCommentsReq = AddPostCommentReq & {
  page: number;
};

export type GetPostCommentsRes = {
  id: number;
  content: string;
  userName: string;
  userId: number;
  createdAt: string;
};

export type AddPostCommentRes = {
  userId: number;
  userName: string;
  relationId: number;
  objectType: number;
  content: string;
  action: number;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
};

export type GetPromptCommunitiesRes = {
  toolHelpful: GetPromptAssistantRes[];
  newList: GetPromptAssistantRes[];
  assistantHelpful: GetPromptAssistantRes[];
  libraryList: GetPromptAssistantRes[];
};

export type GetPromptPersonalRes = {
  recentList: GetPromptAssistantRes[];
  myList: GetPromptAssistantRes[];
  savedList: GetPromptAssistantRes[];
};

export type GetPromptAssistantRes = {
  id: number;
  createdAt: string;
  deleted: boolean;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  numberUse: number;
  priority: number;
  icon: string;
  type: number;
  personal: boolean;
  free: number;
  user: IUser;
  category: ICategory;
  userId: number;
  saved: boolean;
};

export type IUser = {
  name: string | null;
  id: number | null;
  imageUrl: null;
};

export type ICategory = {
  name: string | null;
  id: number | null;
  imageUrl: string | null;
};

export type GetPromptCommunitiesReq = {
  categoryId?: number;
  keyword?: string;
  typeApi?: TypeApi;
};

export type IToolHelpfulItem = {
  id: number;
  createdAt: string;
  deleted: boolean;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  numberUse: number;
  priority: number;
  icon: string;
  type: number;
  personal: boolean;
  free: number;
  user: IUser;
  category: ICategory;
  saved: boolean;
};

export type CreatePromptReq = {
  titleVi?: string;
  titleEn?: string;
  descriptionEn?: string;
  descriptionVi?: string;
  categoryId?: number | null;
  imageId?: number;
  type?: number;
  sourceChat?: number | null;
  sourceImage?: number;
  guide?: string;
  personal?: boolean;
  ownerType?: number;
};

export type UpdatePromptReq = CreatePromptReq & {
  id: number;
};

export type GetPromptSearchDiscoverRes = {
  id: number;
  createdAt: string;
  deleted: boolean;
  numberUse: number;
  priority: number;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  icon: string;
  type: number;
  personal: boolean;
  free: number;
  hot?: boolean;
  trending?: boolean;
  user: IUser;
  category: ICategory;
  saved: boolean;
};

export type UserSavePromptRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  promptId: number;
  userId: number;
};

export type UserDeleteSavePromptRes = UserSavePromptRes;

export type PromptInitialState = {
  pending?: boolean;
  error?: boolean;
  loadingMore?: boolean;

  responsePromptList?: BaseRes<PromptRes[]>;
  responsePromptListUnlimit?: BaseRes<PromptRes[]>;
  responsePromptListUnlimitPersonal?: BaseRes<PromptRes[]>;
  responsePromptListFree?: PromptRes[];
  responseJobByCategory?: JobByCategoryResponse[];
  responsePromptUsed?: BaseRes<UsePrompt>;
  responseSuggestionPrompt?: BaseRes<GetPromptAssistantRes[]>;

  pendingGetListPrompt?: boolean;
  pendingGetDetailPrompt?: boolean;
  pendingAddLike?: boolean;
  pendingPostComment?: boolean;
  pendingGetPostComment?: boolean;
  pendingGetPromptCommunities?: boolean;
  pendingCreatePrompt?: boolean;
  pendingTrainAssisatnt?: boolean;
  pendingGetPromptDiscover?: boolean;
  pendingUserSaveDelete?: boolean;
  pendingDeletePrompt?: boolean;
  pendingRemoveFile?: boolean;

  resListPrompt?: BaseRes<PromptRes[]>;
  resDetailPrompt?: BaseRes<PromptRes>;
  resAddLikePrompt?: PromptRes;
  resPostComment?: AddPostCommentRes;
  resGetPostComments?: BaseRes<GetPostCommentsRes[]>;
  resGetPromptCommunities?: GetPromptCommunitiesRes;
  resGetPromptPersonal?: GetPromptPersonalRes;
  resCreatePrompt?: any;
  resUpdatePrompt?: any;
  resGetPromptDiscover?: BaseRes<GetPromptAssistantRes[]>;
};
