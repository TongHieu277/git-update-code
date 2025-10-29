import type { BotInitialState } from '@/types/api/bot';

import { createReducer } from '@reduxjs/toolkit';

import { handleApiError } from '@/utils';
import {
  createWorkflow,
  getDeleteFacebook,
  getDeleteZalo,
  getDetailStore,
  getDetailWorkflow,
  getOverview,
  getPageFacebookForBot,
  getPagesFacebook,
  getUserInforFacebook,
  getUserInforTikTok,
  getUserInforZalo,
  getWorkflowByChatbot,
  overviewChatBot,
  resetGetInfoFacebook,
  setPageFacebookForBot,
  updateStore,
} from './action';

export const botReducer = createReducer({} as BotInitialState, ({ addCase }) => {
  addCase(getUserInforFacebook.pending, (state) => {
    state.pendingGetBlog = true;
    state.responseGetUserInforFacebook = undefined;
  })
    .addCase(getUserInforFacebook.fulfilled, (state, { payload }) => {
      state.responseGetUserInforFacebook = payload.data;
      state.pendingGetBlog = false;
    })
    .addCase(getUserInforFacebook.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseGetUserInforFacebook = undefined;
    })

    .addCase(getPagesFacebook.pending, (state) => {
      state.pendingGetBlog = true;
      state.responseGetPagesFacebook = undefined;
    })
    .addCase(getPagesFacebook.fulfilled, (state, { payload }) => {
      state.responseGetPagesFacebook = payload.data;
      state.pendingGetBlog = false;
    })
    .addCase(getPagesFacebook.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseGetPagesFacebook = undefined;
    })

    .addCase(setPageFacebookForBot.pending, (state) => {
      state.pendingGetBlog = true;
      state.responseSetPageFacebookForBot = undefined;
    })
    .addCase(setPageFacebookForBot.fulfilled, (state, { payload }) => {
      state.responseSetPageFacebookForBot = payload.message;
      state.pendingGetBlog = false;
    })
    .addCase(setPageFacebookForBot.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseSetPageFacebookForBot = undefined;
    })

    .addCase(getPageFacebookForBot.pending, (state) => {
      state.pendingGetBlog = true;
      state.responseGetPageFacebookForBot = undefined;
    })
    .addCase(getPageFacebookForBot.fulfilled, (state, { payload }) => {
      state.responseGetPageFacebookForBot = payload.data;
      state.pendingGetBlog = false;
    })
    .addCase(getPageFacebookForBot.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseGetPageFacebookForBot = undefined;
    })

    .addCase(getUserInforZalo.pending, (state) => {
      state.pendingGetBlog = true;
      state.responseGetUserInforZalo = undefined;
    })
    .addCase(getUserInforZalo.fulfilled, (state, { payload }) => {
      state.responseGetUserInforZalo = payload.data;
      state.pendingGetBlog = false;
    })
    .addCase(getUserInforZalo.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseGetUserInforZalo = undefined;
    })

    .addCase(getDeleteZalo.pending, (state) => {
      state.pendingGetBlog = true;
      state.responseGetDeleteZalo = undefined;
    })
    .addCase(getDeleteZalo.fulfilled, (state, { payload }) => {
      state.responseGetDeleteZalo = payload.message;
      state.pendingGetBlog = false;
    })
    .addCase(getDeleteZalo.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseGetDeleteZalo = undefined;
    })

    .addCase(getDeleteFacebook.pending, (state) => {
      state.pendingGetBlog = true;
      state.responseGetDeleteFacebook = undefined;
    })
    .addCase(getDeleteFacebook.fulfilled, (state, { payload }) => {
      state.responseGetDeleteFacebook = payload.message;
      state.pendingGetBlog = false;
    })
    .addCase(getDeleteFacebook.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseGetDeleteFacebook = undefined;
    })

    .addCase(getUserInforTikTok.pending, (state) => {
      state.pendingGetBlog = true;
      state.responseGetUserInforFacebook = undefined;
    })
    .addCase(getUserInforTikTok.fulfilled, (state, { payload }) => {
      state.responseGetUserInforFacebook = payload.data;
      state.pendingGetBlog = false;
    })
    .addCase(getUserInforTikTok.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseGetUserInforFacebook = undefined;
    })

    .addCase(getDetailStore.pending, (state) => {
      state.pendingGetBlog = true;
      state.responseDetailStore = undefined;
    })
    .addCase(getDetailStore.fulfilled, (state, { payload }) => {
      state.responseDetailStore = payload;
      state.pendingGetBlog = false;
    })
    .addCase(getDetailStore.rejected, (state) => {
      state.pendingGetBlog = false;
      state.error = true;
      state.responseDetailStore = undefined;
    })

    .addCase(overviewChatBot.pending, (state) => {
      state.pending = true;
    })
    .addCase(overviewChatBot.fulfilled, (state, { payload }) => {
      state.responseOverviewChatbot = payload;
      state.pending = false;
    })
    .addCase(overviewChatBot.rejected, (state, { payload }) => {
      state.pending = false;
      state.error = true;
      state.responseOverviewChatbot = undefined;
      handleApiError(payload);
    })

    .addCase(getOverview.pending, (state) => {
      state.pending = true;
    })
    .addCase(getOverview.fulfilled, (state, { payload }) => {
      state.responseOverview = payload.data;
      state.pending = false;
    })
    .addCase(getOverview.rejected, (state, { payload }) => {
      state.pending = false;
      state.error = true;
      state.responseOverview = undefined;
      handleApiError(payload);
    })

    .addCase(updateStore.pending, (state) => {
      state.pendingAddUpdate = true;
    })
    .addCase(updateStore.fulfilled, (state, { payload }) => {
      state.responseUpdateStore = payload;
      state.pendingAddUpdate = false;
    })
    .addCase(updateStore.rejected, (state) => {
      state.responseUpdateStore = undefined;
      state.pendingAddUpdate = false;
      state.error = true;
    })

    .addCase(createWorkflow.pending, (state) => {
      state.pendingCreateWorkflow = true;
    })
    .addCase(createWorkflow.fulfilled, (state, { payload }) => {
      state.resCreateWorkflow = payload.data;
      state.pendingCreateWorkflow = false;
    })
    .addCase(createWorkflow.rejected, (state) => {
      state.resCreateWorkflow = undefined;
      state.pendingCreateWorkflow = false;
      state.error = true;
    })

    .addCase(getWorkflowByChatbot.pending, (state) => {
      state.pendingCreateWorkflow = true;
    })
    .addCase(getWorkflowByChatbot.fulfilled, (state, { payload }) => {
      state.resGetWorkflow = payload;
      state.pendingCreateWorkflow = false;
    })
    .addCase(getWorkflowByChatbot.rejected, (state) => {
      state.resCreateWorkflow = undefined;
      state.pendingCreateWorkflow = false;
      state.error = true;
    })

    .addCase(getDetailWorkflow.pending, (state) => {
      state.pendingDetailWorkflow = true;
    })
    .addCase(getDetailWorkflow.fulfilled, (state, { payload }) => {
      state.resGetDetailWorkflow = payload.data;
      state.pendingDetailWorkflow = false;
    })
    .addCase(getDetailWorkflow.rejected, (state) => {
      state.resGetDetailWorkflow = undefined;
      state.pendingDetailWorkflow = false;
      state.error = true;
    })

    .addCase(resetGetInfoFacebook, (state, { payload }) => {
      state.responseGetUserInforFacebook = payload;
    });
});
