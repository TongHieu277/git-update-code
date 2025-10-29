/* eslint-disable @typescript-eslint/no-explicit-any */

import type { BaseRes, IdReq } from '@/types/api';
import type {
  AddPostCommentReq,
  AddPostCommentRes,
  CreatePromptReq,
  GetListPromptReq,
  GetPostCommentsReq,
  GetPostCommentsRes,
  GetPromptAssistantRes,
  GetPromptCommunitiesReq,
  GetPromptCommunitiesRes,
  GetPromptPersonalRes,
  PromptRes,
  UpdatePromptReq,
  UserDeleteSavePromptRes,
  UserSavePromptRes,
} from '@/types/api/prompt';

import { createAction } from '@reduxjs/toolkit';

import axiosInstance from '@/config/api';
import { TypeApi } from '@/config/enum';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const getSuggestionPrompt = createMyOwnAsyncThunk<BaseRes<GetPromptAssistantRes[]>, GetListPromptReq>(
  'prompt/get_suggestion_prompt',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/prompt/suggestion${generateRequestParams(req)}`);
    return data;
  },
);

export const resetResponsePrompt = createAction<undefined>('prompt/reset_prompt');
export const resetResponsePromptUnlimited = createAction<undefined>('prompt/reset_prompt_unlimited');

/**
 * * Date: 28/02/2025
 * * New prompt
 * * Start
 */

export const getListPrompt = createMyOwnAsyncThunk<{ typeApi: TypeApi; data: BaseRes<PromptRes[]> }, GetListPromptReq>(
  'prompt/get_list_prompt',
  async ({ typeApi, ...req }) => {
    const { data } = await axiosInstance.get(`v1/prompt/get-list-prompt${generateRequestParams(req)}`);
    return { data, typeApi: typeApi! };
  },
);

export const getDetailPrompt = createMyOwnAsyncThunk<BaseRes<PromptRes>, IdReq>(
  'prompt/get_detail_prompt',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/prompt/get-detail-prompt${generateRequestParams(req)}`);
    return data;
  },
);

export const addLikePrompt = createMyOwnAsyncThunk<BaseRes<PromptRes>, IdReq>('prompt/add_like_prompt', async (req) => {
  const { data } = await axiosInstance.post(`v1/prompt/like`, req);
  return data;
});

export const updateLikePrompt = createAction<{ like: number }>('prompt/update_like_prompt');

export const getPostComments = createMyOwnAsyncThunk<BaseRes<GetPostCommentsRes[]>, GetPostCommentsReq>(
  'prompt/get-post-comments',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/log/get-comments-by-id${generateRequestParams(req)}`);
    return data;
  },
);

export const addPostComment = createMyOwnAsyncThunk<BaseRes<AddPostCommentRes>, AddPostCommentReq>(
  'prompt/add_post_prompt',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/log/post-comments-by-id`, req);
    return data;
  },
);

export const getPromptCommunityWorkspace = createMyOwnAsyncThunk<
  BaseRes<GetPromptCommunitiesRes>,
  GetPromptCommunitiesReq
>('prompt/get_prompt_community_workspace', async (req) => {
  const { data } = await axiosInstance.get(`v3/prompt/home${generateRequestParams(req)}`);
  return data;
});

export const getPromptPersonalWorkSpace = createMyOwnAsyncThunk<BaseRes<GetPromptPersonalRes>, GetPromptCommunitiesReq>(
  'prompt/get_prompt_personal_workspace',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/prompt/my-home${generateRequestParams(req)}`);
    return data;
  },
);

export const getPromptSearchDiscover = createMyOwnAsyncThunk<
  { data: BaseRes<GetPromptAssistantRes[]>; typeApi?: TypeApi },
  GetPromptCommunitiesReq
>('prompt/get_prompt_search_discover', async ({ typeApi, ...req }) => {
  const { data } = await axiosInstance.get(`v3/prompt/list${generateRequestParams(req)}`);
  return { data, typeApi };
});

export const cretaePrompt = createMyOwnAsyncThunk<any, CreatePromptReq>('prompt/create-prompt', async (req) => {
  const { data } = await axiosInstance.post('v3/prompt/create-prompt', req);

  return data;
});

export const updatePrompt = createMyOwnAsyncThunk<any, UpdatePromptReq>('prompt/update-prompt', async (req) => {
  const { data } = await axiosInstance.put(`v1/prompt/update/${req.id}`, req);

  return data;
});

export const trainAssistantUpload = createMyOwnAsyncThunk<BaseRes<PromptRes>, { code: string; file: File[] }>(
  'prompt/train-assistant-prompt',
  async (req) => {
    const formData = new FormData();
    for (let i = 0; i < req.file.length; i++) {
      formData.append('files', req.file[i]);
    }
    const { data } = await axiosInstance.put(`v1/chat-bot/train-files-assistant/${req.code}`, formData, {
      headers: {
        'content-type': 'multipart/form-data',
      },
    });

    return data;
  },
);

export const trainFilesAssistant = createMyOwnAsyncThunk<BaseRes<PromptRes>, { code: string; file: File[] }>(
  'prompt/train-files-assistant-prompt',
  async (req) => {
    const formData = new FormData();
    for (let i = 0; i < req.file.length; i++) {
      formData.append('files', req.file[i]);
    }

    const { data } = await axiosInstance.put(`v1/chat-bot/train-files-assistant/${req.code}`, formData, {
      headers: {
        'content-type': 'multipart/form-data',
      },
    });

    return data;
  },
);

export const promptUserSave = createMyOwnAsyncThunk<
  { data: BaseRes<UserSavePromptRes>; typeWordSpace?: number | string },
  { promptId: number; typeWordSpace?: number | string }
>('prompt/user-save-prompt', async ({ typeWordSpace, ...req }) => {
  const { data } = await axiosInstance.post('v3/prompt/user-save', req);

  return { data, typeWordSpace };
});

export const promptDeleteSave = createMyOwnAsyncThunk<
  { data: BaseRes<UserDeleteSavePromptRes>; typeWordSpace?: number | string },
  { promptId: number; typeWordSpace?: number | string }
>('prompt/user-delete-prompt', async ({ typeWordSpace, ...req }) => {
  const { data } = await axiosInstance.post('v3/prompt/delete-save', req);

  return { data, typeWordSpace };
});

export const deletePrompt = createMyOwnAsyncThunk<any, { id: number }>('prompt/delete-prompt', async (req) => {
  const { data } = await axiosInstance.delete(`v1/prompt/delete/${req.id}`);

  return data;
});

export const removeFile = createMyOwnAsyncThunk<BaseRes<any>, { id: number }>('chat/remove_file', async ({ id }) => {
  const { data } = await axiosInstance.delete(`v1/upload-file/delete/${id}`);
  return data;
});

export const resetResponseCreatePrompt = createAction<undefined>('prompt/reset-response-create-prompt');
export const resetResponseDetail = createAction<undefined>('prompt/reset-response-detail-prompt');
export const resetResGetPromptDiscover = createAction<undefined>('prompt/reset-response-prompt-discover');
