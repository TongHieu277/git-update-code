import type { TypeApi } from '@/config/enum';
import type { BaseRes } from '@/types/api';
import type {
  ChangeBackgroundRequest,
  ChangeBackgroundResponse,
  GenerateFromPromptToImageReq,
  GeneratePromptImageToImage,
  GeneratePromptToImageLeonardoRes,
  GeneratePromptToImageMidjourneyoRes,
  GeneratePromptToImageWithDallERes,
  GetChildImageReq,
  GetHistoryCreateImageReq,
  GetHistoryRemoveImageReq,
  GetImageDetailRes,
  HistoryCreateImageResponse,
  HistoryImageMessageResponse,
  ImageByGenerationIdResponse,
  ModelGenerateFileResponse,
  UploadImageBotSuccess,
} from '@/types/api/create-image';

import { createAction } from '@reduxjs/toolkit';

import axiosInstance from '@/config/api';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const getModelGenerateImageWithLeonardo = createMyOwnAsyncThunk<BaseRes<ModelGenerateFileResponse[]>, undefined>(
  'upload_file/get_model_generate_file',
  async () => {
    const { data } = await axiosInstance.get('v1/gen-file/get-model');
    return data;
  },
);

export const generatePromptToImageWithDallE = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptToImageWithDallERes>,
  GenerateFromPromptToImageReq
>('upload_file/generate_prompt_to_image_with_dall_e', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/convert-prompt-to-image', req);
  return data;
});

export const generatePromptToImageWithGPT = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptToImageWithDallERes>,
  GenerateFromPromptToImageReq
>('upload_file/generate_prompt_to_image_with_gpt', async (req) => {
  const formData = new FormData();
  formData.append('n', req.n.toString());
  formData.append('width', `${req.width}`);
  formData.append('height', `${req.height}`);
  formData.append('model', `${req.model}`);
  formData.append('prompt', `${req.prompt}`);
  formData.append('promptVi', `${req.promptVi}`);

  if (req.file) {
    for (let i = 0; i < req.file.length; i++) {
      const file = req.file[i].originFileObj;
      if (file) {
        formData.append('files', file);
      }
    }
  }

  const { data } = await axiosInstance.post(`v1/gen-file/edit-image`, formData, {
    headers: {
      'content-type': 'multipart/form-data',
    },
  });
  return data;
});

export const getHistoryCreateImage = createMyOwnAsyncThunk<
  { typeApi: TypeApi; data: BaseRes<HistoryCreateImageResponse[]> },
  GetHistoryCreateImageReq
>('chat/get_history_create_image', async ({ typeApi, ...req }) => {
  const { data } = await axiosInstance.get(`v1/gen-file/get-all${generateRequestParams(req)}`);

  return { data, typeApi };
});

export const generatePromptToImageWithMidjourney = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptToImageMidjourneyoRes>,
  GenerateFromPromptToImageReq
>('create-image/convert-prompt-to-image-midjourney', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/convert-prompt-to-image-midjourney', req);
  return data;
});

export const generatePromptToImageLeonardo = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptToImageLeonardoRes>,
  GenerateFromPromptToImageReq
>('create-image/convert-prompt-to-image-leonardo', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/convert-prompt-to-image-leonardo', req);
  return data;
});

export const generatePromptToImage = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptToImageLeonardoRes>,
  GenerateFromPromptToImageReq
>('create-image/convert-prompt-to-image', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/text-to-image', req);
  return data;
});

export const generatePromptImageToImage = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptImageToImage>,
  GenerateFromPromptToImageReq
>('create-image/convert-image-to-image', async (req) => {
  const formData = new FormData();
  formData.append('n', req.n.toString());
  formData.append('width', `${req.width}`);
  formData.append('height', `${req.height}`);
  formData.append('model', `${req.modelId}`);
  formData.append('source', `${req.source}`);
  formData.append('prompt', `${req.prompt}`);
  formData.append('promptVi', `${req.promptVi}`);
  if (req.file) {
    for (let i = 0; i < req.file.length; i++) {
      const file = req.file[i].originFileObj;
      if (file) {
        formData.append('file', file);
      }
    }
  }
  const { data } = await axiosInstance.post('v1/gen-file/image-to-image', formData, {
    headers: {
      'content-type': 'multipart/form-data',
    },
  });
  return data;
});

export const getChildImageMidjourney = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptToImageWithDallERes>,
  GetChildImageReq
>('create-image/get-child-image-midjourney', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/get-child-image-midjourney', req);
  return data;
});

export const getImageById = createMyOwnAsyncThunk<BaseRes<HistoryCreateImageResponse>, { id: number }>(
  'create-image/get_file_image',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-image-by-id${generateRequestParams(req)}`);
    return data;
  },
);

export const getImageLeonardo = createMyOwnAsyncThunk<BaseRes<GeneratePromptToImageLeonardoRes>, { id: number }>(
  'create-image/get-image-by-leonardo',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-image-by-generation-id${generateRequestParams(req)}`);
    return data;
  },
);

export const changeBackground = createMyOwnAsyncThunk<ChangeBackgroundResponse, ChangeBackgroundRequest>(
  'chat/change_background',
  async (req) => {
    const { data } = await axiosInstance.post('v1/gen-file/change-background', req);
    return data.data;
  },
);

export const uploadImageBot = createMyOwnAsyncThunk<
  { type?: string; data: BaseRes<UploadImageBotSuccess> },
  { type: string; payload: File }
>('chat/upload_image_bot', async ({ type, payload }) => {
  const formData = new FormData();
  formData.append('file', payload);
  const { data } = await axiosInstance.post(`v1/upload-file/image-bot`, formData, {
    headers: {
      'content-type': 'multipart/form-data',
    },
  });
  return { type, data };
});

export const getHistoryRemoveImage = createMyOwnAsyncThunk<
  BaseRes<HistoryCreateImageResponse[]>,
  GetHistoryRemoveImageReq
>('create/get_history_image', async (req) => {
  const { data } = await axiosInstance.get(`v1/gen-file/get-all${generateRequestParams(req)}`);

  return data;
});

export const updateHistoryRemoveImage = createAction<HistoryImageMessageResponse | undefined>(
  'create-image/update_history_remove_image',
);

export const resetResponseCreateImage = createAction<undefined>('create-image/reset_response_create_image');

export const removeResponseUploadBackground = createAction<undefined>('chat/reset_remove_background');

export const deleteHistoryCreateImage = createMyOwnAsyncThunk<BaseRes<HistoryCreateImageResponse[]>, { id: number }>(
  'chat/delete_history_create_image',
  async ({ id }) => {
    const { data } = await axiosInstance.delete(`v1/gen-file/delete/${id}`);
    return data;
  },
);

export const getImageByGenerationId = createMyOwnAsyncThunk<BaseRes<ImageByGenerationIdResponse>, { id: number }>(
  'chat/get_image_by_generation_id',
  async ({ id }) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-image-by-generation-id?id=${id}`);
    return data;
  },
);

export const getImageDetail = createMyOwnAsyncThunk<BaseRes<GetImageDetailRes>, { id: number }>(
  'create_image/get_image_detail',
  async ({ id }) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-detail?id=${id}`);
    return data;
  },
);

export const convertPrompToImagImagen3 = createMyOwnAsyncThunk<
  BaseRes<GeneratePromptToImageLeonardoRes>,
  GenerateFromPromptToImageReq
>('create_image/convert-prompt-to-imag-imagen3', async (req) => {
  const { data } = await axiosInstance.post(`v1/gen-file/convert-prompt-to-imag-imagen3`, req);
  return data;
});

export const changeResponseHistoryCreateImage = createAction<HistoryCreateImageResponse>(
  'chat/change_response_history_create_image',
);

export const resetResponseImageByGenerationId = createAction<undefined>('chat/reset_response_image_by_generation_id');

export const resetResponseGetChildImage = createAction<undefined>('create-image/reset_response_get_child_image');
export const resetConvertPromptMidjourney = createAction<undefined>('create-image/reset_convert_propmt');
export const updatePendingGenerate = createAction<boolean>('create-image/update_loading');

export const resetResponseGeneratePromptToImageWithDallE = createAction<undefined>(
  'chat/reset_response_generate_prompt_to_image_with_dall_e',
);

export const resetResponseGeneratePromptToImageWithGPT = createAction<undefined>(
  'chat/reset_response_generate_prompt_to_image_with_gpt',
);

export const resetResponseGeneratePromptToImageWithLeonardo = createAction<undefined>(
  'chat/reset_response_generate_prompt_to_image_with_leonardo',
);

export const updateHistoryCreateImage = createAction<HistoryCreateImageResponse | undefined>(
  'create-image/update_history_create_image',
);
