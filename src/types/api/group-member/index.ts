import { BaseRes } from '..';

export type CreateMemberReq = {
  emails: string[];
  groupId?: number;
};

export type CreateMemberRes = Member[];

export type Member = {
  id: number;
  userId: number;
  groupId: number;
  workspaceMemberId: number;
  role: string;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  user: WorkspaceUser;
};

export type WorkspaceUser = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  email: string;
  phone: string;
  isAccept: boolean;
  idOpenAi: string;
  role: string;
  name: string;
  parentId: number;
  address: string;
  code: string;
  agentCode: string;
  note: string;
  status: string;
  chatSummary: ChatSummary;
};

export type ChatSummary = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  userId: number;
  lastId: number;
  summary: string;
  type: number;
};

export type DeleteMemberReq = { userIds: number[] | undefined; groupId: number | undefined };

export type GetGroupPromptListRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  code: string;
  categoryId: number;
  userId: number;
  chatId: number;
  numberUse: number;
  numberUser: number;
  like: number;
  priority: number;
  price: number;
  ownerType: string;
  jobId: number;
  sourceChat: number;
  sourceImage: number;
  sourceVideo: number;
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  relationId: string;
  vectorStoreId: string;
  guide: string;
  icon: string;
  type: string;
  personal: boolean;
  hot: boolean;
  trending: boolean;
  free: number;
  user: {
    name: string;
    id: number;
    imageUrl: string;
  };
  saved: boolean;
  numSaved: number;
  category: {
    name: string;
    id: number;
    imageUrl: string;
  };
  uploadFiles: {
    id: number;
    createdAt: string;
    updatedAt: string;
    deleted: boolean;
    originUrl: string;
    thumbUrl: string;
    type: string;
    nameFile: string;
    mimeType: string;
    status: string;
    chatBotCode: string;
    pathFile: string;
    capacity: number;
  }[];
};

export type GetGroupPromptListReq = {
  id: number;
  keyword?: string;
};

export type GetGroupConversationListReq = {
  id: number;
  page: number;
  keyword?: string;
};

export type GetGroupConversationListRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  title: string;
  userId: number;
  promptId: number;
  workspaceId: number;
  workspaceGroupId: number;
  type: string;
  emailCustomer: string;
  orderId: number;
  source: number;
  chatBotId: number;
  summarized: string;
  senderId: string;
  groupId: string;
  ratingContent: string;
  rate: number;
  autoReply: string;
  tag: number;
  partnerConversationId: string;
  note: string;
};

export type MemberInitialState = {
  pendingcreateGroupMember?: boolean;
  responsecreateGroupMember?: BaseRes<CreateMemberRes>;
  errorcreateGroupMember?: boolean;

  pendingDeleteGroupMember?: boolean;
  responseDeleteGroupMember?: BaseRes<void>;
  errorDeleteGroupMember?: boolean;

  pendingGroupPromptList?: boolean;
  responseGroupPromptList?: BaseRes<GetGroupPromptListRes[]>;
  errorGroupPromptList?: boolean;

  pendingGetGroupConversationList?: boolean;
  responseGetGroupConversationList?: BaseRes<GetGroupConversationListRes[]>;
  errorGetGroupConversationList?: boolean;
};
