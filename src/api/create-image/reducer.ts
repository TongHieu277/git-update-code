/* eslint-disable @typescript-eslint/no-explicit-any */
import { createReducer } from '@reduxjs/toolkit';

import {
  convertImageStatusFromValueToName,
  convertRoleChatConversationFromValueToName,
  convertStatusGenerateImageFromValueToName,
  ImageStatus,
  RoleChatConversation,
  StatusGenerateImage,
  TypeApi,
  TypeChangeValueAddUpload,
} from '@/config/enum';
import { CreateImageInitState } from '@/types/api/create-image';
import { handleApiError } from '@/utils';
import {
  changeBackground,
  changeResponseHistoryCreateImage,
  convertPrompToImagImagen3,
  deleteHistoryCreateImage,
  generatePromptImageToImage,
  generatePromptToImage,
  generatePromptToImageLeonardo,
  generatePromptToImageWithDallE,
  generatePromptToImageWithGPT,
  generatePromptToImageWithMidjourney,
  getChildImageMidjourney,
  getHistoryCreateImage,
  getHistoryRemoveImage,
  getImageByGenerationId,
  getImageById,
  getImageDetail,
  getImageLeonardo,
  getModelGenerateImageWithLeonardo,
  removeResponseUploadBackground,
  resetConvertPromptMidjourney,
  resetResponseGeneratePromptToImageWithDallE,
  resetResponseGeneratePromptToImageWithGPT,
  resetResponseGeneratePromptToImageWithLeonardo,
  resetResponseGetChildImage,
  resetResponseImageByGenerationId,
  updateHistoryRemoveImage,
  updatePendingGenerate,
  uploadImageBot,
} from './action';

export const createImageReducer = createReducer({} as CreateImageInitState, ({ addCase }) => {
  addCase(generatePromptToImageWithDallE.pending, (state) => {
    state.pendingGeneratePromptToImageWithDallE = true;
    state.responseGeneratePromptToImageWithDallE = undefined;
  })
    .addCase(generatePromptToImageWithDallE.fulfilled, (state, { payload }) => {
      state.pendingGeneratePromptToImageWithDallE = false;
      state.responseGeneratePromptToImageWithDallE = payload.data;
    })
    .addCase(generatePromptToImageWithDallE.rejected, (state, { payload }) => {
      state.pendingGeneratePromptToImageWithDallE = false;
      state.responseGeneratePromptToImageWithDallE = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(generatePromptToImageWithGPT.pending, (state) => {
      state.pendingGeneratePromptToImageWithGPT = true;
      state.responseGeneratePromptToImageWithGPT = undefined;
    })
    .addCase(generatePromptToImageWithGPT.fulfilled, (state, { payload }) => {
      state.pendingGeneratePromptToImageWithGPT = false;
      state.responseGeneratePromptToImageWithGPT = payload.data;
    })
    .addCase(generatePromptToImageWithGPT.rejected, (state, { payload }) => {
      state.pendingGeneratePromptToImageWithGPT = false;
      state.responseGeneratePromptToImageWithGPT = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(generatePromptImageToImage.pending, (state) => {
      state.pendingGeneratePromptImageToImage = true;
      state.responseGeneratePromptImageToImage = undefined;
    })
    .addCase(generatePromptImageToImage.fulfilled, (state, { payload }) => {
      state.pendingGeneratePromptImageToImage = false;
      state.responseGeneratePromptImageToImage = payload.data;
    })
    .addCase(generatePromptImageToImage.rejected, (state, { payload }) => {
      state.pendingGeneratePromptImageToImage = false;
      state.responseGeneratePromptImageToImage = undefined;
      state.error = true;
      handleApiError(payload);
    })

    // .addCase(generatePromptImageToImage.pending, (state) => {
    //   state.pendingGeneratePromptImageToImage = true;
    // })
    // .addCase(generatePromptImageToImage.fulfilled, (state, { payload }) => {
    //   state.responseGeneratePromptImageToImage = payload.data;
    //   state.pendingGeneratePromptImageToImage = false;
    // })
    // .addCase(generatePromptImageToImage.rejected, (state, { payload }) => {
    //   state.pendingGeneratePromptImageToImage = false;
    //   state.error = true;
    //   handleApiError(payload);
    // })

    .addCase(getModelGenerateImageWithLeonardo.pending, (state) => {
      state.pendingGetModelGenerateImageWithLeonardo = true;
    })
    .addCase(getModelGenerateImageWithLeonardo.fulfilled, (state, { payload }) => {
      state.pendingGetModelGenerateImageWithLeonardo = false;
      state.responseModelGenerateImageWithLeonardo = payload;
    })
    .addCase(getModelGenerateImageWithLeonardo.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetModelGenerateImageWithLeonardo = false;
      state.responseModelGenerateImageWithLeonardo = undefined;
      handleApiError(payload);
    })

    .addCase(generatePromptToImageWithMidjourney.pending, (state) => {
      state.pendingGeneratePromptToImageWithMidjourney = true;
    })
    .addCase(generatePromptToImageWithMidjourney.fulfilled, (state, { payload }) => {
      state.responseGeneratePromptToImageWithMidjourney = payload.data;
      state.pendingGeneratePromptToImageWithMidjourney = true;
    })
    .addCase(generatePromptToImageWithMidjourney.rejected, (state, { payload }) => {
      state.pendingGeneratePromptToImageWithMidjourney = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getImageById.pending, (state) => {
      state.pendingUpload = true;
    })
    .addCase(getImageById.fulfilled, (state, { payload }) => {
      state.pendingUpload = false;

      if (payload.data && payload.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        // state.responseGeneratePromptToImageWithLeonardo = payload.data;
        state.responseGetChildImage = payload.data;
      }
    })
    .addCase(getImageById.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpload = false;
      handleApiError(payload);
    })

    .addCase(getChildImageMidjourney.pending, (state) => {
      state.pendingUpload = true;
    })
    .addCase(getChildImageMidjourney.fulfilled, (state, { payload }) => {
      state.responseGenerateChildImage = payload.data;
    })
    .addCase(getChildImageMidjourney.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpload = false;
      handleApiError(payload);
    })

    .addCase(generatePromptToImageLeonardo.pending, (state) => {
      state.pendingGeneratePromptToImageWithLeonardo = true;
    })
    .addCase(generatePromptToImageLeonardo.fulfilled, (state, { payload }) => {
      state.responseGeneratePromptToImageWithLeonardo = payload.data;
      state.pendingGeneratePromptToImageWithLeonardo = false;
    })
    .addCase(generatePromptToImageLeonardo.rejected, (state, { payload }) => {
      state.pendingGeneratePromptToImageWithLeonardo = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(generatePromptToImage.pending, (state) => {
      state.pendingGeneratePromptToImage = true;
    })
    .addCase(generatePromptToImage.fulfilled, (state, { payload }) => {
      state.responseGeneratePromptToImage = payload.data;
      state.pendingGeneratePromptToImage = false;
    })
    .addCase(generatePromptToImage.rejected, (state, { payload }) => {
      state.pendingGeneratePromptToImage = false;
      state.error = true;
      handleApiError(payload);
    })


    .addCase(convertPrompToImagImagen3.pending, (state) => {
      state.pendingGeneratePromptToImageWithLeonardo = true;
    })
    .addCase(convertPrompToImagImagen3.fulfilled, (state, { payload }) => {
      state.resConvertPromptToImagImagen3 = payload.data;
      state.pendingGeneratePromptToImageWithLeonardo = false;
    })
    .addCase(convertPrompToImagImagen3.rejected, (state, { payload }) => {
      state.pendingGeneratePromptToImageWithLeonardo = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getImageLeonardo.pending, (state) => {
      state.pendingUpload = true;
    })
    .addCase(getImageLeonardo.fulfilled, (state, { payload }) => {
      state.pendingUpload = false;
      if (payload.data && payload.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        state.responseGeneratePromptToImageWithLeonardo = payload.data;
        state.responseGetImageLeonardo = payload.data;
      }
    })
    .addCase(getImageLeonardo.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpload = false;
      handleApiError(payload);
    })

    .addCase(uploadImageBot.pending, (state) => {
      state.pending = true;
    })
    .addCase(uploadImageBot.fulfilled, (state, { payload }) => {
      state.pending = false;
      if (payload.type === TypeChangeValueAddUpload.NAME_COMPANY) {
        state.responseUploadLogoCompany = payload.data.data;
      } else if (payload.type === TypeChangeValueAddUpload.REMOVE_BG) {
        state.responseUploadRemoveBackground = payload.data.data;
      } else {
        state.responseUploadImageBot = payload.data.data;
      }
    })
    .addCase(uploadImageBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      handleApiError(payload);
    })

    .addCase(changeBackground.pending, (state) => {
      state.error = false;
      state.pendingRemoveBackground = true;
    })
    .addCase(changeBackground.fulfilled, (state, { payload }) => {
      state.pendingRemoveBackground = false;
      state.error = false;
      state.responseRemoveBackground = payload;

      if (state.responseHistoryRemoveImage && state.responseHistoryRemoveImage.length > 0 && payload) {
        const pathFileObj = JSON.parse(payload.pathFile);
        const imageUrl = pathFileObj.generated_images?.[0]?.url;
        const idImage = payload.id;

        if (imageUrl) {
          state.responseHistoryRemoveImage.push({
            role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
            mediaUrl: imageUrl,
            id: idImage,
          });
        }
      }
    })

    .addCase(getHistoryRemoveImage.pending, (state) => {
      state.pendingGetRemoveImages = true;
      state.responseHistoryRemoveImage = [];
    })
    .addCase(getHistoryRemoveImage.fulfilled, (state, { payload }) => {
      state.pendingGetRemoveImages = false;
      state.responseGetHistoryRemoveImageRes = payload;

      if (payload.items && payload.items.length > 0) {
        if (!Array.isArray(state.responseHistoryRemoveImage)) {
          state.responseHistoryRemoveImage = [];
        }

        const reversedItems = payload.items.reverse();

        reversedItems.forEach((item) => {
          try {
            const pathFileObj = item.pathFile && JSON.parse(item.pathFile);
            const imageUrl = pathFileObj.generated_images?.[0]?.url;
            const idImage = item.id;

            if (imageUrl) {
              state.responseHistoryRemoveImage.push({
                role: 'user',
                title: item.promptVi,
              });

              state.responseHistoryRemoveImage.push({
                role: 'assistant',
                mediaUrl: imageUrl,
                id: idImage,
              });
            }
          } catch (error) {
            console.error('Error parsing pathFile:', error);
          }
        });
      }
    })
    .addCase(getHistoryRemoveImage.rejected, (state, { payload }) => {
      state.pendingGetRemoveImages = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(changeBackground.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingRemoveBackground = false;
      state.responseRemoveBackground = undefined;
      handleApiError(payload);
    })

    .addCase(updateHistoryRemoveImage, (state, { payload }) => {
      if (typeof payload !== 'undefined') {
        if (!Array.isArray(state.responseHistoryRemoveImage)) {
          state.responseHistoryRemoveImage = [];
        }
        state.responseHistoryRemoveImage.push(payload);
      } else {
        state.responseHistoryRemoveImage = [
          {
            role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
            title: 'Xin chào! Tôi có giúp gì cho bạn?',
          },
        ];
      }
    })

    .addCase(getHistoryCreateImage.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetHistoryCreateImage = true;
        state.responseHistoryCreateImage = undefined;
      }
    })
    .addCase(getHistoryCreateImage.fulfilled, (state, { payload }) => {
      if (payload.typeApi === TypeApi.GET_MORE) {
        if (
          state.responseHistoryCreateImage &&
          state.responseHistoryCreateImage.items &&
          state.responseHistoryCreateImage.items.length > 0 &&
          payload.data.items &&
          payload.data.items.length > 0
        ) {
          payload.data.items.forEach((item) => {
            if (
              state.responseHistoryCreateImage &&
              state.responseHistoryCreateImage.items &&
              !state.responseHistoryCreateImage.items.some(({ id }) => id === item.id)
            ) {
              state.responseHistoryCreateImage.items = [...state.responseHistoryCreateImage.items, item];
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
        state.responseHistoryCreateImage = payload.data;
        // }
      }

      state.pendingGetHistoryCreateImage = false;
    })
    .addCase(getHistoryCreateImage.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetHistoryCreateImage = false;
      state.responseHistoryCreateImage = undefined;
      handleApiError(payload);
    })

    .addCase(changeResponseHistoryCreateImage, (state, { payload }) => {
      if (state.responseHistoryCreateImage && state.responseHistoryCreateImage.items) {
        state.responseHistoryCreateImage.items = [payload, ...state.responseHistoryCreateImage.items];
      } else {
        state.responseHistoryCreateImage = {
          items: [payload],
          message: 'success',
        };
      }
    })

    .addCase(deleteHistoryCreateImage.pending, (state) => {
      state.pendingGeneratePromptToImageWithDallE = true;
      state.responseDeleteHistoryCreateImage = undefined;
    })
    .addCase(deleteHistoryCreateImage.fulfilled, (state, { payload }) => {
      state.pendingGeneratePromptToImageWithDallE = false;
      state.responseDeleteHistoryCreateImage = payload.message;
    })
    .addCase(deleteHistoryCreateImage.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGeneratePromptToImageWithDallE = false;
      state.responseDeleteHistoryCreateImage = undefined;
      handleApiError(payload);
    })

    .addCase(getImageDetail.pending, (state) => {
      state.pending = true;
    })
    .addCase(getImageDetail.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseGetImageDetail = payload.data;
    })
    .addCase(getImageDetail.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      state.responseGetImageDetail = undefined;
      handleApiError(payload);
    })

    .addCase(getImageByGenerationId.pending, (state) => {
      state.pendingImageByGenerationId = true;
    })
    .addCase(getImageByGenerationId.fulfilled, (state, { payload }) => {
      if (
        payload.data &&
        payload.data.status !== convertStatusGenerateImageFromValueToName(StatusGenerateImage.PENDING)
      ) {
        state.pendingImageByGenerationId = false;
      }

      state.responseImageByGenerationId = payload.data;
    })
    .addCase(getImageByGenerationId.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingImageByGenerationId = false;
      state.responseImageByGenerationId = undefined;
      handleApiError(payload);
    })

    .addCase(updatePendingGenerate, (state, { payload }) => {
      state.pendingUpload = payload;
    })

    .addCase(resetResponseGetChildImage, (state, { payload }) => {
      state.responseGetChildImage = payload;
    })

    .addCase(resetConvertPromptMidjourney, (state, { payload }) => {
      state.responseGeneratePromptToImageWithMidjourney = payload;
      state.responseGenerateChildImage = payload;
    })

    .addCase(resetResponseImageByGenerationId, (state, { payload }) => {
      state.responseImageByGenerationId = payload;
    })

    .addCase(resetResponseGeneratePromptToImageWithDallE, (state, { payload }) => {
      state.responseGeneratePromptToImageWithDallE = payload;
    })

    .addCase(resetResponseGeneratePromptToImageWithGPT, (state, { payload }) => {
      state.responseGeneratePromptToImageWithGPT = payload;
    })

    .addCase(resetResponseGeneratePromptToImageWithLeonardo, (state, { payload }) => {
      state.responseGeneratePromptToImageWithLeonardo = payload;
      state.resConvertPromptToImagImagen3 = payload;
    })

    .addCase(removeResponseUploadBackground, (state, { payload }) => {
      state.responseUploadRemoveBackground = payload;
      state.responseGetImageDetail = payload;
    });
});
