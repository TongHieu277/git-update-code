import type { ConfigResponse } from '@/types/api/config';

import { createMyOwnAsyncThunk } from '..';

import axiosInstance from '@/config/api';
import { createAction } from '@reduxjs/toolkit';

export const getConfig = createMyOwnAsyncThunk<ConfigResponse, undefined>('config/get_config_JSON', async () => {
  const { data } = await axiosInstance.get('v1/public/config.json');

  return data;
});

export const toggleIsFilterConfig = createAction<undefined>('config/toggle_config_filter');
export const toggleIsShowHideSidebar = createAction<undefined>('config/toggle_is_show_hide_sidebar');
