/* eslint-disable @typescript-eslint/no-explicit-any */

import type { BaseRes } from '@/types/api';
import type {
  GetAllOrder,
  GetAllUser,
  GetLicenseKey,
  GetListOrderReq,
  GetListOrderRes,
  QueryAllUserParams,
  QueryOrderParams,
} from '@/types/api/agency-order';

import { createAction } from '@reduxjs/toolkit';

import axiosInstance from '@/config/api';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const getAllOrder = createMyOwnAsyncThunk<BaseRes<GetAllOrder[]>, QueryOrderParams>(
  'order/all_order',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/order/get-all${generateRequestParams(req)}`);

    return data;
  },
);

export const getListOrder = createMyOwnAsyncThunk<BaseRes<GetListOrderRes[]>, GetListOrderReq>(
  'order/list',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/order/list${generateRequestParams(req)}`);

    return data;
  },
);

export const getAllUser = createMyOwnAsyncThunk<BaseRes<GetAllUser[]>, QueryAllUserParams>(
  'order/all_user',
  async ({ email, ...req }) => {
    const { data } = await axiosInstance.get(
      `v1/users/get-all${generateRequestParams(req)}${email && email?.trim().length > 0 ? `&email=${email}` : ''}`,
    );

    return data;
  },
);

export const getLicenseKey = createMyOwnAsyncThunk<GetLicenseKey, { orderId?: number }>(
  'order/get_licenkey',
  async ({ orderId }) => {
    const { data } = await axiosInstance.get(`v1/license/get-by-order?orderId=${orderId}`);

    return data.data;
  },
);

export const resetResponseGetLicense = createAction<undefined>('order/get_license_key');

export const updateNote = createMyOwnAsyncThunk<GetLicenseKey, { note: string; userId: number }>(
  'order/update_note',
  async (req) => {
    const { data } = await axiosInstance.post('v1/users/update-note', req);

    return data.data;
  },
);

export const exportOrder = createMyOwnAsyncThunk<BaseRes<any>, QueryOrderParams>('order/export_order', async (req) => {
  const { data } = await axiosInstance.get(`v1/order/export-all${generateRequestParams(req)}`, {
    responseType: 'blob',
  });

  return data;
});

export const exportUser = createMyOwnAsyncThunk<BaseRes<any>, QueryOrderParams>('order/export_user', async (req) => {
  const { data } = await axiosInstance.get(`v1/users/export-all${generateRequestParams(req)}`, {
    responseType: 'blob',
  });

  return data;
});
