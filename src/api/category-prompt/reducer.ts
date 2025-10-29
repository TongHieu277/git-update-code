import type { CategoryPromptInitialState } from '@/types/api/category-prompt';

import { createReducer } from '@reduxjs/toolkit';

import { handleApiError } from '@/utils';
import { getDetailCategoryPrompt, getListCategoryPrompt } from './action';

export const categoryPromptReducer = createReducer({} as CategoryPromptInitialState, ({ addCase }) => {
  addCase(getListCategoryPrompt.pending, (state) => {
    state.pendingGetListCategoryPrompt = true;
    state.resListCategoryPrompt = undefined;
  })
    .addCase(getListCategoryPrompt.fulfilled, (state, { payload }) => {
      state.resListCategoryPrompt = payload;
      state.pendingGetListCategoryPrompt = false;
    })
    .addCase(getListCategoryPrompt.rejected, (state, { payload }) => {
      state.pendingGetListCategoryPrompt = false;
      state.resListCategoryPrompt = undefined;
      console.log(payload);

      // handleApiError(payload);
    })

    .addCase(getDetailCategoryPrompt.pending, (state) => {
      state.pendingGetDetailCategoryPrompt = true;
      state.resDetailCategoryPrompt = undefined;
    })
    .addCase(getDetailCategoryPrompt.fulfilled, (state, { payload }) => {
      state.resDetailCategoryPrompt = payload;
      state.pendingGetDetailCategoryPrompt = false;
    })
    .addCase(getDetailCategoryPrompt.rejected, (state, { payload }) => {
      state.pendingGetDetailCategoryPrompt = false;
      state.resDetailCategoryPrompt = undefined;
      handleApiError(payload);
    });
});
