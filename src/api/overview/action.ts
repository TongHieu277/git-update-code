import type { BaseRes } from '@/types/api';

import axiosInstance from '@/config/api';
import { OverviewOrderRes, OverviewReq, OverviewUserRes, RevenueProfitRes } from '@/types/api/overview';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const getRevenueProfit = createMyOwnAsyncThunk<BaseRes<RevenueProfitRes>, OverviewReq>(
  'overview/overview_revenue_profit',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/order/revenue-and-profit${generateRequestParams(req)}`);

    return data;
  },
);

export const getOverviewUser = createMyOwnAsyncThunk<BaseRes<OverviewUserRes[]>, OverviewReq>(
  'overview/overview_user',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/users/overview-user${generateRequestParams(req)}`);

    return data;
  },
);

export const getOverviewOrder = createMyOwnAsyncThunk<BaseRes<OverviewOrderRes[]>, OverviewReq>(
  'overview/overview_order',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/order/overview${generateRequestParams(req)}`);

    return data;
  },
);
