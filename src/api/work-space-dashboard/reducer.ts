import { WorkspaceDashboardInitialState } from '@/types/api/work-space-dashboard';
import { handleApiError } from '@/utils';
import { createReducer } from '@reduxjs/toolkit';
import {
  getWorkspaceGroupsPopular,
  getWorkspaceLineChart,
  getWorkspaceMemberList,
  getWorkspaceOrders,
  getWorkspacePieChart,
} from './action';

export const workspaceDashboardReducer = createReducer({} as WorkspaceDashboardInitialState, (builder) => {
  builder
    // Get Workspace Pie Chart
    .addCase(getWorkspacePieChart.pending, (state) => {
      state.pendingGetWorkspacePieChart = true;
      state.responseGetWorkspacePieChart = undefined;
      state.errorGetWorkspacePieChart = false;
    })
    .addCase(getWorkspacePieChart.fulfilled, (state, { payload }) => {
      state.responseGetWorkspacePieChart = payload;
      state.pendingGetWorkspacePieChart = false;
      state.errorGetWorkspacePieChart = false;
    })
    .addCase(getWorkspacePieChart.rejected, (state, { payload }) => {
      state.pendingGetWorkspacePieChart = false;
      state.responseGetWorkspacePieChart = undefined;
      state.errorGetWorkspacePieChart = true;
      handleApiError(payload);
    })

    // Get Workspace Line Chart
    .addCase(getWorkspaceLineChart.pending, (state) => {
      state.pendingGetWorkspaceLineChart = true;
      state.responseGetWorkspaceLineChart = undefined;
      state.errorGetWorkspaceLineChart = false;
    })
    .addCase(getWorkspaceLineChart.fulfilled, (state, { payload }) => {
      state.responseGetWorkspaceLineChart = payload;
      state.pendingGetWorkspaceLineChart = false;
      state.errorGetWorkspaceLineChart = false;
    })
    .addCase(getWorkspaceLineChart.rejected, (state, { payload }) => {
      state.pendingGetWorkspaceLineChart = false;
      state.responseGetWorkspaceLineChart = undefined;
      state.errorGetWorkspaceLineChart = true;
      handleApiError(payload);
    })

    // Get Workspace Orders
    .addCase(getWorkspaceOrders.pending, (state) => {
      state.pendingGetWorkspaceOrders = true;
      state.responseGetWorkspaceOrders = undefined;
      state.errorGetWorkspaceOrders = false;
    })
    .addCase(getWorkspaceOrders.fulfilled, (state, { payload }) => {
      state.responseGetWorkspaceOrders = payload;
      state.pendingGetWorkspaceOrders = false;
      state.errorGetWorkspaceOrders = false;
    })
    .addCase(getWorkspaceOrders.rejected, (state, { payload }) => {
      state.pendingGetWorkspaceOrders = false;
      state.responseGetWorkspaceOrders = undefined;
      state.errorGetWorkspaceOrders = true;
      handleApiError(payload);
    })

    // Get Workspace Groups Popular
    .addCase(getWorkspaceGroupsPopular.pending, (state) => {
      state.pendingGetWorkspaceGroupsPopular = true;
      state.responseGetWorkspaceGroupsPopular = undefined;
      state.errorGetWorkspaceGroupsPopular = false;
    })
    .addCase(getWorkspaceGroupsPopular.fulfilled, (state, { payload }) => {
      state.responseGetWorkspaceGroupsPopular = payload;
      state.pendingGetWorkspaceGroupsPopular = false;
      state.errorGetWorkspaceGroupsPopular = false;
    })
    .addCase(getWorkspaceGroupsPopular.rejected, (state, { payload }) => {
      state.pendingGetWorkspaceGroupsPopular = false;
      state.responseGetWorkspaceGroupsPopular = undefined;
      state.errorGetWorkspaceGroupsPopular = true;
      handleApiError(payload);
    })

    // Get Workspace Member
    .addCase(getWorkspaceMemberList.pending, (state) => {
      state.pendingGetWorkspaceMemberList = true;
      state.responseGetWorkspaceMemberList = undefined;
      state.errorGetWorkspaceMemberList = false;
    })
    .addCase(getWorkspaceMemberList.fulfilled, (state, { payload }) => {
      state.responseGetWorkspaceMemberList = payload;
      state.pendingGetWorkspaceMemberList = false;
      state.errorGetWorkspaceMemberList = false;
    })
    .addCase(getWorkspaceMemberList.rejected, (state, { payload }) => {
      state.pendingGetWorkspaceMemberList = false;
      state.responseGetWorkspaceMemberList = undefined;
      state.errorGetWorkspaceMemberList = true;
      handleApiError(payload);
    });
});
