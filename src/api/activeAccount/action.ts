import type { ActiveAccountRequest, ActiveAccountResponse } from '@/types/api/activeAccount';

import axiosInstance from '@/config/api';
import { createMyOwnAsyncThunk } from '..';

export const sendLicense = createMyOwnAsyncThunk<ActiveAccountResponse, { payload: ActiveAccountRequest }>(
  'chat/create_new_conversation',
  async ({ payload }) => {
    const { data } = await axiosInstance.post('v1/license/active-account', payload);

    return data;
  },
);

export const activeCode = createMyOwnAsyncThunk<ActiveAccountResponse, { payload: ActiveAccountRequest }>(
  'chat/active_code',
  async ({ payload }) => {
    const { data } = await axiosInstance.post('v3/license/active-code', payload);

    return data;
  },
);
