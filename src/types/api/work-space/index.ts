import { BaseRes } from '..';

export type CreateWorkspaceReq = {
  name: string;
  description?: string;
};

export type CreateWorkspaceRes = {
  id: number;
  name: string;
  description?: string;
  code: string;
  creatorId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
};

export type GetWorkspaceMyselfRes = {
  id: number;
  name: string;
  description: string;
  code: string;
  creatorId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  workspaceGroups: WorkspaceGroup[];
};

export type WorkspaceGroup = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  creatorId: number;
  code: string;
  name: string;
  description: string;
  workspaceId: number;
  membersIdList: number[];
  promptsIdList: number[];
};

export type CreateWorkspaceGroupReq = {
  name: string;
  description?: string;
  workspaceId?: number;
};

export type CreateWorkspaceGroupRes = {
  workspaceGroup: WorkspaceGroup;
  members: WorkspaceGroupMember[];
};

export type WorkspaceGroupMember = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  userId: number;
  groupId: number;
  workspaceMemberId: number;
  role: string;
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
  avatar?: {
    id: number;
    createdAt: string;
    updatedAt: string;
    deleted: boolean;
    originUrl: string;
    thumbUrl?: string;
    type: string;
    nameFile: string;
    mimeType: string;
    status: string;
    chatBotCode?: string;
    pathFile?: string;
    capacity: number;
  };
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

export type GetWorkspaceMemberListReq = {
  id: number | undefined;
  page: number;
  keyword?: string;
};

export type GetWorkspaceMemberListRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  userId: number;
  groupId: number;
  workspaceId: number;
  role: number;
  user: WorkspaceUser;
  groupName: string;
};

export type getWorkspaceGroupListReq = {
  workspaceId: number | undefined;
  keyword?: string;
};

export type GetWorkspaceGroupListRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  creatorId: number;
  code: string;
  name: string;
  description: string;
  workspaceId: number;
  memberCount: number;
  membersIdList: number[];
  promptsIdList: number[];
};

export type getWorkspacePromptListReq = {
  id: number | undefined;
  keyword?: string;
};

export type GetWorkspacePromptListRes = {
  createdList: Prompt[];
  usingList: Prompt[];
};

export type Prompt = {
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

export type AddMemberDepartmentsReq = {
  emails: string[];
  groupId: number;
};

export type ActivePromptRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  workspaceId: number;
  promptId: number;
  creatorId: number;
  type: number;
  status: string;
};

export type ActivePromptReq = {
  id: number | undefined;
  status: number;
  promptId: number;
};

export type getWorkspaceFileListReq = {
  id: number | undefined;
  page: number;
};

export type getWorkspaceFileListRes = {
  user: {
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
    avatarId: number;
    address: string;
    code: string;
    agentCode: string;
    note: string;
    status: string;
  };
  file: {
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
  };
  description: string;
  amount: number;
  createdAt: string;
};

export type WorkspaceInitialState = {
  pendingAddMember?: boolean;

  pendingCreateWorkspace?: boolean;
  responseCreateWorkspace?: BaseRes<CreateWorkspaceRes>;
  errorCreateWorkspace?: boolean;

  pendingGetWorkspaceMyself?: boolean;
  responseGetWorkspaceMyself?: BaseRes<GetWorkspaceMyselfRes>;
  errorGetWorkspaceMyself?: boolean;

  pendingCreateWorkspaceGroup?: boolean;
  responseCreateWorkspaceGroup?: BaseRes<CreateWorkspaceGroupRes>;
  errorCreateWorkspaceGroup?: boolean;

  pendingDeleteWorkspaceGroup?: boolean;
  responseDeleteWorkspaceGroup?: BaseRes<void>;
  errorDeleteWorkspaceGroup?: boolean;

  pendingGetWorkspaceMemberList?: boolean;
  responseGetWorkspaceMemberList?: BaseRes<GetWorkspaceMemberListRes[]>;
  errorGetWorkspaceMemberList?: boolean;

  pendingGetWorkspaceGroupList?: boolean;
  responseGetWorkspaceGroupList?: BaseRes<GetWorkspaceGroupListRes[]>;
  errorGetWorkspaceGroupList?: boolean;

  pendingGetWorkspacePromptList?: boolean;
  responseGetWorkspacePromptList?: BaseRes<GetWorkspacePromptListRes>;
  errorGetWorkspacePromptList?: boolean;

  pendingActivePromptList?: boolean;
  responseActivePromptList?: BaseRes<ActivePromptRes>;
  errorActivePromptList?: boolean;

  pendingGetWorkspaceFileList?: boolean;
  responseGetWorkspaceFileList?: BaseRes<getWorkspaceFileListRes[]>;
  errorGetWorkspaceFileList?: boolean;
};
