import type { ChatInitialState, IRelatedContentsItem } from '@/types/api/chat';

import { createReducer } from '@reduxjs/toolkit';
import { message } from 'antd';
import dayjs from 'dayjs';

import {
  convertRoleChatConversationFromValueToName,
  RoleChatConversation,
  TypeApi,
  TypeRoleString,
} from '@/config/enum';
import { handleApiError } from '@/utils';

import {
  addAnswerChatCoverAssistantStop,
  addAnswerChatStop,
  addAssistantItem,
  addFeedback,
  addMessageConversationsBot,
  addNewBots,
  addNewChat,
  addNewChatBotItem,
  addNewChatCoverAssistant,
  bookTicketChat,
  // bookTicketChat,
  changeModelChatGPT,
  chatCoverCreateAssistant,
  chatItemRelation,
  chatItemRelationAnswer,
  chatWithChatGPTSummary,
  createNewChat,
  createNewChatBot,
  createNewConversationV2,
  createNewTypeBotV2,
  deleteChatBot,
  deleteChatItem,
  deleteFileUpload,
  deleteFileUploadAssistant,
  deleteUploadFile,
  detailSettingBot,
  getAllChatBot,
  getAllChatItems,
  getAllConversationAssistants,
  getAllConversations,
  getAllConversationsBot,
  getAllHistoryChatBot,
  getAllSiteMap,
  getDetailChatBot,
  getGroupConversationList,
  getLastChatPdf,
  getPublishBanks,
  getUrlLoginFaceBook,
  getUrlLoginZalo,
  getVoiceByIdItemChat,
  menuHistoryChat,
  menuHistoryChatPDF,
  resetAllConversations,
  resetBookTicket,
  resetCreateResponseNewChat,
  resetDataAllSiteMap,
  resetGetChatCoverAssistant,
  resetLastChatBot,
  resetLastChatBotConservation,
  resetResponseAddNewChatBot,
  resetResponseAddNewChatBotItem,
  resetResponseAllConservation,
  resetResponseCreateNewChatBot,
  resetResponseCreateNewTypeBotV2,
  resetResponseDetailChatBot,
  resetResponseGetUrlLoginFaceBook,
  resetResponseGetUrlLoginZalo,
  resetResponseTrainBot,
  trainChatBot,
  updateChatItem,
  updateConversationAutoRep,
  updateHistoryChatPdf,
  updateIdForChat,
  updateMediaUrl,
  updateMessageChatAiva,
  updateSettingBot,
  updateSettingBotAutoRep,
  uploadFileByChat,
  uploadFilesAssistant,
  uploadImage,
  uploadLinkWebsite,
} from './action';

export const chatReducer = createReducer({} as ChatInitialState, ({ addCase }) => {
  addCase(createNewChat.pending, (state) => {
    state.pending = true;
    state.responseNewChat = undefined;
  })
    .addCase(createNewChat.fulfilled, (state, { payload }) => {
      state.pending = false;
      if (payload) {
        state.responseNewChat = payload.data;
        if (payload.data && payload.data.data) {
          if (
            payload.chatAIType &&
            state.responseGetGroupConversationList &&
            state.responseGetGroupConversationList.data
          ) {
            state.responseGetGroupConversationList.data?.unshift(payload.data.data);
          } else if (state.responseGetAllChatItems && state.responseGetAllChatItems.items) {
            state.responseGetAllChatItems.items?.unshift(payload.data.data);
          }
        }
      }
      state.responseUploadImage = undefined;
      state.responseUploadImageGemini = undefined;
    })
    .addCase(createNewChat.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      state.responseNewChat = undefined;
      handleApiError(payload);
    })

    .addCase(getAllChatItems.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetAllHistory = true;
        state.responseGetAllChatItems = undefined;
      } else {
        state.loadingMore = true;
      }
    })
    .addCase(getAllChatItems.fulfilled, (state, { payload }) => {
      state.pendingGetAllHistory = false;
      state.loadingMore = false;

      if (payload.data && payload.data.items && payload.data.items.length > 0) {
        if (
          payload.typeApi === TypeApi.GET_MORE &&
          state.responseGetAllChatItems &&
          state.responseGetAllChatItems.items &&
          state.responseGetAllChatItems.items.length > 0
        ) {
          state.responseGetAllChatItems = {
            ...state.responseGetAllChatItems,
            items: [...state.responseGetAllChatItems.items, ...payload.data.items],
            total: payload.data.total,
          };
        } else {
          state.responseGetAllChatItems = payload.data;
        }
      }
    })
    .addCase(getAllChatItems.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetAllHistory = false;
      state.loadingMore = false;
      state.responseGetAllChatItems = undefined;
      handleApiError(payload);
    })

    .addCase(getGroupConversationList.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetGroupConversationList = true;
        state.responseGetGroupConversationList = undefined;
      } else {
        state.loadingMore = true;
      }
    })
    .addCase(getGroupConversationList.fulfilled, (state, { payload }) => {
      state.pendingGetGroupConversationList = false;
      state.loadingMore = false;

      if (payload.data && payload.data.data && payload.data.data.length > 0) {
        if (
          payload.typeApi === TypeApi.GET_MORE &&
          state.responseGetGroupConversationList &&
          state.responseGetGroupConversationList.data &&
          state.responseGetGroupConversationList.data.length > 0
        ) {
          state.responseGetGroupConversationList = {
            ...state.responseGetGroupConversationList,
            items: [...state.responseGetGroupConversationList.data, ...payload.data.data],
            total: payload.data.total,
          };
        } else {
          state.responseGetGroupConversationList = payload.data;
        }
      }
    })
    .addCase(getGroupConversationList.rejected, (state, { payload }) => {
      state.pendingGetGroupConversationList = false;
      state.responseGetGroupConversationList = undefined;
      handleApiError(payload);
    })

    .addCase(menuHistoryChat, (state, { payload }) => {
      if (payload && state.responseGetAllChatItems) {
        state.responseGetAllChatItems.items = payload;
      }
    })

    .addCase(menuHistoryChatPDF, (state, { payload }) => {
      if (payload && state.responseGetAllChatBot) {
        state.responseGetAllChatBot.items = payload;
      }
    })

    .addCase(createNewConversationV2.pending, (state) => {
      state.pendingNewConversationItem = true;
      state.responseNewConversationV2 = undefined;
      state.responseSetDataChat = { title: '', content: '' };
    })
    .addCase(createNewConversationV2.fulfilled, (state, { payload }) => {
      state.pendingNewConversationItem = false;
      state.responseNewConversationV2 = payload;
      state.responseUploadImage = undefined;
      state.responseUploadImageGemini = undefined;
    })
    .addCase(createNewConversationV2.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingNewConversationItem = false;
      state.responseNewConversationV2 = undefined;
      // state.responseNewConversation = undefined;
      handleApiError(payload);
    })

    .addCase(addAnswerChatStop.pending, (state, { meta: { arg } }) => {
      state.pendingAddAnswerChatStop = true;
      state.responseAddAnswerChatStop = undefined;

      const itemMessage = {
        deleted: false,
        createdAt: dayjs().toString(),
        updatedAt: dayjs().toString(),
        title: arg.title,
        id: 0,
        role: TypeRoleString.ASSISTANT,
        content: arg.content,
        chatId: arg.chatId,
        source: arg.chatSource,
      };

      if (
        state.responseGetAllConversations &&
        state.responseGetAllConversations.items &&
        state.responseGetAllConversations.items.length > 0
      ) {
        state.responseGetAllConversations.items.push(itemMessage);
      } else {
        state.responseGetAllConversations = {
          items: [itemMessage],
          message: 'success',
        };
      }
    })
    .addCase(addAnswerChatStop.fulfilled, (state, { payload }) => {
      state.pendingAddAnswerChatStop = false;
      state.responseAddAnswerChatStop = payload;

      if (
        payload.data &&
        payload.data.id &&
        state.responseGetAllConversations &&
        state.responseGetAllConversations.items &&
        state.responseGetAllConversations.items.length > 0
      ) {
        /**
         * *Khi res trả về, tìm tin nhắn cuối của Bot.
         * * Sau đó cập nhật lại Id cho tin nhắn đó.
         * * Mục đích là để thuận tiện cho những việc cần dùng đến ID.
         */
        const findLastIndexBotMessage = state.responseGetAllConversations.items.findLastIndex(
          ({ role }) => role === TypeRoleString.ASSISTANT,
        );

        if (findLastIndexBotMessage >= 0) {
          state.responseGetAllConversations.items[findLastIndexBotMessage] = {
            ...state.responseGetAllConversations.items[findLastIndexBotMessage],
            id: payload.data.id,
          };
        }
      }
    })
    .addCase(addAnswerChatStop.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingAddAnswerChatStop = false;
      state.responseAddAnswerChatStop = undefined;
      // state.responseNewConversation = undefined;
      handleApiError(payload);
    })

    .addCase(updateIdForChat, (state, { payload }) => {
      if (
        state.responseGetAllConversations &&
        state.responseGetAllConversations.items &&
        state.responseGetAllConversations.items.length > 0
      ) {
        const findIndexMessage = state.responseGetAllConversations.items.findLastIndex(
          ({ role, boolean }) => role === TypeRoleString.USER && boolean === 'false',
        );

        if (findIndexMessage >= 0) {
          state.responseGetAllConversations.items[findIndexMessage] = {
            ...state.responseGetAllConversations.items[findIndexMessage],
            id: payload.idChat,
            boolean: 'true',
          };
        }
      }
    })

    .addCase(updateMessageChatAiva.pending, (state, { meta: { arg } }) => {
      const itemMessage = {
        deleted: false,
        createdAt: dayjs().toString(),
        updatedAt: dayjs().toString(),
        title: arg.title,
        id: arg.id,
        role: TypeRoleString.ASSISTANT,
        content: arg.content,
        chatId: arg.id,
      };

      if (
        state.responseGetAllConversations &&
        state.responseGetAllConversations.items &&
        state.responseGetAllConversations.items.length > 0
      ) {
        state.responseGetAllConversations.items.push(itemMessage);
      } else {
        state.responseGetAllConversations = {
          items: [itemMessage],
          message: 'success',
        };
      }
    })

    .addCase(chatItemRelationAnswer.pending, (state, { meta: { arg } }) => {
      state.pendingChatItemRelationAnswer = true;
      state.responseChatItemRelationAnswer = undefined;

      const itemMessage: IRelatedContentsItem = {
        content: arg.title!,
        source: arg.chatSource,
      };

      if (
        state.responseGetAllConversations &&
        state.responseGetAllConversations.items &&
        state.responseGetAllConversations.items.length > 0
      ) {
        const items = state.responseGetAllConversations.items;

        if (arg.indexChat) {
          const assistantItem = items[arg.indexChat];

          const relatedContents = (
            assistantItem.relatedContents && assistantItem.relatedContents.length > 0
              ? assistantItem.relatedContents
              : [
                  {
                    content: assistantItem.title!,
                    source: null,
                  },
                ]
          ).flatMap((item) => (Array.isArray(item) ? item : [item]));

          const validRelatedContents = relatedContents.filter(
            (item) => typeof item.content === 'string' && item.content.length > 0,
          );

          const updatedRelatedContents = [...validRelatedContents, itemMessage];

          const updatedAssistantItem = {
            ...assistantItem,
            relatedContents: updatedRelatedContents,
          };

          items[arg.indexChat] = updatedAssistantItem;
        }
      }
    })
    .addCase(chatItemRelationAnswer.fulfilled, (state, { payload }) => {
      state.pendingChatItemRelationAnswer = false;
      state.responseChatItemRelationAnswer = payload;

      if (
        payload.data &&
        payload.data.id &&
        state.responseGetAllConversations &&
        state.responseGetAllConversations.items &&
        state.responseGetAllConversations.items.length > 0
      ) {
        /**
         * *Khi res trả về, tìm tin nhắn cuối của Bot.
         * * Sau đó cập nhật lại Id cho tin nhắn đó.
         * * Mục đích là để thuận tiện cho những việc cần dùng đến ID.
         */
        const findLastIndexBotMessage = state.responseGetAllConversations.items.findLastIndex(
          ({ role }) => role === TypeRoleString.ASSISTANT,
        );

        if (findLastIndexBotMessage >= 0) {
          state.responseGetAllConversations.items[findLastIndexBotMessage] = {
            ...state.responseGetAllConversations.items[findLastIndexBotMessage],
            id: payload.data.id,
          };
        }
      }
    })
    .addCase(chatItemRelationAnswer.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingChatItemRelationAnswer = false;
      state.responseChatItemRelationAnswer = undefined;
      // state.responseNewConversation = undefined;
      handleApiError(payload);
    })

    .addCase(chatItemRelation.pending, (state) => {
      state.pendingChatItemRelation = true;
      state.responseChatItemRelation = undefined;
    })
    .addCase(chatItemRelation.fulfilled, (state, { payload }) => {
      state.pendingChatItemRelation = false;
      if (payload) {
        state.responseChatItemRelation = payload;
      }
    })
    .addCase(chatItemRelation.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingChatItemRelation = false;
      state.responseChatItemRelation = undefined;
      handleApiError(payload);
    })

    .addCase(addNewChat, (state, { payload }) => {
      if (state.responseGetAllConversations) {
        if (state.responseGetAllConversations.items) {
          if (state.responseGetAllConversations.items.length === 0) {
            state.responseGetAllConversations.items.push(payload);
          } else {
            state.responseGetAllConversations.items.push(payload);
          }
        } else {
          state.responseGetAllConversations.items = [payload];
        }
      } else {
        state.responseGetAllConversations = { items: [payload], message: 'success' };
      }
    })

    .addCase(getAllConversations.pending, (state) => {
      state.pendingNewConversation = true;
      // state.responseGetAllConversations = undefined;
    })
    .addCase(getAllConversations.fulfilled, (state, { payload }) => {
      state.pendingNewConversation = false;
      if (payload) {
        state.responseGetAllConversations = payload;
        state.responseGetAllConversations.items?.reverse();
      }
    })
    .addCase(getAllConversations.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingNewConversation = false;
      state.responseGetAllConversations = undefined;
      handleApiError(payload);
    })

    .addCase(getAllConversationAssistants.pending, (state) => {
      state.pendingNewConversation = true;
      // state.responseGetAllConversations = undefined;
    })
    .addCase(getAllConversationAssistants.fulfilled, (state, { payload }) => {
      state.pendingNewConversation = false;
      if (payload) {
        const tempAssistantItems = state.responseGetAllChatAssistant?.items?.filter((item) => item.id === 0) || [];

        state.responseGetAllChatAssistant = {
          ...payload,
          items: [...(payload.items || []), ...tempAssistantItems],
        };

        state.responseGetAllChatAssistant.items?.reverse();
      }
    })
    .addCase(getAllConversationAssistants.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingNewConversation = false;
      state.responseGetAllChatAssistant = undefined;
      handleApiError(payload);
    })

    .addCase(resetAllConversations, (state) => {
      state.responseGetAllConversations = undefined;
    })

    .addCase(getAllConversationsBot.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetAllConversationsBot = true;
        state.responseGetAllConversationsBot = undefined;
      }
    })
    .addCase(getAllConversationsBot.fulfilled, (state, { payload }) => {
      state.pendingGetAllConversationsBot = false;
      if (payload && payload.data && payload.data.items && payload.data.items.length > 0) {
        if (payload.typeApi === TypeApi.GET_MORE) {
          if (state.responseGetAllConversationsBot && state.responseGetAllConversationsBot.items) {
            state.responseGetAllConversationsBot.items = payload.data.items
              .reduce((acc, itemData) => {
                if (
                  state.responseGetAllConversationsBot &&
                  state.responseGetAllConversationsBot.items &&
                  !state.responseGetAllConversationsBot.items.some(({ id }) => itemData.id === id)
                ) {
                  acc.push(itemData);
                }
                return acc;
              }, state.responseGetAllConversationsBot.items || [])
              .sort((a, b) => a.id - b.id);
            if (state.responseGetAllConversationsBot.total !== payload.data.total) {
              state.responseGetAllConversationsBot.total = payload.data.total;
            }
          } else {
            state.responseGetAllConversationsBot = payload.data;
          }
        } else if (payload.typeApi === TypeApi.GET_NEW) {
          state.responseGetAllConversationsBot = payload.data;
          state.responseGetAllConversationsBot.items?.reverse();
        }
        // state.responseGetAllConversationsBot = payload.data;
        // state.responseGetAllConversationsBot.items?.reverse();
      }
    })
    .addCase(getAllConversationsBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetAllConversationsBot = false;
      state.responseGetAllConversationsBot = undefined;
      handleApiError(payload);
    })

    .addCase(addMessageConversationsBot, (state, { payload }) => {
      if (
        state.responseGetAllConversationsBot &&
        state.responseGetAllConversationsBot.items &&
        state.responseGetAllConversationsBot.items.length > 0
      ) {
        state.responseGetAllConversationsBot.items = [...state.responseGetAllConversationsBot.items, payload];
      }
    })

    .addCase(updateChatItem.pending, (state) => {
      state.pending = true;
      state.responseUpdateChatItem = undefined;
    })
    .addCase(updateChatItem.fulfilled, (state, { payload }) => {
      state.pending = false;
      if (payload) {
        state.responseUpdateChatItem = payload;
      }
    })
    .addCase(updateChatItem.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      state.responseUpdateChatItem = undefined;
      handleApiError(payload);
    })

    .addCase(addFeedback.pending, (state) => {
      state.pendingFeedback = true;
    })
    .addCase(addFeedback.fulfilled, (state, { payload }) => {
      state.pendingFeedback = false;

      if (
        payload &&
        payload.data &&
        state.responseGetAllConversations &&
        state.responseGetAllConversations.items &&
        state.responseGetAllConversations.items.length > 0
      ) {
        const itemIndex = state.responseGetAllConversations.items.findIndex((item) => item.id === payload.data?.id);

        if (itemIndex !== -1) {
          state.responseGetAllConversations.items[itemIndex].like = payload.data.like;
        }
      }
    })
    .addCase(addFeedback.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingFeedback = false;
      handleApiError(payload);
    })

    .addCase(deleteChatItem.pending, (state) => {
      state.pending = true;
      state.responseDeleteChatItem = undefined;
    })
    .addCase(deleteChatItem.fulfilled, (state, { payload }) => {
      state.pending = false;

      if (payload && payload.data && payload.data.data) {
        if (
          payload.chatAIType &&
          state.responseGetGroupConversationList &&
          state.responseGetGroupConversationList.data &&
          state.responseGetGroupConversationList.data.length > 0
        ) {
          state.responseGetGroupConversationList.data = state.responseGetGroupConversationList.data.filter(
            (item) => item.id !== payload.data.data?.id,
          );
        } else if (
          state.responseGetAllChatItems &&
          state.responseGetAllChatItems.items &&
          state.responseGetAllChatItems.items.length > 0
        ) {
          state.responseGetAllChatItems.items = state.responseGetAllChatItems.items.filter(
            (item) => item.id !== payload.data.data?.id,
          );
        }
      }
    })
    .addCase(deleteChatItem.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      state.responseDeleteChatItem = undefined;
      handleApiError(payload);
    })

    .addCase(addNewBots.pending, (state) => {
      state.pendingUpload = true;
    })
    .addCase(addNewBots.fulfilled, (state, { payload }) => {
      state.pendingUpload = false;
      state.responseAddNewChatBot = payload.data;
      // message.success('Thêm trợ lý thành công');
    })
    .addCase(addNewBots.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpload = false;
      state.responseAddNewChatBot = undefined;
      state.responseErrorResponse = payload;
      handleApiError(payload);
    })

    .addCase(trainChatBot.pending, (state) => {
      state.pendingTrainBot = true;
      // state.responseTrainChatBot = undefined;
    })
    .addCase(trainChatBot.fulfilled, (state, { payload }) => {
      state.pendingTrainBot = false;
      state.responseTrainChatBot = payload.message;
    })
    .addCase(trainChatBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingTrainBot = false;
      state.responseTrainChatBot = undefined;
      handleApiError(payload);
    })
    .addCase(getAllChatBot.pending, (state, { meta: { arg } }) => {
      if (arg.typeChatBot === TypeApi.GET_NEW) {
        state.pendingGetAllChatBot = true;
        state.responseGetAllChatBot = undefined;
      }
    })
    .addCase(getAllChatBot.fulfilled, (state, { payload }) => {
      state.pendingGetAllChatBot = false;
      if (payload.typeChatBot === TypeApi.GET_MORE) {
        if (state.responseGetAllChatBot && state.responseGetAllChatBot.items) {
          payload.data.items?.forEach((itemData) => {
            if (
              state.responseGetAllChatBot &&
              state.responseGetAllChatBot.items &&
              !state.responseGetAllChatBot.items.some(({ id }) => itemData.id === id)
            ) {
              state.responseGetAllChatBot.items.push(itemData);
            }
          });
          if (state.responseGetAllChatBot.total !== payload.data.total) {
            state.responseGetAllChatBot.total = payload.data.total;
          }
        } else {
          state.responseGetAllChatItems = payload.data;
        }
      } else if (payload.typeChatBot === TypeApi.GET_NEW) {
        state.responseGetAllChatBot = payload.data;
      }
    })
    .addCase(getAllChatBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetAllChatBot = false;
      state.responseGetAllChatBot = undefined;
      handleApiError(payload);
    })

    .addCase(chatCoverCreateAssistant.pending, (state) => {
      state.pendingChatCoverAssistant = true;
      state.resChatCoverCreateAssistant = undefined;
    })
    .addCase(chatCoverCreateAssistant.fulfilled, (state, { payload }) => {
      state.pendingChatCoverAssistant = false;
      state.resChatCoverCreateAssistant = payload;
    })
    .addCase(chatCoverCreateAssistant.rejected, (state) => {
      state.error = true;
      state.pendingChatCoverAssistant = false;
      state.resChatCoverCreateAssistant = undefined;
    })

    .addCase(addNewChatCoverAssistant, (state, { payload }) => {
      if (state.responseGetAllChatAssistant) {
        if (state.responseGetAllChatAssistant.items) {
          if (state.responseGetAllChatAssistant.items.length === 0) {
            state.responseGetAllChatAssistant.items.push(payload);
          } else {
            state.responseGetAllChatAssistant.items.push(payload);
          }
        } else {
          state.responseGetAllChatAssistant.items = [payload];
        }
      } else {
        state.responseGetAllChatAssistant = { items: [payload], message: 'success' };
      }
    })

    .addCase(addAnswerChatCoverAssistantStop.pending, (state, { meta: { arg } }) => {
      state.pendingAnswerChatCover = true;
      state.responseAddAnswerChatCoverAssistantStop = undefined;

      const itemMessage = {
        deleted: false,
        createdAt: dayjs().toString(),
        updatedAt: dayjs().toString(),
        title: arg.title,
        id: 0,
        role: TypeRoleString.ASSISTANT,
        content: arg.content,
        chatId: arg.chatId,
        source: arg.chatSource,
      };

      if (
        state.responseGetAllChatAssistant &&
        state.responseGetAllChatAssistant.items &&
        state.responseGetAllChatAssistant.items.length > 0
      ) {
        state.responseGetAllChatAssistant.items.push(itemMessage);
      } else {
        state.responseGetAllChatAssistant = {
          items: [itemMessage],
          message: 'success',
        };
      }
    })
    .addCase(addAnswerChatCoverAssistantStop.fulfilled, (state, { payload }) => {
      state.pendingAnswerChatCover = true;
      state.responseAddAnswerChatCoverAssistantStop = undefined;

      if (
        payload.data &&
        payload.data.id &&
        state.responseGetAllChatAssistant &&
        state.responseGetAllChatAssistant.items &&
        state.responseGetAllChatAssistant.items.length > 0
      ) {
        /**
         * *Khi res trả về, tìm tin nhắn cuối của Bot.
         * * Sau đó cập nhật lại Id cho tin nhắn đó.
         * * Mục đích là để thuận tiện cho những việc cần dùng đến ID.
         */
        const findLastIndexBotMessage = state.responseGetAllChatAssistant.items.findLastIndex(
          ({ role }) => role === TypeRoleString.USER,
        );

        if (findLastIndexBotMessage >= 0) {
          state.responseGetAllChatAssistant.items[findLastIndexBotMessage] = {
            ...state.responseGetAllChatAssistant.items[findLastIndexBotMessage],
            id: payload.data.id,
            content: payload.data.title,
          };
        }
      }
    })
    .addCase(addAnswerChatCoverAssistantStop.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingAnswerChatCover = false;
      state.responseAddAnswerChatCoverAssistantStop = undefined;
      // state.responseNewConversation = undefined;
      handleApiError(payload);
    })

    .addCase(getDetailChatBot.pending, (state) => {
      state.pending = true;
      state.responseGetDetailChatBot = undefined;
    })
    .addCase(getDetailChatBot.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseGetDetailChatBot = payload.data;
    })
    .addCase(getDetailChatBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      state.responseGetDetailChatBot = undefined;
      handleApiError(payload);
    })
    .addCase(createNewChatBot.pending, (state) => {
      state.pendingNewChatBot = true;
      state.responseCreateNewChatBot = undefined;
    })
    .addCase(createNewChatBot.fulfilled, (state, { payload }) => {
      state.pendingNewChatBot = false;
      state.responseCreateNewChatBot = payload?.data;
    })
    .addCase(createNewChatBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingNewChatBot = false;
      state.responseCreateNewChatBot = undefined;
      handleApiError(payload);
    })

    .addCase(createNewTypeBotV2.pending, (state) => {
      state.pendingNewChatBot = true;
      state.responseCreateNewTypeBotV2 = undefined;
    })
    .addCase(createNewTypeBotV2.fulfilled, (state, { payload }) => {
      state.pendingNewChatBot = false;
      state.responseCreateNewTypeBotV2 = payload.data;
    })
    .addCase(createNewTypeBotV2.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingNewChatBot = false;
      state.responseCreateNewTypeBotV2 = undefined;
      handleApiError(payload);
    })

    .addCase(addNewChatBotItem.pending, (state) => {
      state.pendingSendMessage = true;
      state.responseAddNewChatBotItem = undefined;
    })
    .addCase(addNewChatBotItem.fulfilled, (state, { payload }) => {
      state.pendingSendMessage = false;
      state.responseAddNewChatBotItem = payload?.data;
    })
    .addCase(addNewChatBotItem.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingSendMessage = false;
      state.responseAddNewChatBotItem = undefined;
      handleApiError(payload);
    })

    .addCase(updateHistoryChatPdf, (state, { payload }) => {
      if (typeof payload !== 'undefined') {
        if (state.responseGetAllConversationsBot) {
          if (state.responseGetAllConversationsBot.items) {
            if (state.responseGetAllConversationsBot.items.length === 0) {
              state.responseGetAllConversationsBot.items.push(payload);
            } else {
              state.responseGetAllConversationsBot.items.push(payload);
            }
          } else {
            state.responseGetAllConversationsBot.items = [payload];
          }
        } else {
          state.responseGetAllConversationsBot = { items: [payload], message: 'success' };
        }
      } else {
        if (state.responseGetAllConversationsBot && state.responseGetAllConversationsBot.items) {
          state.responseGetAllConversationsBot.items = [
            {
              role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
              content: 'Xin chào! Tôi có giúp gì cho bạn?',
              createdAt: dayjs().format(),
              updatedAt: dayjs().format(),
              title: 'Xin chào! Tôi có giúp gì cho bạn?',
              id: 0,
              deleted: false,
            },
          ];
        }
      }
    })

    .addCase(getAllHistoryChatBot.pending, (state) => {
      state.pendingCreateImage = true;
      // state.responseCreateImage = undefined;
    })
    .addCase(getAllHistoryChatBot.fulfilled, (state, { payload }) => {
      state.pendingCreateImage = false;
      state.responseGetAllHistoryChatBot = payload;
    })
    .addCase(getAllHistoryChatBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingCreateImage = false;
      state.responseGetAllHistoryChatBot = undefined;

      handleApiError(payload);
    })

    .addCase(deleteUploadFile.pending, (state) => {
      state.pendingDeleteUploadFile = true;
    })
    .addCase(deleteUploadFile.fulfilled, (state, { payload }) => {
      state.pendingDeleteUploadFile = false;
      if (payload.data) {
        state.responseDeleteUploadFile = payload.data;

        if (state.responseGetDetailChatBot && state.responseGetDetailChatBot.length > 0) {
          const findIndex = state.responseGetDetailChatBot.findIndex(({ id }) => payload.data?.id === id);

          if (findIndex >= 0) {
            state.responseGetDetailChatBot.splice(findIndex, 1);
          }
        }
      }
    })
    .addCase(deleteUploadFile.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingDeleteUploadFile = false;
      handleApiError(payload);
    })

    .addCase(deleteChatBot.pending, (state) => {
      state.pendingDeleteBot = true;
    })
    .addCase(deleteChatBot.fulfilled, (state, { payload }) => {
      state.pendingDeleteBot = false;
      state.responseDeleteChatBot = payload.data;
    })
    .addCase(deleteChatBot.rejected, (state, { payload }) => {
      state.error = true;
      state.responseDeleteChatBot = undefined;
      state.pendingDeleteBot = false;
      handleApiError(payload);
    })

    .addCase(detailSettingBot.pending, (state) => {
      state.pendingGetDetailBot = true;
      state.responseDetailBot = undefined;
    })
    .addCase(detailSettingBot.fulfilled, (state, { payload }) => {
      state.pendingGetDetailBot = false;
      state.responseDetailBot = payload.data;
    })
    .addCase(detailSettingBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetDetailBot = false;
      handleApiError(payload);
    })

    .addCase(updateSettingBot.pending, (state) => {
      state.pending = true;
    })
    .addCase(updateSettingBot.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseUpdateBot = payload.data;
    })
    .addCase(updateSettingBot.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      handleApiError(payload);
    })
    .addCase(updateSettingBotAutoRep.pending, (state) => {
      state.pending = true;
    })
    .addCase(updateSettingBotAutoRep.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseUpdateAutoReply = payload.data;
    })
    .addCase(updateSettingBotAutoRep.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      handleApiError(payload);
    })
    .addCase(updateConversationAutoRep.pending, (state) => {
      state.pending = true;
    })
    .addCase(updateConversationAutoRep.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseUpdateAutoReply = payload.data;
    })
    .addCase(updateConversationAutoRep.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      handleApiError(payload);
    })

    .addCase(uploadLinkWebsite.pending, (state) => {
      state.pendingUploadLink = true;
    })
    .addCase(uploadLinkWebsite.fulfilled, (state, { payload }) => {
      state.pendingUploadLink = false;
      state.responseUploadLink = payload;
      message.success('Thêm link website thành công');
    })
    .addCase(uploadLinkWebsite.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUploadLink = false;
      handleApiError(payload);
    })

    .addCase(getAllSiteMap.pending, (state) => {
      state.pendingAllSiteMap = true;
    })
    .addCase(getAllSiteMap.fulfilled, (state, { payload }) => {
      state.pendingAllSiteMap = false;
      state.responseAllSiteMap = payload;
    })
    .addCase(getAllSiteMap.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingAllSiteMap = false;
      handleApiError(payload);
    })

    .addCase(getUrlLoginZalo.pending, (state) => {
      state.pendingTrainBot = true;
      state.responseGetUrlLoginZalo = undefined;
    })
    .addCase(getUrlLoginZalo.fulfilled, (state, { payload }) => {
      state.pendingTrainBot = false;
      state.responseGetUrlLoginZalo = payload.data;
    })
    .addCase(getUrlLoginZalo.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingTrainBot = false;
      state.responseGetUrlLoginZalo = undefined;
      handleApiError(payload);
    })
    .addCase(getUrlLoginFaceBook.pending, (state) => {
      state.pendingTrainBot = true;
      state.responseGetUrlLoginFaceBoook = undefined;
    })
    .addCase(getUrlLoginFaceBook.fulfilled, (state, { payload }) => {
      state.pendingTrainBot = false;
      state.responseGetUrlLoginFaceBoook = payload.data;
    })
    .addCase(getUrlLoginFaceBook.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingTrainBot = false;
      state.responseGetUrlLoginFaceBoook = undefined;
      handleApiError(payload);
    })
    .addCase(resetResponseGetUrlLoginZalo, (state, { payload }) => {
      state.responseGetUrlLoginZalo = payload;
    })
    .addCase(resetResponseGetUrlLoginFaceBook, (state, { payload }) => {
      state.responseGetUrlLoginFaceBoook = payload;
    })
    .addCase(resetResponseCreateNewChatBot, (state, { payload }) => {
      state.responseCreateNewChatBot = payload;
    })

    .addCase(resetResponseCreateNewTypeBotV2, (state, { payload }) => {
      state.responseCreateNewTypeBotV2 = payload;
    })

    .addCase(resetDataAllSiteMap, (state, { payload }) => {
      state.responseAllSiteMap = payload;
    })

    .addCase(resetResponseAddNewChatBotItem, (state, { payload }) => {
      state.responseAddNewChatBotItem = payload;
    })

    .addCase(changeModelChatGPT, (state, { payload }) => {
      state.responseModelChatGPT = payload.value;
      // window.localStorage.setItem(PACKAGE_TYPE, payload);
    })

    .addCase(bookTicketChat.pending, (state) => {
      state.pendingBookTicketChat = true;
      state.responseBookTicketChat = undefined;
    })
    .addCase(bookTicketChat.fulfilled, (state, { payload }) => {
      state.pendingBookTicketChat = false;
      state.responseBookTicketChat = payload;
    })
    .addCase(bookTicketChat.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingBookTicketChat = false;
      state.responseBookTicketChat = undefined;
      handleApiError(payload);
    })

    .addCase(resetBookTicket, (state, { payload }) => {
      state.responseBookTicketChat = payload;
    })

    .addCase(getPublishBanks.pending, (state) => {
      state.pending = true;
      state.responseGetPublishBanks = undefined;
    })
    .addCase(getPublishBanks.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseGetPublishBanks = payload;
    })
    .addCase(getPublishBanks.rejected, (state) => {
      state.error = true;
      state.pending = false;
      state.responseGetPublishBanks = undefined;
      // handleApiError(payload);
    })

    .addCase(addAssistantItem.pending, (state) => {
      state.pending = true;
      state.responseAddAssistantItem = 'false';
    })
    .addCase(addAssistantItem.fulfilled, (state) => {
      state.responseAddAssistantItem = 'success';
      state.pending = false;
    })
    .addCase(addAssistantItem.rejected, (state) => {
      state.error = true;
      state.pending = false;
      state.responseAddAssistantItem = 'false';
    })

    .addCase(resetResponseDetailChatBot, (state, { payload }) => {
      state.responseGetDetailChatBot = payload;
    })

    .addCase(resetResponseAddNewChatBot, (state, { payload }) => {
      state.responseAddNewChatBot = payload;
    })

    .addCase(getLastChatPdf.pending, (state) => {
      state.pending = true;
      state.responseGetLastChatPdf = undefined;
    })
    .addCase(getLastChatPdf.fulfilled, (state, { payload }) => {
      state.pending = false;
      if (payload) {
        state.responseGetLastChatPdf = payload;
      }
    })
    .addCase(getLastChatPdf.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      state.responseGetLastChatPdf = undefined;
      handleApiError(payload);
    })

    .addCase(resetLastChatBot, (state, { payload }) => {
      state.responseGetLastChatPdf = payload;
    })

    .addCase(resetLastChatBotConservation, (state, { payload }) => {
      if (state.responseGetLastChatPdf) {
        state.responseGetLastChatPdf.conversation = payload;
      }
    })

    .addCase(resetResponseAllConservation, (state, { payload }) => {
      state.responseGetAllConversationsBot = payload;
      state.responseDetailBot = payload;
    })

    .addCase(resetResponseTrainBot, (state, { payload }) => {
      state.responseTrainChatBot = payload;
    })

    .addCase(resetCreateResponseNewChat, (state, { payload }) => {
      state.responseNewChat = payload;
    })

    .addCase(getVoiceByIdItemChat.pending, (state, { meta: { arg } }) => {
      state.error = false;
      state.pendingGetVoiceByItemChat = true;
      state.responseVoiceByItemChat = undefined;
      state.idItemChatHasAudio = arg.id;
    })
    .addCase(getVoiceByIdItemChat.fulfilled, (state, { payload }) => {
      state.pendingGetVoiceByItemChat = false;
      state.error = false;
      state.responseVoiceByItemChat = payload.data.data;
    })
    .addCase(getVoiceByIdItemChat.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetVoiceByItemChat = false;
      state.responseVoiceByItemChat = undefined;
      state.idItemChatHasAudio = undefined;
      handleApiError(payload);
    })

    .addCase(uploadImage.pending, (state) => {
      state.pendingUploadImage = true;
    })
    .addCase(uploadImage.fulfilled, (state, { payload }) => {
      state.pendingUploadImage = false;
      if (payload && payload.data) {
        state.responseUploadImage = payload.data;
        state.mediaUrl = payload.data.originUrl;
      }
    })
    .addCase(uploadImage.rejected, (state, { payload }) => {
      // state.error = true;
      state.pendingUploadImage = false;
      // state.pendingTrainBot = false;
      // state.responseTrainChatBot = undefined;
      handleApiError(payload);
    })

    .addCase(updateMediaUrl, (state, { payload }) => {
      state.mediaUrl = payload.url;
    })

    .addCase(uploadFileByChat.pending, (state) => {
      state.pendingUploadImage = true;
    })
    .addCase(uploadFileByChat.fulfilled, (state, { payload }) => {
      state.pendingUploadImage = false;
      if (payload && payload.data) {
        state.responseUploadImageGemini = payload.data;
        state.mediaUrl = payload.data.originUrl;
      }
    })
    .addCase(uploadFileByChat.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUploadImage = false;
      state.responseUploadImageGemini = undefined;
      state.mediaUrl = undefined;
      handleApiError(payload);
    })

    .addCase(uploadFilesAssistant.pending, (state) => {
      state.pendingUploadFileAssistant = true;
    })
    .addCase(uploadFilesAssistant.fulfilled, (state, { payload }) => {
      state.pendingUploadFileAssistant = false;
      if (payload && payload.data) {
        state.resMediaAssistant = payload.data;
      }
    })
    .addCase(uploadFilesAssistant.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUploadFileAssistant = false;
      handleApiError(payload);
    })

    .addCase(deleteFileUpload, (state, { payload }) => {
      state.mediaUrl = payload;
      state.responseUploadImageGemini = payload;
      state.responseUploadImage = payload;
    })

    .addCase(deleteFileUploadAssistant, (state, { payload }) => {
      if (state.resMediaAssistant && payload) {
        state.resMediaAssistant = state.resMediaAssistant.filter((item) => item.id !== payload.id);
      } else {
        state.resMediaAssistant = undefined;
      }
    })

    .addCase(resetGetChatCoverAssistant, (state) => {
      state.responseGetAllChatAssistant = undefined;
    })

    .addCase(chatWithChatGPTSummary.pending, (state) => {
      state.pendingChatWithChatGPTSummary = true;
      state.resChatWithChatGPTSummary = undefined;
      state.errChatWithChatGPTSummary = false;
    })
    .addCase(chatWithChatGPTSummary.fulfilled, (state, { payload }) => {
      state.resChatWithChatGPTSummary = payload;
      state.pendingChatWithChatGPTSummary = false;
      state.errChatWithChatGPTSummary = false;
    })
    .addCase(chatWithChatGPTSummary.rejected, (state, { payload }) => {
      state.pendingChatWithChatGPTSummary = false;
      state.resChatWithChatGPTSummary = undefined;
      state.errChatWithChatGPTSummary = true;
      handleApiError(payload);
    });
});
