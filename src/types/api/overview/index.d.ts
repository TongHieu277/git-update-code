/* eslint-disable @typescript-eslint/no-explicit-any */

import { BaseRes } from '..';

export type OverviewReq = {
  startTime: string;
  endTime: string;
};

export type OverviewUserRes = {
  month: string;
  count: string;
};

export type OverviewOrderRes = {
  month: string;
  count: string;
  total: string;
};

export type RevenueProfitRes = {
  revenue: number;
  profit: number;
  bonus: number;
};

export type OverviewInitState = {
  pending?: boolean;

  error?: boolean;

  resOverviewUser?: BaseRes<OverviewUserRes[]>;
  resOverviewOrder?: BaseRes<OverviewOrderRes[]>;
  resRevenueProfit?: RevenueProfitRes;
};
