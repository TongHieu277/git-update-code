import { BaseRes } from '..';

export type CreateGroupReq = {
  name: string;
  workspaceId: number | undefined;
  description?: string;
};

export type CreateGroupRes = {
  id: number;
  name: string;
  description?: string;
  code: string;
  creatorId: number;
  workspaceId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
};

export type GetGroupDetailRes = {
  id: number;
  name: string;
  description?: string;
  code: string;
  creatorId: number;
  workspaceId: string;
  membersIdList: number[];
  promptsIdList: number[];
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
};

export type GetListGroupReq = {
  page: number;
  workspaceId?: number;
};

export type GetListGroupRes = {
  id: number;
  name: string;
  description?: string;
  code: string;
  workspaceId: string;
  creatorId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
};

export type UpdateGroupReq = {
  groupId: number;
  name: string;
  workspaceId: number;
  description?: string;
};

export type UpdateGroupRes = {
  id: number;
  name: string;
  description?: string;
  code: string;
  workspaceId: string;
  creatorId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
};

export type GroupInitialState = {
  pendingCreateGroup?: boolean;
  responseCreateGroup?: BaseRes<CreateGroupRes>;
  errorCreateGroup?: boolean;

  pendingGetGroupDetail?: boolean;
  responseGetGroupDetail?: BaseRes<GetGroupDetailRes>;
  errorGetGroupDetail?: boolean;

  pendingGetListGroup?: boolean;
  responseGetListGroup?: BaseRes<GetListGroupRes>;
  errorGetListGroup?: boolean;

  pendingUpdateGroup?: boolean;
  responseUpdateGroup?: BaseRes<UpdateGroupRes>;
  errorUpdateGroup?: boolean;
};
