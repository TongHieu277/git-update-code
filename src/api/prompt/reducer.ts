import type { GetPromptCommunitiesRes, GetPromptPersonalRes, PromptInitialState } from '@/types/api/prompt';

import { createReducer } from '@reduxjs/toolkit';

import { PromptWordSpaceType, TypeApi, TypePromptPersonal } from '@/config/enum';
import { handleApiError } from '@/utils';
import {
  addLikePrompt,
  addPostComment,
  cretaePrompt,
  deletePrompt,
  getDetailPrompt,
  getListPrompt,
  getPostComments,
  getPromptCommunityWorkspace,
  getPromptPersonalWorkSpace,
  getPromptSearchDiscover,
  getSuggestionPrompt,
  promptDeleteSave,
  promptUserSave,
  removeFile,
  resetResGetPromptDiscover,
  resetResponseCreatePrompt,
  resetResponseDetail,
  resetResponsePrompt,
  resetResponsePromptUnlimited,
  trainAssistantUpload,
  updateLikePrompt,
  updatePrompt,
} from './action';

export const promptReducer = createReducer({} as PromptInitialState, ({ addCase }) => {
  addCase(getSuggestionPrompt.pending, (state) => {
    state.pending = true;
    state.responseSuggestionPrompt = undefined;
  })
    .addCase(getSuggestionPrompt.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseSuggestionPrompt = payload;
    })
    .addCase(getSuggestionPrompt.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      state.responseSuggestionPrompt = undefined;
      handleApiError(payload);
    })

    .addCase(resetResponsePrompt, (state) => {
      state.responsePromptList = undefined;
    })

    .addCase(resetResponsePromptUnlimited, (state) => {
      state.responsePromptListUnlimit = undefined;
    })

    .addCase(getListPrompt.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetListPrompt = true;
        state.resListPrompt = undefined;
      }
    })
    .addCase(getListPrompt.fulfilled, (state, { payload }) => {
      if (payload.data && payload.data.items && payload.data.items.length > 0) {
        if (
          payload.typeApi === TypeApi.GET_MORE &&
          state.resListPrompt &&
          state.resListPrompt.items &&
          state.resListPrompt.items.length > 0
        ) {
          state.resListPrompt = {
            ...state.resListPrompt,
            items: [...state.resListPrompt.items, ...payload.data.items],
            total: payload.data.total,
          };
        } else {
          state.resListPrompt = payload.data;
        }
      }

      state.pendingGetListPrompt = false;
    })
    .addCase(getListPrompt.rejected, (state, { payload }) => {
      state.pendingGetListPrompt = false;
      state.resListPrompt = undefined;
      console.log(payload);

      // handleApiError(payload);
    })

    .addCase(getDetailPrompt.pending, (state) => {
      state.pendingGetDetailPrompt = true;
      state.resDetailPrompt = undefined;
    })
    .addCase(getDetailPrompt.fulfilled, (state, { payload }) => {
      state.resDetailPrompt = payload;
      state.pendingGetDetailPrompt = false;
    })
    .addCase(getDetailPrompt.rejected, (state, { payload }) => {
      state.pendingGetDetailPrompt = false;
      state.resDetailPrompt = undefined;
      handleApiError(payload);
    })

    .addCase(addLikePrompt.pending, (state) => {
      state.pendingAddLike = true;
      state.resAddLikePrompt = undefined;
    })
    .addCase(addLikePrompt.fulfilled, (state, { payload }) => {
      state.pendingAddLike = false;
      state.resAddLikePrompt = payload.data;
    })
    .addCase(addLikePrompt.rejected, (state, { payload }) => {
      state.pendingAddLike = false;
      state.resAddLikePrompt = undefined;
      handleApiError(payload);
    })

    .addCase(getPostComments.pending, (state) => {
      state.pendingGetPostComment = true;
    })
    .addCase(getPostComments.fulfilled, (state, { payload }) => {
      state.pendingGetPostComment = false;
      state.resGetPostComments = payload;
    })
    .addCase(getPostComments.rejected, (state, { payload }) => {
      state.pendingGetPostComment = false;
      state.resGetPostComments = undefined;
      handleApiError(payload);
    })

    .addCase(addPostComment.pending, (state) => {
      state.pendingPostComment = true;
    })
    .addCase(addPostComment.fulfilled, (state, { payload }) => {
      state.pendingPostComment = false;
      if (payload && payload.data && state.resGetPostComments && state.resGetPostComments.items) {
        state.resPostComment = payload.data;
        const pushData = {
          id: payload.data.id,
          content: payload.data.content,
          userId: payload.data.userId,
          userName: payload.data.userName,
          createdAt: new Date().toISOString(),
        };

        state.resGetPostComments.items.push(pushData);
        state.resGetPostComments.items.reverse();
      }
    })
    .addCase(addPostComment.rejected, (state, { payload }) => {
      state.pendingPostComment = false;
      state.resPostComment = undefined;
      handleApiError(payload);
    })

    .addCase(getPromptCommunityWorkspace.pending, (state) => {
      state.pendingGetPromptCommunities = true;
    })
    .addCase(getPromptCommunityWorkspace.fulfilled, (state, { payload }) => {
      state.pendingGetPromptCommunities = false;
      state.resGetPromptCommunities = payload.data;
    })
    .addCase(getPromptCommunityWorkspace.rejected, (state, { payload }) => {
      state.pendingGetPromptCommunities = false;
      state.resGetPromptCommunities = undefined;
      handleApiError(payload);
    })

    .addCase(promptUserSave.pending, (state) => {
      state.pendingUserSaveDelete = true;
    })
    .addCase(promptUserSave.fulfilled, (state, { payload }) => {
      state.pendingUserSaveDelete = false;

      if (payload && payload.data && payload.data.data) {
        if (
          payload.typeWordSpace === PromptWordSpaceType.PROMPT_SEARCH &&
          state.resGetPromptDiscover &&
          state.resGetPromptDiscover.data &&
          state.resGetPromptDiscover.data.length > 0
        ) {
          const findIndex = state.resGetPromptDiscover.data.findIndex(
            (item) => item.id === payload.data.data?.promptId,
          );

          if (findIndex !== -1) {
            state.resGetPromptDiscover.data[findIndex] = {
              ...state.resGetPromptDiscover.data[findIndex],
              saved: true,
            };
          }
        } else if (payload.typeWordSpace === PromptWordSpaceType.PROMPT_NORMAL && state.resGetPromptCommunities) {
          Object.entries(state.resGetPromptCommunities).forEach(([key, value]) => {
            if (Array.isArray(value) && value.length > 0) {
              const index = value.findIndex((item) => item.id === payload.data.data?.promptId);

              if (index !== -1 && state.resGetPromptCommunities) {
                state.resGetPromptCommunities[key as keyof GetPromptCommunitiesRes][index] = {
                  ...state.resGetPromptCommunities[key as keyof GetPromptCommunitiesRes][index],
                  saved: true,
                };
              }
            }
          });
        } else if (state.resGetPromptPersonal) {
          Object.entries(state.resGetPromptPersonal).forEach(([key, value]) => {
            if (Array.isArray(value) && value.length > 0) {
              const index = value.findIndex((item) => item.id === payload.data.data?.promptId);

              if (state.resGetPromptPersonal) {
                if (index !== -1) {
                  state.resGetPromptPersonal[key as keyof GetPromptPersonalRes][index] = {
                    ...state.resGetPromptPersonal[key as keyof GetPromptPersonalRes][index],
                    saved: true,
                  };
                }
              }
            }
          });

          if (
            payload.typeWordSpace === TypePromptPersonal.myList ||
            payload.typeWordSpace === TypePromptPersonal.recentList
          ) {
            const findIndexPush = state.resGetPromptPersonal[payload.typeWordSpace].findIndex(
              (item) => item.id === payload.data.data?.promptId,
            );

            if (findIndexPush !== -1) {
              state.resGetPromptPersonal[payload.typeWordSpace][findIndexPush] = {
                ...state.resGetPromptPersonal[payload.typeWordSpace][findIndexPush],
                saved: true,
              };

              state.resGetPromptPersonal.savedList.unshift(
                state.resGetPromptPersonal[payload.typeWordSpace][findIndexPush],
              );
            }
          }
        }
      }
    })
    .addCase(promptUserSave.rejected, (state, { payload }) => {
      state.pendingUserSaveDelete = false;
      handleApiError(payload);
    })

    .addCase(promptDeleteSave.pending, (state, { meta: { arg } }) => {
      state.pendingUserSaveDelete = true;

      if (
        arg.typeWordSpace === PromptWordSpaceType.PROMPT_SEARCH &&
        state.resGetPromptDiscover &&
        state.resGetPromptDiscover.data &&
        state.resGetPromptDiscover.data.length > 0
      ) {
        const findIndex = state.resGetPromptDiscover.data.findIndex((item) => item.id === arg.promptId);

        if (findIndex !== -1) {
          state.resGetPromptDiscover.data[findIndex] = {
            ...state.resGetPromptDiscover.data[findIndex],
            saved: false,
          };
        }
      } else if (arg.typeWordSpace === PromptWordSpaceType.PROMPT_NORMAL && state.resGetPromptCommunities) {
        Object.entries(state.resGetPromptCommunities).forEach(([key, value]) => {
          if (Array.isArray(value) && value.length > 0) {
            const index = value.findIndex((item) => item.id === arg.promptId);

            if (index !== -1 && state.resGetPromptCommunities) {
              state.resGetPromptCommunities[key as keyof GetPromptCommunitiesRes][index] = {
                ...state.resGetPromptCommunities[key as keyof GetPromptCommunitiesRes][index],
                saved: false,
              };
            }
          }
        });
      } else if (arg.typeWordSpace && state.resGetPromptPersonal) {
        Object.entries(state.resGetPromptPersonal).forEach(([key, value]) => {
          if (Array.isArray(value) && value.length > 0) {
            const index = value.findIndex((item) => item.id === arg.promptId);

            if (index !== -1 && state.resGetPromptPersonal) {
              state.resGetPromptPersonal[key as keyof GetPromptPersonalRes][index] = {
                ...state.resGetPromptPersonal[key as keyof GetPromptPersonalRes][index],
                saved: false,
              };
            }
          }
        });

        if (
          arg.typeWordSpace === TypePromptPersonal.savedList ||
          arg.typeWordSpace === TypePromptPersonal.myList ||
          arg.typeWordSpace === TypePromptPersonal.recentList
        ) {
          state.resGetPromptPersonal.savedList = state.resGetPromptPersonal.savedList.filter(
            (item) => item.id !== arg.promptId,
          );
        }
      } else if (
        state.responseSuggestionPrompt &&
        state.responseSuggestionPrompt.data &&
        state.responseSuggestionPrompt.data.length > 0
      ) {
        state.responseSuggestionPrompt.data = state.responseSuggestionPrompt.data.filter(
          (item) => item.id !== arg.promptId,
        );
      }
    })
    .addCase(promptDeleteSave.fulfilled, (state) => {
      state.pendingUserSaveDelete = false;
    })
    .addCase(promptDeleteSave.rejected, (state, { payload }) => {
      state.pendingUserSaveDelete = false;
      handleApiError(payload);
    })

    .addCase(deletePrompt.pending, (state) => {
      state.pendingDeletePrompt = true;
    })
    .addCase(deletePrompt.fulfilled, (state, { payload }) => {
      state.pendingDeletePrompt = false;

      if (payload && payload.data) {
        if (state.resGetPromptPersonal) {
          Object.entries(state.resGetPromptPersonal).forEach(([key, value]) => {
            if (Array.isArray(value) && value.length > 0) {
              const index = value.findIndex((item) => item.id === payload.data?.id);

              if (index !== -1 && state.resGetPromptPersonal) {
                state.resGetPromptPersonal[key as keyof GetPromptPersonalRes].splice(index, 1);
              }
            }
          });
        }
      }
    })
    .addCase(deletePrompt.rejected, (state, action) => {
      state.error = true;
      state.pendingDeletePrompt = false;
      handleApiError(action.payload);
    })

    .addCase(cretaePrompt.pending, (state) => {
      state.pendingCreatePrompt = true;
    })
    .addCase(cretaePrompt.fulfilled, (state, { payload }) => {
      state.pendingCreatePrompt = false;
      state.resCreatePrompt = payload.data;
    })
    .addCase(cretaePrompt.rejected, (state, { payload }) => {
      state.pendingCreatePrompt = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(updatePrompt.pending, (state) => {
      state.pendingCreatePrompt = true;
    })
    .addCase(updatePrompt.fulfilled, (state, { payload }) => {
      state.pendingCreatePrompt = false;
      state.resUpdatePrompt = payload.data;
    })
    .addCase(updatePrompt.rejected, (state, { payload }) => {
      state.pendingCreatePrompt = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getPromptPersonalWorkSpace.pending, (state) => {
      state.pendingGetPromptCommunities = true;
    })
    .addCase(getPromptPersonalWorkSpace.fulfilled, (state, { payload }) => {
      state.pendingGetPromptCommunities = false;
      state.resGetPromptPersonal = payload.data;
    })
    .addCase(getPromptPersonalWorkSpace.rejected, (state, { payload }) => {
      state.pendingGetPromptCommunities = false;
      state.resGetPromptCommunities = undefined;
      handleApiError(payload);
    })

    .addCase(getPromptSearchDiscover.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetPromptDiscover = true;
        state.resGetPromptDiscover = undefined;
      } else {
        state.loadingMore = true;
      }
    })
    .addCase(getPromptSearchDiscover.fulfilled, (state, { payload }) => {
      state.pendingGetPromptDiscover = false;
      state.loadingMore = false;

      if (payload.data && payload.data.data && payload.data.data.length > 0) {
        if (
          payload.typeApi === TypeApi.GET_MORE &&
          state.resGetPromptDiscover &&
          state.resGetPromptDiscover.data &&
          state.resGetPromptDiscover.data.length > 0
        ) {
          state.resGetPromptDiscover = {
            ...state.resGetPromptDiscover,
            data: [...state.resGetPromptDiscover.data, ...payload.data.data],
            total_record: payload.data.total_record,
          };
        } else if (payload.typeApi === TypeApi.GET_NEW) {
          state.resGetPromptDiscover = payload.data;
        }
      }
    })
    .addCase(getPromptSearchDiscover.rejected, (state, { payload }) => {
      state.pendingGetPromptDiscover = false;
      state.loadingMore = false;
      state.resGetPromptDiscover = undefined;
      handleApiError(payload);
    })

    .addCase(trainAssistantUpload.pending, (state) => {
      state.pendingTrainAssisatnt = true;
    })
    .addCase(trainAssistantUpload.fulfilled, (state, { payload }) => {
      state.pendingTrainAssisatnt = false;
      if (payload && payload.data && state.resDetailPrompt && state.resDetailPrompt.data) {
        state.resDetailPrompt.data = { ...state.resDetailPrompt.data, uploadFiles: payload.data.uploadFiles };
      }
    })
    .addCase(trainAssistantUpload.rejected, (state, { payload }) => {
      state.pendingTrainAssisatnt = false;
      state.resDetailPrompt = undefined;
      handleApiError(payload);
    })

    .addCase(removeFile.pending, (state, { meta: { arg } }) => {
      state.pendingRemoveFile = true;

      if (
        state.resDetailPrompt &&
        state.resDetailPrompt.data &&
        state.resDetailPrompt.data.uploadFiles &&
        state.resDetailPrompt.data.uploadFiles.length > 0
      ) {
        state.resDetailPrompt.data.uploadFiles = state.resDetailPrompt.data.uploadFiles.filter(
          (item) => item.id !== arg.id,
        );
      }
    })
    .addCase(removeFile.fulfilled, (state, { payload }) => {
      state.pendingRemoveFile = false;
      if (payload.data) {
        if (
          state.resDetailPrompt &&
          state.resDetailPrompt.data &&
          state.resDetailPrompt.data.uploadFiles &&
          state.resDetailPrompt.data.uploadFiles.length > 0
        ) {
          state.resDetailPrompt.data.uploadFiles = state.resDetailPrompt.data.uploadFiles.filter(
            (item) => item.id !== payload.data.id,
          );
        }
      }
    })
    .addCase(removeFile.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingRemoveFile = false;
      handleApiError(payload);
    })

    .addCase(updateLikePrompt, (state, { payload }) => {
      if (payload && state.resDetailPrompt && state.resDetailPrompt.data) {
        state.resDetailPrompt.data = { ...state.resDetailPrompt.data, like: payload.like, liked: true };
      }
    })

    .addCase(resetResponseCreatePrompt, (state, { payload }) => {
      state.resCreatePrompt = payload;
      state.resUpdatePrompt = payload;
    })

    .addCase(resetResGetPromptDiscover, (state, { payload }) => {
      state.resGetPromptDiscover = payload;
    })

    .addCase(resetResponseDetail, (state, { payload }) => {
      state.resDetailPrompt = payload;
    });
});
