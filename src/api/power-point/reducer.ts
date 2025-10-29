/* eslint-disable @typescript-eslint/no-explicit-any */

import { createReducer } from '@reduxjs/toolkit';

import { convertImageStatusFromValueToName, ImageStatus, TypeApi } from '@/config/enum';
import { PowerPointInitState } from '@/types/api/power-point';
import { handleApiError } from '@/utils';
import {
  generatePptxByPrompt,
  getAllCreatedSlides,
  getAllTemplate,
  getLanguage,
  getPptxByGenerationId,
} from './action';

export const powerPointReducer = createReducer({} as PowerPointInitState, ({ addCase }) => {
  addCase(getAllTemplate.pending, (state) => {
    state.pendingGetAllTemplate = true;
    state.responseGetTemplates = undefined;
  })
    .addCase(getAllTemplate.fulfilled, (state, { payload }) => {
      state.pendingGetAllTemplate = false;
      state.responseGetTemplates = payload;
    })
    .addCase(getAllTemplate.rejected, (state, { payload }) => {
      state.pendingGetAllTemplate = false;
      state.error = true;
      state.responseGetTemplates = undefined;
      handleApiError(payload);
    })

    .addCase(generatePptxByPrompt.pending, (state) => {
      state.pendingGenerateByPrompt = true;
    })
    .addCase(generatePptxByPrompt.fulfilled, (state, { payload }) => {
      state.pendingGenerateByPrompt = false;
      state.responseGenerateByPrompt = payload;
    })
    .addCase(generatePptxByPrompt.rejected, (state, { payload }) => {
      state.pendingGenerateByPrompt = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getPptxByGenerationId.pending, (state) => {
      state.pendingUpload = true;
    })
    .addCase(getPptxByGenerationId.fulfilled, (state, { payload }) => {
      if (payload.data && payload.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        state.responseGetSlidePptx = payload.data;
      }
    })
    .addCase(getPptxByGenerationId.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpload = false;
      handleApiError(payload);
    })

    .addCase(getAllCreatedSlides.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetAllCreatedSlides = true;
        state.responseGetAllCreatedSlides = undefined;
      }
    })
    .addCase(getAllCreatedSlides.fulfilled, (state, { payload }) => {
      if (payload.typeApi === TypeApi.GET_MORE) {
        if (
          state.responseGetAllCreatedSlides &&
          state.responseGetAllCreatedSlides.items &&
          state.responseGetAllCreatedSlides.items.length > 0 &&
          payload.data.items &&
          payload.data.items.length > 0
        ) {
          payload.data.items.forEach((item) => {
            if (
              state.responseGetAllCreatedSlides &&
              state.responseGetAllCreatedSlides.items &&
              !state.responseGetAllCreatedSlides.items.some(({ id }) => id === item.id)
            ) {
              state.responseGetAllCreatedSlides.items = [...state.responseGetAllCreatedSlides.items, item];
            }
          });
        }
      } else if (payload.typeApi === TypeApi.GET_NEW) {
        // if (
        //   payload.data &&
        //   payload.data.items &&
        //   payload.data.items.length > 0 &&
        //   payload.data.items[0].status === convertStatusGenerateImageFromValueToName(StatusGenerateImage.PENDING)
        // ) {
        //   state.responseImageByGenerationId = payload.data.items[0];
        //   state.responseHistoryCreateImage = {
        //     items: payload.data.items.slice(1, payload.data.items.length),
        //   };
        // } else {
        state.responseGetAllCreatedSlides = payload.data;
        // }
      }

      state.pendingGetAllCreatedSlides = false;
    })
    .addCase(getAllCreatedSlides.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetAllCreatedSlides = false;
      state.responseGetAllCreatedSlides = undefined;
      handleApiError(payload);
    })

    .addCase(getLanguage.pending, (state) => {
      state.pendingGetLanguage = true;
    })
    .addCase(getLanguage.fulfilled, (state, { payload }) => {
      state.pendingGetLanguage = false;
      state.responseGetLanguage = payload;
    })
    .addCase(getLanguage.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetLanguage = false;
      handleApiError(payload);
    });
});
