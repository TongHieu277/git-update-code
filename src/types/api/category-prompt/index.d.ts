import type { CategoryPromptType } from '@/config/enum';
import type { BaseReq, BaseRes } from '..';
import type { PromptRes } from '../prompt';

export type GetCategoryPromptReq = BaseReq & {
  type?: CategoryPromptType;
};

export type CategoryPromptRes = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  titleEn: string;
  titleVi: string;
  icon: string;
  descriptionEn: string;
  descriptionVi: string | null;
  type: number;
  prompts: PromptRes[];
};

export type CategoryPromptInitialState = {
  pendingGetListCategoryPrompt?: boolean;
  pendingGetDetailCategoryPrompt?: boolean;

  resListCategoryPrompt?: BaseRes<CategoryPromptRes[]>;
  resDetailCategoryPrompt?: BaseRes<CategoryPromptRes>;
};
