import { BaseRes } from '..';

export type GetWorkspacePieChartReq = {
  workspaceId: number;
};

export type GetWorkspacePieChartRes = {
  workspaceId: number;
  totalTokens: number;
  tokenInfos: TokenInfo[];
};

export type TokenInfo = {
  name: string;
  usedTokens: number;
};

//
export type GetWorkspaceLineChartReq = {
  workspaceId: number;
  type: string;
};

export type GetWorkspaceLineChartRes = {
  name: string;
  usedTokens: UsedTokens[];
};

export type UsedTokens = {
  usedToken: number;
  date: number;
  month: number;
  year: number;
};

//
export type GetWorkspaceOrdersReq = {
  page: number;
  workspaceId: number;
};

export type GetWorkspaceOrdersRes = {
  id: number;
  createdAt: string;
  deleted: boolean;
  code: string;
  userId: number;
  packageId: number;
  price: number;
  users: number;
  status: number;
  licenseId: number;
  name: string;
  email: string;
  address: string;
  phone: string;
  expirationDate: string;
  block: number;
  packageName: string;
  commissionAmount: number;
  paymentGateway: number;
  licenseType: number;
};

//
export type GetWorkspaceGroupsPopularReq = {
  workspaceId: number;
};

export type GetWorkspaceGroupsPopularRes = {
  groupId: number;
  code: string;
  name: string;
  memberCount: number;
  usedToken: number;
};

//
export type GetWorkspaceMemberListReq = {
  workspaceId: number;
};

export type GetWorkspaceMemberListRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  userId: number;
  groupId: number;
  workspaceMemberId: number;
  role: string;
  user: {
    id: number;
    createdAt: string;
    email: string;
    phone?: string;
    role: string;
    name: string;
    parentId?: number;
    address?: string;
    code?: string;
    agentCode?: string;
    note?: string;
    category?: {
      id: number;
      createdAt: string;
      updatedAt: string;
      deleted: boolean;
      title: string;
      icon?: string;
      categoryId: number;
      titleVi?: string;
      type: string;
    }[];
    token?: string;
    packageId?: number;
    expirationDate?: string;
    credit?: number;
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
  };
  groupName: string;
};

export type WorkspaceDashboardInitialState = {
  pendingAddMember?: boolean;

  pendingGetWorkspacePieChart?: boolean;
  responseGetWorkspacePieChart?: BaseRes<GetWorkspacePieChartRes>;
  errorGetWorkspacePieChart?: boolean;

  pendingGetWorkspaceLineChart?: boolean;
  responseGetWorkspaceLineChart?: BaseRes<GetWorkspaceLineChartRes[]>;
  errorGetWorkspaceLineChart?: boolean;

  pendingGetWorkspaceOrders?: boolean;
  responseGetWorkspaceOrders?: BaseRes<GetWorkspaceOrdersRes[]>;
  errorGetWorkspaceOrders?: boolean;

  pendingGetWorkspaceGroupsPopular?: boolean;
  responseGetWorkspaceGroupsPopular?: BaseRes<GetWorkspaceGroupsPopularRes[]>;
  errorGetWorkspaceGroupsPopular?: boolean;

  pendingGetWorkspaceMemberList?: boolean;
  responseGetWorkspaceMemberList?: BaseRes<GetWorkspaceMemberListRes[]>;
  errorGetWorkspaceMemberList?: boolean;
};
