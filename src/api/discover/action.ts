import axiosInstance from '@/config/api';
import { BaseRes } from '@/types/api';
import {
  GetBlogReq,
  GetBlogRes,
  GetDetailBlogReq,
  GetDetailBlogRes,
  GetHistoryAllRes,
  GetHomeDataRes,
  Image,
  Video,
} from '@/types/api/discover';
import { generateRequestParams } from '@/utils';
import { createAction } from '@reduxjs/toolkit';
import { createMyOwnAsyncThunk } from '..';

export const getHomeData = createMyOwnAsyncThunk<BaseRes<GetHomeDataRes>, { packageId?: number }>(
  'discover/get-home-data',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/home/overview${generateRequestParams(req)}`);
    return data;
  },
);

export const getBlogs = createMyOwnAsyncThunk<BaseRes<GetBlogRes[]>, GetBlogReq>('discover/get-blogs', async (req) => {
  const { data } = await axiosInstance.get(`v1/blog/get-all${generateRequestParams(req)}`);
  return data;
});

export const getDetailBlog = createMyOwnAsyncThunk<BaseRes<GetDetailBlogRes>, GetDetailBlogReq>(
  'discover/get-detail-blog',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/blog/detail/${req.slug}`);
    return data;
  },
);

export const getRelationBlog = createMyOwnAsyncThunk<BaseRes<GetBlogRes[]>, GetDetailBlogReq>(
  'discover/get-relation-blogs',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/blog/get-relation/${req.slug}`);
    return data;
  },
);

export const getHistoryAll = createMyOwnAsyncThunk<BaseRes<GetHistoryAllRes>, undefined>(
  'discover/get-history-all',
  async () => {
    const { data } = await axiosInstance.get(`v1/history/get-all`);
    return data;
  },
);

export const recreateVideo = createAction<Video | undefined>('discover/recreate_video');
export const recreateImage = createAction<Image | undefined>('discover/recreate_image');
