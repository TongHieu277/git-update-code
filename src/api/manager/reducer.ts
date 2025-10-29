import type { ManagerInitalState } from '@/types/api/manager';

import { createReducer } from '@reduxjs/toolkit';

import { KEY_CHAT_BOT_APP_ID, THE_FIRST_MESSAGE_BELONGS_TO_JSON } from '@/config/constants';
import { convertRoleChatConversationFromValueToName, RoleChatConversation, TypeApi } from '@/config/enum';
import { handleApiError } from '@/utils';
import {
  changeAppIdChatbot,
  createNewBot,
  createNewChatConversation,
  createNewTypeBotConversation,
  generateImage,
  getDetailChatbot,
  getHistoryConversationChatbot,
  getImage,
  getPublicBots,
  getTags,
  resetCreateNewBot,
  resetResponseDetailChatbot,
  resetResponseHistoryConversation,
  resetResponseUploadFile,
  updateHistoryConversation,
  uploadFile,
} from './action';

export const managerReducer = createReducer({} as ManagerInitalState, ({ addCase }) => {
  addCase(getPublicBots.pending, (state, { meta: { arg } }) => {
    if (arg.typeApi === TypeApi.GET_NEW) {
      state.responseGetPublicBots = undefined;
      state.pendingGetBot = true;
    } else {
      state.loadMore = true;
    }
  })
    .addCase(getPublicBots.fulfilled, (state, { payload }) => {
      state.pendingGetBot = false;
      state.loadMore = false;
      if (payload && payload.data && payload.data.items && payload.data.items.length > 0) {
        if (payload.typeApi === TypeApi.GET_MORE) {
          if (state.responseGetPublicBots && state.responseGetPublicBots.items) {
            state.responseGetPublicBots.items = payload.data.items.reduce((preValue, itemData) => {
              if (
                state.responseGetPublicBots &&
                state.responseGetPublicBots.items &&
                !state.responseGetPublicBots.items.some(({ id }) => itemData.id === id)
              ) {
                preValue.push(itemData);
              }
              return preValue;
            }, state.responseGetPublicBots.items || []);
          } else {
            state.responseGetPublicBots = payload.data;
          }
        } else if (payload.typeApi === TypeApi.GET_NEW) {
          state.responseGetPublicBots = payload.data;
        }
      }
    })
    .addCase(getPublicBots.rejected, (state, { payload }) => {
      state.pendingGetBot = false;
      state.loadMore = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(createNewBot.pending, (state) => {
      state.pendingCreateBot = true;
    })
    .addCase(createNewBot.fulfilled, (state, { payload }) => {
      state.pendingCreateBot = false;
      state.responseCreateNewBot = payload.data;
    })
    .addCase(createNewBot.rejected, (state, { payload }) => {
      state.pendingCreateBot = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getTags.pending, (state) => {
      state.pendingGetTag = true;
    })
    .addCase(getTags.fulfilled, (state, { payload }) => {
      state.pendingGetTag = false;
      if (payload && payload.data) {
        state.responseGetTags = {
          ...payload,
          data: [{ id: 0, createdAt: '', deleted: false, updatedAt: '', name: 'All' }, ...payload.data],
        };
      }
    })
    .addCase(getTags.rejected, (state, { payload }) => {
      state.pendingGetTag = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(uploadFile.pending, (state) => {
      state.pendingUploadFile = true;
    })
    .addCase(uploadFile.fulfilled, (state, { payload }) => {
      state.pendingUploadFile = false;
      state.responseUploadFile = payload.data;
    })
    .addCase(uploadFile.rejected, (state, { payload }) => {
      state.pendingUploadFile = false;
      state.error = true;

      handleApiError(payload);
    })

    .addCase(generateImage.pending, (state) => {
      state.pendingGenerateImage = true;
    })
    .addCase(generateImage.fulfilled, (state, { payload }) => {
      state.pendingGenerateImage = false;
      state.responseGenerateImage = payload.data;
    })
    .addCase(generateImage.rejected, (state, { payload }) => {
      state.pendingGenerateImage = false;
      state.error = true;

      handleApiError(payload);
    })

    .addCase(getImage.pending, (state) => {
      state.pendingGetImage = true;
    })
    .addCase(getImage.fulfilled, (state, { payload }) => {
      state.pendingGetImage = false;
      state.responseUploadFile = payload.data;
    })
    .addCase(getImage.rejected, (state, {}) => {
      state.error = true;
      state.pendingGetImage = false;
      // handleApiError(payload);
    })

    .addCase(createNewTypeBotConversation.pending, (state) => {
      state.pendingNewTypeBot = true;
    })
    .addCase(createNewTypeBotConversation.fulfilled, (state, { payload }) => {
      state.pendingNewTypeBot = false;
      if (payload.data) {
        state.responseNewTypeBot = {
          ...payload.data,
          title: payload.data.title,
          promptId: payload.data.promptId,
        };
      }
    })
    .addCase(createNewTypeBotConversation.rejected, (state, { payload }) => {
      state.pendingNewTypeBot = false;
      state.error = true;
      state.responseHistoryConversation.push({
        role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
        title: payload?.data?.message?.trim() || 'Xin lỗi!\nCó lỗi xảy ra!',
      });
    })

    .addCase(createNewChatConversation.pending, (state) => {
      state.pendingNewChat = true;
      state.pendingNewTypeBot = undefined;
    })
    .addCase(createNewChatConversation.fulfilled, (state, { payload }) => {
      state.pendingNewChat = false;
      state.responseNewChat = payload.data;
    })
    .addCase(createNewChatConversation.rejected, (state, { payload }) => {
      state.pendingNewChat = false;
      state.error = true;
      state.responseHistoryConversation.push({
        role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
        title: payload?.data?.message?.trim() || 'Xin lỗi!\nCó lỗi xảy ra!',
      });
    })

    .addCase(getDetailChatbot.pending, (state) => {
      state.pendingGetDetailBot = true;
      state.responseHistoryConversation = [];
    })
    .addCase(getDetailChatbot.fulfilled, (state, { payload }) => {
      state.pendingGetDetailBot = false;
      state.responseDetailBot = payload.data;
      if (payload.data) {
        if (state.responseHistoryConversation && state.responseHistoryConversation.length >= 0) {
          if (payload.data && payload.data.firstMessage) {
            state.responseHistoryConversation.unshift({
              role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
              title: payload.data.firstMessage,
            });
          } else {
            state.responseHistoryConversation.unshift({
              role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
              title: state.dataSettingChatbot?.message || 'Xin chào! Tôi có giúp gì cho bạn?',
            });
          }
        }
      }
    })
    .addCase(getDetailChatbot.rejected, (state, { payload }) => {
      state.pendingGetDetailBot = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getHistoryConversationChatbot.pending, (state) => {
      state.pendingGetHistory = true;
    })
    .addCase(getHistoryConversationChatbot.fulfilled, (state, { payload }) => {
      state.pendingGetHistory = false;
      if (payload.items && payload.items.length > 0) {
        if (payload.items.some(({ title }) => title?.trim()?.startsWith(THE_FIRST_MESSAGE_BELONGS_TO_JSON))) {
          payload.items.forEach(({ title }, index, array) => {
            if (title?.trim()?.startsWith(THE_FIRST_MESSAGE_BELONGS_TO_JSON)) {
              array[index] = {
                ...array[index],
                title: array[index].title?.trim()?.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, ''),
              };
            }
          });
        }
        if (state.responseHistoryConversation.length <= 0) {
          state.responseHistoryConversation = payload.items.reverse();
        } else {
          state.responseHistoryConversation = [...state.responseHistoryConversation, ...payload.items.reverse()];
        }
      }
    })
    .addCase(getHistoryConversationChatbot.rejected, (state) => {
      state.pendingGetHistory = false;
      state.error = true;
      state.responseHistoryConversation = [
        {
          role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
          title: state.dataSettingChatbot?.message || 'Hello! Can I help you?',
        },
      ];
    })

    .addCase(updateHistoryConversation, (state, { payload }) => {
      if (typeof payload !== 'undefined') {
        state.responseHistoryConversation.push(payload);
      } else {
        state.responseHistoryConversation = [
          {
            role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
            title: state.responseDetailBot?.firstMessage || 'Hello! Can I help you?',
          },
        ];
      }
    })

    .addCase(changeAppIdChatbot, (state, { payload }) => {
      state.appIdChatbot = payload;
      if (typeof payload === 'number') {
        if (
          !window.localStorage.getItem(KEY_CHAT_BOT_APP_ID) ||
          (window.localStorage.getItem(KEY_CHAT_BOT_APP_ID) &&
            Number(window.localStorage.getItem(KEY_CHAT_BOT_APP_ID)) !== payload)
        ) {
          window.localStorage.setItem(KEY_CHAT_BOT_APP_ID, payload.toString());
        }
      } else if (typeof payload === 'undefined' && window.localStorage.getItem(KEY_CHAT_BOT_APP_ID)) {
        window.localStorage.removeItem(KEY_CHAT_BOT_APP_ID);
      }
    })

    .addCase(resetResponseHistoryConversation, (state) => {
      state.responseHistoryConversation = [];
    })
    .addCase(resetResponseDetailChatbot, (state, { payload }) => {
      state.appIdChatbot = payload;
      state.dataSettingChatbot = payload;
      state.responseNewChat = payload;
      state.responseNewTypeBot = payload;
      state.pendingNewChat = payload;
      state.pendingNewTypeBot = payload;
      state.responseHistoryConversation = [];
      state.responseDetailBot = payload;
    })

    .addCase(resetResponseUploadFile, (state, { payload }) => {
      state.responseUploadFile = payload;
      state.responseGenerateImage = payload;
    })

    .addCase(resetCreateNewBot, (state, { payload }) => {
      state.responseCreateNewBot = payload;
    });

  // .addCase(updatePendingGenerate, (state, { payload }) => {
  //   state.pendingUpload = payload;
  // });
});
