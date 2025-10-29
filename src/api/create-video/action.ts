/* eslint-disable @typescript-eslint/no-explicit-any */
import type { TypeApi } from '@/config/enum';
import type { BaseRes } from '@/types/api';

import axiosInstance from '@/config/api';
import { GeneratePromptToImageWithDallERes } from '@/types/api/create-image';
import {
  GenerateAudioAndSubtitleReq,
  GenerateAudioAndSubtitleRes,
  GeneratePromptVideoHailuoReq,
  GeneratePromptVideoHailuoRes,
  GeneratePromptVideoKlingReq,
  GeneratePromptVideoKlingRes,
  GeneratePromptVideoRunwayReq,
  GeneratePromptVideoRunwayRes,
  GenMediaScriptFinalVideoRes,
  GenScenesByScriptReq,
  GenStoryByIdeaReq,
  GenStoryByWebsiteURLReq,
  GetAllMediaScriptReq,
  GetGenScenesScriptRes,
  GetHistoryCreateVideoReq,
  GetMediaScriptRes,
  GetScenesByScriptRes,
  HistoryCreateVideoRes,
  IScenesItem,
  MediaScriptCreateReq,
  ScriptIdReq,
  UpdateMediaScriptReq,
  UpdateSceneReq,
} from '@/types/api/create-video';
import { generateRequestParams } from '@/utils';
import { createAction } from '@reduxjs/toolkit';
import { createMyOwnAsyncThunk } from '..';

export const generateImageToVideoKling = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptVideoKlingRes>,
  GeneratePromptVideoKlingReq
>('create_video/gen-image-to-video-kling', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/gen-image-to-video-kling', req);
  return data;
});

export const getVideoKling = createMyOwnAsyncThunk<BaseRes<GeneratePromptVideoKlingRes>, { id: number; type?: number }>(
  'create_video/get-detail-kling',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-detail-kling${generateRequestParams(req)}`);
    return data;
  },
);

export const generateImageToVideoRunway = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptVideoRunwayRes>,
  GeneratePromptVideoRunwayReq
>('create_video/gen-image-to-video-runway', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/gen-image-to-video-runway', req);
  return data;
});

export const getVideoRunway = createMyOwnAsyncThunk<BaseRes<GeneratePromptVideoRunwayRes>, { id: number }>(
  'create_video/get-detail-runway',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-detail-runway${generateRequestParams(req)}`);
    return data;
  },
);

export const generateImageToVideoHailuo = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptVideoHailuoRes>,
  GeneratePromptVideoHailuoReq
>('create_video/gen-image-to-video-hailuo', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/gen-video-hailuo', req);
  return data;
});

export const getVideoHailuo = createMyOwnAsyncThunk<BaseRes<GeneratePromptVideoHailuoRes>, { id: number }>(
  'create_video/get-detail-hailuo',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-detail-hailuo${generateRequestParams(req)}`);
    return data;
  },
);

export const getHistoryCreateVideo = createMyOwnAsyncThunk<
  { typeApi: TypeApi; data: BaseRes<HistoryCreateVideoRes[]> },
  GetHistoryCreateVideoReq
>('create_video/get_history_create_image', async ({ typeApi, ...req }) => {
  const { data } = await axiosInstance.get(`v1/gen-file/get-all${generateRequestParams(req)}`);

  return { data, typeApi };
});

export const getMediaScripts = createMyOwnAsyncThunk<
  { data: BaseRes<GetMediaScriptRes[]>; typeApi: number },
  GetAllMediaScriptReq
>('create_video/get-media-script', async ({ typeApi, ...req }) => {
  const { data } = await axiosInstance.get(`v1/media-script/get-all${generateRequestParams(req)}`);
  return { data, typeApi };
});

export const getDetailMediaScript = createMyOwnAsyncThunk<BaseRes<GetMediaScriptRes>, ScriptIdReq>(
  'create_video/get-detail-media-script',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/media-script/get-detail${generateRequestParams(req)}`);
    return data;
  },
);

export const createMediaScript = createMyOwnAsyncThunk<BaseRes<any>, MediaScriptCreateReq>(
  'create_video/create-media-script',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/media-script/create`, req);
    return data;
  },
);

export const genStoryByIdea = createMyOwnAsyncThunk<BaseRes<any>, GenStoryByIdeaReq>(
  'create_video/gen-by-idea',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/media-script/gen-story-by-idea`, req);
    return data;
  },
);

export const genStoryByWebsiteURL = createMyOwnAsyncThunk<BaseRes<any>, GenStoryByWebsiteURLReq>(
  'create_video/gen-story-by-website-url',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/media-script/gen-story-by-url`, req);
    return data;
  },
);

export const generateAudioAndSubtitleVideo = createMyOwnAsyncThunk<
  BaseRes<GenerateAudioAndSubtitleRes>,
  GenerateAudioAndSubtitleReq
>('create_video/generate-audio-and-subtitle-video', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/gen-audio-and-subtitle-video', req);
  return data;
});

export const updateMediaScript = createMyOwnAsyncThunk<BaseRes<any>, UpdateMediaScriptReq>(
  'create_video/update-media-script',
  async ({ scriptId, ...req }) => {
    const { data } = await axiosInstance.put(`v1/media-script/update/${scriptId}`, req);
    return data;
  },
);

export const updateScene = createMyOwnAsyncThunk<{ data: BaseRes<IScenesItem>; checkType?: number }, UpdateSceneReq>(
  'create_video/update-media-scene',
  async ({ checkType, id, ...req }) => {
    const { data } = await axiosInstance.put(`v1/scene/update/${id}`, req);
    return { data, checkType };
  },
);

export const genMediaScriptFinalVideo = createMyOwnAsyncThunk<BaseRes<GenMediaScriptFinalVideoRes>, ScriptIdReq>(
  'create_video/gen-media-script-final-video',
  async (req) => {
    const { data } = await axiosInstance.post('v1/media-script/gen-final-videos', req);
    return data;
  },
);

export const genCharacter = createMyOwnAsyncThunk<BaseRes<any>, ScriptIdReq>(
  'create_video/gen-character',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/media-script/gen-character`, req);
    return data;
  },
);

export const genScenesByScript = createMyOwnAsyncThunk<BaseRes<GetGenScenesScriptRes[]>, GenScenesByScriptReq>(
  'create_video/gen-scenes-by-script',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/scene/gen-scenes-by-script`, req);
    return data;
  },
);

export const getScenesByScript = createMyOwnAsyncThunk<BaseRes<GetScenesByScriptRes>, GenScenesByScriptReq>(
  'create_video/get-scenes-by-script',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/scene/get-scenes-by-script${generateRequestParams(req)}`);
    return data;
  },
);

export const genPromptByScene = createMyOwnAsyncThunk<BaseRes<IScenesItem>, GenScenesByScriptReq>(
  'create_video/gen-prompt-by-scenes',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/scene/gen-prompt-by-scene`, req);
    return data;
  },
);

export const generateAudioVideo = createMyOwnAsyncThunk<
  BaseRes<GenerateAudioAndSubtitleRes>,
  GenerateAudioAndSubtitleReq
>('create_video/generate-audio-video', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/gen-audio-video', req);
  return data;
});

export const resetResponseGeneratePromptVideo = createAction<undefined>(
  'create_video/reset_response_generate_prompt_video',
);

export const resetResponseMediaScript = createAction<undefined>('create_video/reset_response_media_script');
export const updateSceneInPart = createAction<GeneratePromptToImageWithDallERes | undefined>(
  'create_video/update_scene_in_part',
);
export const pendingSocketVideo = createAction<boolean>('create_video/pending_socket_video');
