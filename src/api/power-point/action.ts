/* eslint-disable @typescript-eslint/no-explicit-any */

import type { BaseRes, IdReq } from '@/types/api';

import axiosInstance from '@/config/api';
import { TypeApi } from '@/config/enum';
import {
  GeneratePromptReq,
  GeneratePropmtRes,
  GetAllCreatedSlidesReq,
  GetAllCreatedSlidesRes,
  GetAllTeamplateRes,
  GetLanguageRes,
} from '@/types/api/power-point';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const getAllTemplate = createMyOwnAsyncThunk<BaseRes<GetAllTeamplateRes[]>, undefined>(
  'power-point/get_all_template',
  async () => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-all-template-pptx`);

    return data;
  },
);

export const generatePptxByPrompt = createMyOwnAsyncThunk<BaseRes<GeneratePropmtRes>, GeneratePromptReq>(
  'power-point/generate_pptx_by_prompt',
  async (req) => {
    const { data } = await axiosInstance.post(`v1/gen-file/generate-pptx-by-prompt`, req);

    return data;
  },
);

export const getPptxByGenerationId = createMyOwnAsyncThunk<BaseRes<any>, IdReq>(
  'power-point/get_generate_pptx_by_id',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-pptx-by-generation-id${generateRequestParams(req)}`);

    return data;
  },
);

export const getAllCreatedSlides = createMyOwnAsyncThunk<
  { typeApi: TypeApi; data: BaseRes<GetAllCreatedSlidesRes[]> },
  GetAllCreatedSlidesReq
>('power-point/get_all_created_slides', async ({ typeApi, ...req }) => {
  const { data } = await axiosInstance.get(`v1/gen-file/get-all${generateRequestParams(req)}`);

  return { data, typeApi };
});

export const getLanguage = createMyOwnAsyncThunk<BaseRes<GetLanguageRes[]>, undefined>(
  'power-point/get_language',
  async () => {
    const { data } = await axiosInstance.get(`v1/public/languages.json`);

    return data;
  },
);
