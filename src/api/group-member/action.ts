import axiosInstance from '@/config/api';
import { BaseRes } from '@/types/api';
import {
  CreateMemberReq,
  CreateMemberRes,
  DeleteMemberReq,
  GetGroupPromptListReq,
  GetGroupPromptListRes,
} from '@/types/api/group-member';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const createGroupMember = createMyOwnAsyncThunk<BaseRes<CreateMemberRes>, CreateMemberReq>(
  'workspace-group/add-member',
  async (req) => {
    const { data } = await axiosInstance.post('v3/workspace-group/add-member', req);
    return data;
  },
);

export const deleteGroupMember = createMyOwnAsyncThunk<BaseRes<void>, DeleteMemberReq>(
  'workspace-group/delete-member',
  async (req) => {
    const { data } = await axiosInstance.post('v3/workspace-group/delete-member', req);
    return data;
  },
);

export const getGroupPromptList = createMyOwnAsyncThunk<BaseRes<GetGroupPromptListRes[]>, GetGroupPromptListReq>(
  'workspace-group/prompt-list',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/workspace-group/${req.id}/prompt-list${generateRequestParams(req)}`);
    return data;
  },
);
