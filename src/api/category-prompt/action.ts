import type { BaseRes, IdReq } from '@/types/api';
import type { CategoryPromptRes, GetCategoryPromptReq } from '@/types/api/category-prompt';

import axiosInstance from '@/config/api';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

/**
 * * Date: 28/02/2025
 * * New prompt
 * * Start
 */

export const getListCategoryPrompt = createMyOwnAsyncThunk<BaseRes<CategoryPromptRes[]>, GetCategoryPromptReq>(
  'prompt/get_list_category_prompt',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/category/get-list-category${generateRequestParams(req)}`);
    return data;
  },
);

export const getDetailCategoryPrompt = createMyOwnAsyncThunk<BaseRes<CategoryPromptRes>, IdReq>(
  'prompt/get_detail_category_prompt',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/category/get-detail-category${generateRequestParams(req)}`);
    return data;
  },
);

/**
 * * Date: 28/02/2025
 * * New prompt
 * * End
 */
