/* eslint-disable @typescript-eslint/no-explicit-any */
import { createReducer } from '@reduxjs/toolkit';

import { DiscoverInitState } from '@/types/api/discover';
import { handleApiError } from '@/utils';
import {
  getBlogs,
  getDetailBlog,
  getHistoryAll,
  getHomeData,
  getRelationBlog,
  recreateImage,
  recreateVideo,
} from './action';

export const discoverReducer = createReducer({} as DiscoverInitState, ({ addCase }) => {
  addCase(getHomeData.pending, (state) => {
    state.pendingGet = true;
  })
    .addCase(getHomeData.fulfilled, (state, { payload }) => {
      state.pendingGet = false;
      state.responseGetHomeData = payload.data;
    })
    .addCase(getHomeData.rejected, (state, { payload }) => {
      state.pendingGet = false;
      state.responseGetHomeData = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getBlogs.pending, (state) => {
      state.pendingGetBlog = true;
    })
    .addCase(getBlogs.fulfilled, (state, { payload }) => {
      state.pendingGetBlog = false;
      state.resGetBlog = payload;
      state.resGetBlog.items?.reverse();
    })
    .addCase(getBlogs.rejected, (state, { payload }) => {
      state.pendingGetBlog = false;
      state.resGetBlog = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getDetailBlog.pending, (state) => {
      state.pendingGetDetailBlog = true;
      state.resGetDetailBlog = undefined;
    })
    .addCase(getDetailBlog.fulfilled, (state, { payload }) => {
      state.pendingGetDetailBlog = false;
      state.resGetDetailBlog = payload.data;
    })
    .addCase(getDetailBlog.rejected, (state, { payload }) => {
      state.pendingGetDetailBlog = false;
      state.resGetDetailBlog = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getRelationBlog.pending, (state) => {
      state.pendingGetRelationBlog = true;
    })
    .addCase(getRelationBlog.fulfilled, (state, { payload }) => {
      state.pendingGetRelationBlog = false;
      state.resGetRelationBlog = payload;
    })
    .addCase(getRelationBlog.rejected, (state, { payload }) => {
      state.pendingGetRelationBlog = false;
      state.resGetRelationBlog = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getHistoryAll.pending, (state) => {
      state.pendingGetHistory = true;
      state.resGetHistory = undefined;
    })
    .addCase(getHistoryAll.fulfilled, (state, { payload }) => {
      state.pendingGetHistory = false;
      state.resGetHistory = payload.data;
    })
    .addCase(getHistoryAll.rejected, (state, { payload }) => {
      state.pendingGetHistory = false;
      state.resGetHistory = undefined;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(recreateVideo, (state, { payload }) => {
      state.resRecreateVideo = payload;
    })

    .addCase(recreateImage, (state, { payload }) => {
      state.resRecreateImage = payload;
    });
});
