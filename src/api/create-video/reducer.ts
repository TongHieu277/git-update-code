/* eslint-disable @typescript-eslint/no-explicit-any */
import { createReducer } from '@reduxjs/toolkit';

import { convertImageStatusFromValueToName, ImageStatus, TypeApi } from '@/config/enum';
import { CreateVideoInitState } from '@/types/api/create-video';
import { handleApiError } from '@/utils';
import {
  createMediaScript,
  genCharacter,
  generateAudioAndSubtitleVideo,
  generateAudioVideo,
  generateImageToVideoHailuo,
  generateImageToVideoKling,
  generateImageToVideoRunway,
  genMediaScriptFinalVideo,
  genPromptByScene,
  genScenesByScript,
  genStoryByIdea,
  genStoryByWebsiteURL,
  getDetailMediaScript,
  getHistoryCreateVideo,
  getMediaScripts,
  getScenesByScript,
  getVideoHailuo,
  getVideoKling,
  getVideoRunway,
  pendingSocketVideo,
  resetResponseGeneratePromptVideo,
  resetResponseMediaScript,
  updateMediaScript,
  updateScene,
  updateSceneInPart,
} from './action';

export const createVideoReducer = createReducer({} as CreateVideoInitState, ({ addCase }) => {
  addCase(generateImageToVideoKling.pending, (state) => {
    state.pendingGenerateVideoKling = true;
  })
    .addCase(generateImageToVideoKling.fulfilled, (state, { payload }) => {
      state.pendingGenerateVideoKling = false;
      state.responseGenerateImageToVideoKling = payload.data;
    })
    .addCase(generateImageToVideoKling.rejected, (state, { payload }) => {
      state.pendingGenerateVideoKling = false;
      state.responseGenerateImageToVideoKling = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getVideoKling.pending, (state) => {
      state.pendingUpload = true;
    })
    .addCase(getVideoKling.fulfilled, (state, { payload }) => {
      if (payload.data && payload.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        state.responseGenerateImageToVideoKling = payload.data;
        state.responseGetVideoKling = payload.data;
      }
    })
    .addCase(getVideoKling.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpload = false;
      handleApiError(payload);
    })

    .addCase(generateImageToVideoRunway.pending, (state) => {
      state.pendingGenerateVideoKling = true;
    })
    .addCase(generateImageToVideoRunway.fulfilled, (state, { payload }) => {
      state.pendingGenerateVideoKling = false;
      state.responseGenerateVideoRunway = payload.data;
    })
    .addCase(generateImageToVideoRunway.rejected, (state, { payload }) => {
      state.pendingGenerateVideoKling = false;
      state.responseGenerateImageToVideoKling = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getVideoRunway.pending, (state) => {
      state.pendingUpload = true;
    })
    .addCase(getVideoRunway.fulfilled, (state, { payload }) => {
      if (payload.data && payload.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        state.responseGetVideoRunway = payload.data;
        state.responseGenerateVideoRunway = payload.data;
      }
    })
    .addCase(getVideoRunway.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpload = false;
      handleApiError(payload);
    })

    .addCase(generateImageToVideoHailuo.pending, (state) => {
      state.pendingGenerateVideoKling = true;
    })
    .addCase(generateImageToVideoHailuo.fulfilled, (state, { payload }) => {
      state.pendingGenerateVideoKling = false;
      state.responseGenerateVideoHailuo = payload.data;
    })
    .addCase(generateImageToVideoHailuo.rejected, (state, { payload }) => {
      state.pendingGenerateVideoKling = false;
      state.responseGenerateVideoHailuo = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getVideoHailuo.pending, (state) => {
      state.pendingUpload = true;
    })
    .addCase(getVideoHailuo.fulfilled, (state, { payload }) => {
      if (payload.data && payload.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        state.responseGetVideoHailuo = payload.data;
        state.responseGenerateVideoHailuo = payload.data;
      }
    })
    .addCase(getVideoHailuo.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpload = false;
      handleApiError(payload);
    })

    .addCase(getHistoryCreateVideo.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetHistoryVideo = true;
        state.responseGetHistoryVideo = undefined;
      }
    })
    .addCase(getHistoryCreateVideo.fulfilled, (state, { payload }) => {
      if (payload.typeApi === TypeApi.GET_MORE) {
        if (
          state.responseGetHistoryVideo &&
          state.responseGetHistoryVideo.items &&
          state.responseGetHistoryVideo.items.length > 0 &&
          payload.data.items &&
          payload.data.items.length > 0
        ) {
          payload.data.items.forEach((item) => {
            if (
              state.responseGetHistoryVideo &&
              state.responseGetHistoryVideo.items &&
              !state.responseGetHistoryVideo.items.some(({ id }) => id === item.id)
            ) {
              state.responseGetHistoryVideo.items = [...state.responseGetHistoryVideo.items, item];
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
        state.responseGetHistoryVideo = payload.data;
        // }
      }

      state.pendingGetHistoryVideo = false;
    })
    .addCase(getHistoryCreateVideo.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetHistoryVideo = false;
      state.responseGetHistoryVideo = undefined;
      handleApiError(payload);
    })

    .addCase(getMediaScripts.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetMediaScript = true;
        state.resGetMediaScripts = undefined;
      } else {
        state.isLoadingMore = true;
      }
    })
    .addCase(getMediaScripts.fulfilled, (state, { payload }) => {
      state.pendingGetMediaScript = false;
      state.isLoadingMore = false;

      if (payload.data && payload.data.items && payload.data.items.length > 0) {
        if (payload.typeApi === TypeApi.GET_MORE) {
          if (state.resGetMediaScripts && state.resGetMediaScripts.items) {
            payload.data.items?.forEach((itemData) => {
              if (
                state.resGetMediaScripts &&
                state.resGetMediaScripts.items &&
                !state.resGetMediaScripts.items.some(({ id }) => itemData.id === id)
              ) {
                state.resGetMediaScripts.items.push(itemData);
              }
            });
            if (state.resGetMediaScripts.total !== payload.data.total) {
              state.resGetMediaScripts.total = payload.data.total;
            }
          } else {
            state.resGetMediaScripts = payload.data;
          }
        } else if (payload.typeApi === TypeApi.GET_NEW) {
          state.resGetMediaScripts = payload.data;
        }
      }
    })
    .addCase(getMediaScripts.rejected, (state, { payload }) => {
      state.error = true;
      state.isLoadingMore = false;
      state.pendingGetMediaScript = false;
      handleApiError(payload);
    })

    .addCase(getDetailMediaScript.pending, (state) => {
      state.pendingGetDetail = true;
    })
    .addCase(getDetailMediaScript.fulfilled, (state, { payload }) => {
      state.pendingGetDetail = false;
      state.resGetDetailMedia = payload.data;
    })
    .addCase(getDetailMediaScript.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetDetail = false;
      handleApiError(payload);
    })

    .addCase(createMediaScript.pending, (state) => {
      state.pendingCreateMedia = true;
    })
    .addCase(createMediaScript.fulfilled, (state, { payload }) => {
      state.pendingCreateMedia = false;
      state.resMediaCreateScript = payload.data;
    })
    .addCase(createMediaScript.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingCreateMedia = false;
      handleApiError(payload);
    })

    .addCase(updateMediaScript.pending, (state) => {
      state.pendingpUpdateMediaScript = true;
    })
    .addCase(updateMediaScript.fulfilled, (state, { payload }) => {
      state.pendingpUpdateMediaScript = false;
      state.resUpdateMediaScript = payload.data;
    })
    .addCase(updateMediaScript.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingpUpdateMediaScript = false;
      handleApiError(payload);
    })

    .addCase(genMediaScriptFinalVideo.pending, (state) => {
      state.pendingGenMediaScriptFinalVideo = true;
      state.resGenMediaScriptFinalVideo = undefined;
    })
    .addCase(genMediaScriptFinalVideo.fulfilled, (state, { payload }) => {
      state.pendingGenMediaScriptFinalVideo = false;
      state.resGenMediaScriptFinalVideo = payload.data;
    })
    .addCase(genMediaScriptFinalVideo.rejected, (state, { payload }) => {
      state.resGenMediaScriptFinalVideo = undefined;
      state.pendingGenMediaScriptFinalVideo = false;
      handleApiError(payload);
    })

    .addCase(genStoryByIdea.pending, (state) => {
      state.pendingGenerateIdea = true;
    })
    .addCase(genStoryByIdea.fulfilled, (state, { payload }) => {
      state.pendingGenerateIdea = false;
      state.resGenerateIdea = payload.data;
    })
    .addCase(genStoryByIdea.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGenerateIdea = false;
      handleApiError(payload);
    })

    .addCase(genCharacter.pending, (state) => {
      state.pedingGenCharacter = true;
    })
    .addCase(genCharacter.fulfilled, (state, { payload }) => {
      state.pedingGenCharacter = false;
      state.resGenCharacter = payload.data;
    })
    .addCase(genCharacter.rejected, (state, { payload }) => {
      state.error = true;
      state.pedingGenCharacter = false;
      handleApiError(payload);
    })

    .addCase(genScenesByScript.pending, (state) => {
      state.pendingGenScenes = true;
    })
    .addCase(genScenesByScript.fulfilled, (state, { payload }) => {
      state.pendingGenScenes = false;
      state.resGenScenes = payload;
    })
    .addCase(genScenesByScript.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGenScenes = false;
      handleApiError(payload);
    })

    .addCase(updateScene.pending, (state) => {
      state.pendingUpdateScene = true;
    })
    .addCase(updateScene.fulfilled, (state, { payload }) => {
      state.pendingUpdateScene = false;

      if (payload && payload.data && payload.data.data) {
        if (payload.checkType === 1) {
          if (state.resGenScenes && state.resGenScenes.data && state.resGenScenes.data.length > 0) {
            state.resGenScenes.data = state.resGenScenes.data.reduce((acc, scene) => {
              acc.push(scene.id === payload.data.data?.id ? { ...scene, ...payload.data.data } : scene);
              return acc;
            }, [] as typeof state.resGenScenes.data);
          }
        } else if (payload.checkType === 2) {
          if (state.resGetDetailMedia && state.resGetDetailMedia.scenes && state.resGetDetailMedia.scenes.length > 0) {
            state.resGetDetailMedia.scenes = state.resGetDetailMedia.scenes.reduce((acc, scene) => {
              acc.push(scene.id === payload.data.data?.id ? { ...scene, ...payload.data.data } : scene);
              return acc;
            }, [] as typeof state.resGetDetailMedia.scenes);
          }
        } else {
          if (
            state.resGetScenesByScript &&
            state.resGetScenesByScript.scenes &&
            state.resGetScenesByScript.scenes.length > 0
          ) {
            state.resGetScenesByScript.scenes = state.resGetScenesByScript.scenes.reduce((acc, scene) => {
              acc.push(scene.id === payload.data.data?.id ? { ...scene, ...payload.data.data } : scene);
              return acc;
            }, [] as typeof state.resGetScenesByScript.scenes);
          }
        }
      }
    })
    .addCase(updateScene.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpdateScene = false;
      handleApiError(payload);
    })

    .addCase(getScenesByScript.pending, (state) => {
      state.pendingGetScenes = true;
      state.resGetScenesByScript = undefined;
    })
    .addCase(getScenesByScript.fulfilled, (state, { payload }) => {
      state.pendingGetScenes = false;
      state.resGetScenesByScript = payload.data;
    })
    .addCase(getScenesByScript.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetScenes = false;
      handleApiError(payload);
    })

    .addCase(genPromptByScene.pending, (state) => {
      state.pendingGenPrompt = true;
    })
    .addCase(genPromptByScene.fulfilled, (state, { payload }) => {
      state.pendingGenPrompt = false;

      if (payload && payload.data) {
        state.resGenPromptByScene = payload.data;

        if (
          state.resGetScenesByScript &&
          state.resGetScenesByScript.scenes &&
          state.resGetScenesByScript.scenes.length > 0
        ) {
          state.resGetScenesByScript.scenes = state.resGetScenesByScript.scenes.map((scene) =>
            scene.id === payload.data?.id ? { ...scene, ...payload.data } : scene,
          );
        }
      }
    })
    .addCase(genPromptByScene.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGenPrompt = false;
      handleApiError(payload);
    })

    .addCase(genStoryByWebsiteURL.pending, (state) => {
      state.pendingGenerateIdea = true;
    })
    .addCase(genStoryByWebsiteURL.fulfilled, (state, { payload }) => {
      state.pendingGenerateIdea = false;
      state.resGenerateIdea = payload.data;
    })
    .addCase(genStoryByWebsiteURL.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGenerateIdea = false;
      handleApiError(payload);
    })

    .addCase(generateAudioVideo.pending, (state) => {
      state.pendingGenerateAudioAndSubtitleVideo = true;
      state.resGenerateAudioAndSubtitleVideo = undefined;
    })
    .addCase(generateAudioVideo.fulfilled, (state, { payload }) => {
      state.resGenerateAudioAndSubtitleVideo = payload.data;
      state.pendingGenerateAudioAndSubtitleVideo = false;
    })
    .addCase(generateAudioVideo.rejected, (state, { payload }) => {
      state.resGenerateAudioAndSubtitleVideo = undefined;
      state.pendingGenerateAudioAndSubtitleVideo = false;
      handleApiError(payload);
    })

    .addCase(resetResponseGeneratePromptVideo, (state, { payload }) => {
      state.responseGenerateVideoHailuo = payload;
    })

    .addCase(updateSceneInPart, (state, { payload }) => {
      state.resUpdateSceneInPart = payload;
    })

    .addCase(generateAudioAndSubtitleVideo.pending, (state) => {
      state.pendingGenerateAudioAndSubtitleVideo = true;
      state.resGenerateAudioAndSubtitleVideo = undefined;
    })
    .addCase(generateAudioAndSubtitleVideo.fulfilled, (state, { payload }) => {
      state.resGenerateAudioAndSubtitleVideo = payload.data;
      state.pendingGenerateAudioAndSubtitleVideo = false;
    })
    .addCase(generateAudioAndSubtitleVideo.rejected, (state, { payload }) => {
      state.resGenerateAudioAndSubtitleVideo = undefined;
      state.pendingGenerateAudioAndSubtitleVideo = false;
      handleApiError(payload);
    })

    .addCase(pendingSocketVideo, (state, { payload }) => {
      state.loadingSocketVideo = payload;
    })

    .addCase(resetResponseMediaScript, (state, { payload }) => {
      state.resGetDetailMedia = payload;
      state.resMediaCreateScript = payload;
      state.resUpdateMediaScript = payload;
      state.resGenerateIdea = payload;
      state.resGenCharacter = payload;
      state.resGenScenes = payload;
      state.resGetScenesByScript = payload;
      state.resGenPromptByScene = payload;
    });
});
