import type { BaseRes } from '@/types/api';
import type { BuyOrderRequest, BuyOrderSuccess, MyPackageResponse, MyTeamResponse, Package } from '@/types/api/payment';

import { createAction } from '@reduxjs/toolkit';

import axiosInstance from '@/config/api';
import { createMyOwnAsyncThunk } from '..';
import { generateRequestParams } from '@/utils';

export const getAllPackage = createMyOwnAsyncThunk<Package[], {type?: string}>('payment/get_package', 
  async (req) => {
  const { data } = await axiosInstance.get(`v3/public/package-price/list${generateRequestParams(req)}`);

  return data.data;
});

export const createOrder = createMyOwnAsyncThunk<BuyOrderSuccess, BuyOrderRequest>(
  'payment/order_buy',
  async (payload) => {
    const { data } = await axiosInstance.post('v3/order/create', payload);

    return data.data;
  },
);

export const getMyTeam = createMyOwnAsyncThunk<BaseRes<MyTeamResponse[]>, undefined>(
  'payment/get_my_team',
  async () => {
    const { data } = await axiosInstance.get('v1/users/get-my-team');

    return data;
  },
);

export const inviteMyTeam = createMyOwnAsyncThunk<BaseRes<MyTeamResponse>, { email: string }>(
  'payment/invite_my_team',
  async (payload) => {
    const { data } = await axiosInstance.post('v1/order/invite-my-team', payload);

    return data;
  },
);

export const removeMemberFromTeam = createMyOwnAsyncThunk<BaseRes<MyTeamResponse>, { email: string }>(
  'payment/remove_member',
  async (payload) => {
    const { data } = await axiosInstance.post('v1/users/remove-member', payload);

    return data;
  },
);

export const getMyPackage = createMyOwnAsyncThunk<BaseRes<MyPackageResponse>, undefined>(
  'payment/get_my_package',
  async (payload) => {
    const { data } = await axiosInstance.get('v1/order/my-package', payload);

    return data;
  },
);

export const resetCreateOrder = createAction<undefined>('payment/reset_order_success');
export const connectedAccount = createAction<undefined | string>('payment/connected-account');
