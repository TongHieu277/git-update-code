/* eslint-disable @typescript-eslint/no-explicit-any */

import axiosInstance from '@/config/api';
import { BaseRes } from '@/types/api';
import {
  ActivePromptReq,
  ActivePromptRes,
  AddMemberDepartmentsReq,
  CreateWorkspaceGroupReq,
  CreateWorkspaceGroupRes,
  CreateWorkspaceReq,
  CreateWorkspaceRes,
  getWorkspaceFileListReq,
  getWorkspaceFileListRes,
  getWorkspaceGroupListReq,
  GetWorkspaceGroupListRes,
  GetWorkspaceMemberListReq,
  GetWorkspaceMemberListRes,
  GetWorkspaceMyselfRes,
  getWorkspacePromptListReq,
  GetWorkspacePromptListRes,
} from '@/types/api/work-space';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const createWorkspace = createMyOwnAsyncThunk<BaseRes<CreateWorkspaceRes>, CreateWorkspaceReq>(
  'workspace/add',
  async (req) => {
    const { data } = await axiosInstance.post('v3/workspace/add', req);
    return data;
  },
);

export const getWorkspaceMyself = createMyOwnAsyncThunk<BaseRes<GetWorkspaceMyselfRes>, void>(
  'workspace/my-self',
  async () => {
    const { data } = await axiosInstance.get(`v3/workspace/my-self`);
    return data;
  },
);

export const createWorkspaceGroup = createMyOwnAsyncThunk<BaseRes<CreateWorkspaceGroupRes>, CreateWorkspaceGroupReq>(
  'workspace/add-group',
  async (req) => {
    const { data } = await axiosInstance.post('v3/workspace/add-group', req);
    return data;
  },
);

export const deleteWorkspaceGroup = createMyOwnAsyncThunk<BaseRes<void>, { ids: number[] | undefined }>(
  'workspace/delete-group',
  async (req) => {
    const { data } = await axiosInstance.post('v3/workspace/delete-group', req);
    return data;
  },
);

export const getWorkspaceMemberList = createMyOwnAsyncThunk<
  BaseRes<GetWorkspaceMemberListRes[]>,
  GetWorkspaceMemberListReq
>('workspace/member-list', async (req) => {
  const { data } = await axiosInstance.get(`v3/workspace/${req.id}/member-list${generateRequestParams(req)}`);
  return data;
});

export const getWorkspaceGroupList = createMyOwnAsyncThunk<
  BaseRes<GetWorkspaceGroupListRes[]>,
  getWorkspaceGroupListReq
>('workspace/group-list', async (req) => {
  const { data } = await axiosInstance.get(`v3/workspace/group-list${generateRequestParams(req)}`);
  return data;
});

export const getWorkspacePromptList = createMyOwnAsyncThunk<
  BaseRes<GetWorkspacePromptListRes>,
  getWorkspacePromptListReq
>('workspace/prompt-list', async ({ id, ...req }) => {
  const { data } = await axiosInstance.get(`v3/workspace/${id}/prompt-list${generateRequestParams(req)}`);
  return data;
});

export const addMemberDepartments = createMyOwnAsyncThunk<BaseRes<any>, AddMemberDepartmentsReq>(
  'workspace-dashboard/add-member-departments',
  async (req) => {
    const { data } = await axiosInstance.post(`v3/workspace-group/add-member`, req);
    return data;
  },
);

export const activePromptWorkspace = createMyOwnAsyncThunk<BaseRes<ActivePromptRes>, ActivePromptReq>(
  'workspace/active-prompt',
  async ({ id, ...req }) => {
    const { data } = await axiosInstance.post(`v3/workspace/${id}/active-prompt${generateRequestParams({ id })}`, req);
    return data;
  },
);

export const getWorkspaceFileList = createMyOwnAsyncThunk<BaseRes<getWorkspaceFileListRes[]>, getWorkspaceFileListReq>(
  'workspace/file-used',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/workspace/${req.id}/file-used${generateRequestParams(req)}`);
    return data;
  },
);
