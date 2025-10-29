/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseRes } from '..';

export type GetAllCreatedSlidesReq = {
  page: number;
  typeApi: TypeApi;
  type: GenFileType;
};

export type GetAllTeamplateRes = {
  name: string;
  images: IImages;
};

export type IImages = {
  cover: string;
  content: string;
};

export type GeneratePropmtRes = {
  height: number;
  width: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  userId: number;
  generationId: string;
  n: number;
  pathFile: null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  status: string;
  contentType: number;
};

export type GetAllCreatedSlidesRes = GeneratePropmtRes;

export type GeneratePromptReq = {
  prompt: string;
  template?: string;
  numberSlide: number;
  language: string;
  tone: string;
  verbosity: string;
  customUserInstructions: string;
};

export type GetLanguageRes = {
  name: string;
  country: string;
  flag: string;
};

export type PowerPointInitState = {
  pending?: boolean;
  pendingGetAllTemplate?: boolean;
  pendingGenerateByPrompt?: boolean;
  pendingUpload?: boolean;
  pendingGetAllCreatedSlides?: boolean;
  pendingGetLanguage?: boolean;

  error?: boolean;

  responseGetTemplates?: BaseRes<GetAllTeamplateRes[]>;
  responseGenerateByPrompt?: any;
  responseGetSlidePptx?: any;
  responseGetAllCreatedSlides?: BaseRes<GetAllCreatedSlidesRes[]>;
  responseGetLanguage?: BaseRes<GetLanguageRes[]>;
};
