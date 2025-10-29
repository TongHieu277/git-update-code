import type { GenFileType, TypeApi } from '@/config/enum';
import { UploadFile } from 'antd';
import type { BaseRes } from '..';

export type GetChildImageReq = {
  index: number;
  id: number;
};

export type GeneratePromptImageToImage = {
  height: number;
  width: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  userId: number;
  generationId: number;
  n: number;
  pathFile: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
};

export type GeneratePromptToImageWithDallERes = {
  height: number;
  width: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  userId: number;
  generationId: number;
  n: number;
  pathFile: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
  file?: UploadFile;
};

export type GenerateFromPromptToImageReq = {
  prompt?: string;
  promptVi?: string;
  width?: number;
  height?: number;
  modelId?: string;
  model?: string;
  n: number;
  seed?: string;
  file?: UploadFile[];
  source?: GenFileType;
};

export type ModelGenerateFileResponse = {
  id: string;
  name: string;
  description: string;
  nsfw: boolean;
  featured: boolean;
  generated_image?: {
    id: string;
    url: string;
  };
};

export type GetHistoryImages = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  width: number;
  height: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  pathFile?: string;
  userId: number;
  generationId: string;
  status: string;
  n: number;
};

export type GetImageResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  width: number;
  height: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  pathFile: string;
  userId: number;
  generationId: string;
  status: string;
  n: number;
  contentType?: number;
};

export type UploadImageBotSuccess = {
  originUrl: string;
  thumbUrl: string;
};

export type ChangeBackgroundResponse = {
  height: number;
  width: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  userId: number;
  generationId: number;
  n: number;
  pathFile: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
};

export type ChangeBackgroundRequest = {
  promptVi: string;
  prompt: string;
  url: string;
};

export type HistoryImageMessageResponse = {
  title?: string;
  mediaUrl?: string;
  role: string;
  id?: number;
};

export type HistoryCreateImageResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  width: number;
  height: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  pathFile?: string;
  userId: number;
  generationId: string;
  status: string;
  n: number;
  contentType: number;
};

export type GetHistoryRemoveImageReq = {
  page?: number;
  type?: number;
};

export type GetHistoryCreateImageReq = {
  page: number;
  typeApi: TypeApi;
  type: GenFileType;
};

export type GeneratePromptToImageLeonardoRes = GeneratePromptToImageWithDallERes;
export type GeneratePromptToImageMidjourneyoRes = GeneratePromptToImageWithDallERes;
export type GeneratePromptImageToImageRes = GeneratePromptImageToImage;

export type ImageByGenerationIdResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  width: number;
  height: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  pathFile?: string;
  userId: number;
  generationId: string;
  status: string;
  n: number;
};

export type GetImageDetailRes = ImageByGenerationIdResponse;

export type CreateImageInitState = {
  pendingGetHistoryCreateImage?: boolean;
  pendingUpload?: boolean;
  pendingRemoveBackground?: boolean;
  pendingGetRemoveImages?: boolean;
  pending?: boolean;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  responseConvertPromptLeonardo?: any;

  responseUploadLogoCompany?: UploadImageBotSuccess;
  responseUploadRemoveBackground?: UploadImageBotSuccess;
  responseUploadImageBot?: UploadImageBotSuccess;
  responseRemoveBackground?: ChangeBackgroundResponse;

  responseHistoryRemoveImage: HistoryImageMessageResponse[];
  responseGetHistoryRemoveImageRes?: BaseRes<HistoryCreateImageResponse[]>;

  pendingGetModelGenerateImageWithLeonardo?: boolean;
  pendingGeneratePromptToImageWithLeonardo?: boolean;
  pendingGetModelGenerateImage?: boolean;
  pendingGeneratePromptToImage?: boolean;
  pendingGeneratePromptImageToImage?: boolean;
  pendingGeneratePromptToImageWithDallE?: boolean;
  pendingGeneratePromptToImageWithGPT?: boolean;
  pendingGeneratePromptToImageWithMidjourney?: boolean;
  pendingImageByGenerationId?: boolean;

  error?: boolean;

  responseModelGenerateImageWithLeonardo?: BaseRes<ModelGenerateFileResponse[]>;
  responseGetHistoryImage?: BaseRes<HistoryCreateImageResponse[]>;
  responseGetImage?: HistoryCreateImageResponse;
  responseGetChildImage?: HistoryCreateImageResponse;
  responseGenerateChildImage?: GeneratePromptToImageWithDallERes;
  responseGeneratePromptToImageWithDallE?: GeneratePromptToImageWithDallERes;
  responseGeneratePromptToImageWithGPT?: GeneratePromptToImageWithDallERes;
  responseHistoryCreateImage?: BaseRes<HistoryCreateImageResponse[]>;
  responseGeneratePromptToImageWithLeonardo?: GeneratePromptToImageLeonardoRes;
  responseGeneratePromptToImage?: GeneratePromptToImageLeonardoRes;
  responseGeneratePromptImageToImage?: GeneratePromptImageToImage;

  responseGeneratePromptToImageWithMidjourney?: GeneratePromptToImageMidjourneyoRes;
  responseGetImageLeonardo?: GeneratePromptToImageLeonardoRes;
  responseDeleteHistoryCreateImage?: string;
  responseImageByGenerationId?: ImageByGenerationIdResponse;
  responseGetImageDetail?: GetImageDetailRes;
  resConvertPromptToImagImagen3?: GeneratePromptToImageLeonardoRes;
};
