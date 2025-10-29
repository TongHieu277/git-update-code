import { createReducer } from '@reduxjs/toolkit';

import { OverviewInitState } from '@/types/api/overview';
import { handleApiError } from '@/utils';
import { getOverviewOrder, getOverviewUser, getRevenueProfit } from './action';

export const overviewReducer = createReducer({} as OverviewInitState, ({ addCase }) => {
  addCase(getRevenueProfit.pending, (state) => {
    state.pending = true;
  })
    .addCase(getRevenueProfit.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.resRevenueProfit = payload.data;
    })
    .addCase(getRevenueProfit.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      handleApiError(payload);
    })

    .addCase(getOverviewUser.pending, (state) => {
      state.pending = true;
    })
    .addCase(getOverviewUser.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.resOverviewUser = payload;
    })
    .addCase(getOverviewUser.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      handleApiError(payload);
    })

    .addCase(getOverviewOrder.pending, (state) => {
      state.pending = true;
    })
    .addCase(getOverviewOrder.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.resOverviewOrder = payload;
    })
    .addCase(getOverviewOrder.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      handleApiError(payload);
    });
});
