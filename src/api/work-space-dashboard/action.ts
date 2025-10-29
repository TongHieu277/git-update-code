import axiosInstance from '@/config/api';
import { BaseRes } from '@/types/api';
import {
  GetWorkspaceGroupsPopularReq,
  GetWorkspaceGroupsPopularRes,
  GetWorkspaceLineChartReq,
  GetWorkspaceLineChartRes,
  GetWorkspaceMemberListReq,
  GetWorkspaceMemberListRes,
  GetWorkspaceOrdersReq,
  GetWorkspaceOrdersRes,
  GetWorkspacePieChartReq,
  GetWorkspacePieChartRes,
} from '@/types/api/work-space-dashboard';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const getWorkspacePieChart = createMyOwnAsyncThunk<BaseRes<GetWorkspacePieChartRes>, GetWorkspacePieChartReq>(
  'workspace-dashboard/pie-chart-used-token',
  async (req) => {
    const { data } = await axiosInstance.get(
      `v3/workspace-dashboard/pie-chart-used-token${generateRequestParams(req)}`,
    );
    return data;
  },
);

export const getWorkspaceLineChart = createMyOwnAsyncThunk<
  BaseRes<GetWorkspaceLineChartRes[]>,
  GetWorkspaceLineChartReq
>('workspace-dashboard/line-chart-used-token', async (req) => {
  const { data } = await axiosInstance.get(`v3/workspace-dashboard/line-chart-used-token${generateRequestParams(req)}`);
  return data;
});

export const getWorkspaceOrders = createMyOwnAsyncThunk<BaseRes<GetWorkspaceOrdersRes[]>, GetWorkspaceOrdersReq>(
  'workspace-dashboard/orders',
  async (req) => {
    const { data } = await axiosInstance.get(`v3/workspace-dashboard/orders${generateRequestParams(req)}`);
    return data;
  },
);

export const getWorkspaceGroupsPopular = createMyOwnAsyncThunk<
  BaseRes<GetWorkspaceGroupsPopularRes[]>,
  GetWorkspaceGroupsPopularReq
>('workspace-dashboard/groups-popular', async (req) => {
  const { data } = await axiosInstance.get(`v3/workspace-dashboard/groups-popular${generateRequestParams(req)}`);
  return data;
});

export const getWorkspaceMemberList = createMyOwnAsyncThunk<
  BaseRes<GetWorkspaceMemberListRes[]>,
  GetWorkspaceMemberListReq
>('workspace-dashboard/member-list', async (req) => {
  const { data } = await axiosInstance.get(`v3/workspace-dashboard/member-list${generateRequestParams(req)}`);
  return data;
});
