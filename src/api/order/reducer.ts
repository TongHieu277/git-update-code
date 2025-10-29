/* eslint-disable @typescript-eslint/no-explicit-any */

import type { AgencyOrderInitialState } from '@/types/api/agency-order';

import { createReducer } from '@reduxjs/toolkit';

import { exportToExcel, handleApiError } from '@/utils';
import { message } from 'antd';
import {
  exportOrder,
  exportUser,
  getAllOrder,
  getAllUser,
  getLicenseKey,
  getListOrder,
  resetResponseGetLicense,
  updateNote,
} from './action';

export const orderReducer = createReducer({} as AgencyOrderInitialState, ({ addCase }) => {
  addCase(getAllOrder.pending, (state) => {
    state.pending = true;
    state.responseAllOrder = undefined;
  })
    .addCase(getAllOrder.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseAllOrder = payload;
    })
    .addCase(getAllOrder.rejected, (state, { payload }) => {
      state.pending = false;
      state.error = true;

      handleApiError(payload);
    })

    .addCase(getAllUser.pending, (state) => {
      state.pending = true;
      state.responseAllUser = undefined;
    })
    .addCase(getAllUser.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseAllUser = payload;
    })
    .addCase(getAllUser.rejected, (state, { payload }) => {
      state.pending = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(getLicenseKey.pending, (state) => {
      state.pendingGetLicense = true;
    })
    .addCase(getLicenseKey.fulfilled, (state, { payload }) => {
      state.pendingGetLicense = false;
      state.responseLicenseKey = payload;
    })
    .addCase(getLicenseKey.rejected, (state, { payload }) => {
      state.pendingGetLicense = false;
      state.error = true;
      handleApiError(payload);
    })
    .addCase(updateNote.pending, (state) => {
      state.pendingUpdateNote = true;
    })
    .addCase(updateNote.fulfilled, (state, { payload }) => {
      state.pendingUpdateNote = false;
      state.responseUpdateNote = payload;
    })
    .addCase(updateNote.rejected, (state, { payload }) => {
      state.pendingUpdateNote = false;
      state.error = true;
      handleApiError(payload);
    })

    .addCase(exportOrder.pending, (state) => {
      state.pendingUpdateNote = true;
    })
    .addCase(exportOrder.fulfilled, (state, { payload }) => {
      state.pendingUpdateNote = false;
      exportToExcel(payload as any);
      message.success('Xuất file excel thành công!');
    })
    .addCase(exportOrder.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpdateNote = false;
      handleApiError(payload);
    })

    .addCase(exportUser.pending, (state) => {
      state.pendingUpdateNote = true;
    })
    .addCase(exportUser.fulfilled, (state, { payload }) => {
      state.pendingUpdateNote = false;
      exportToExcel(payload as any);
      message.success('Xuất file excel thành công!');
    })
    .addCase(exportUser.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingUpdateNote = false;
      handleApiError(payload);
    })

    .addCase(resetResponseGetLicense, (state, { payload }) => {
      state.responseLicenseKey = payload;
    })

    // Get List Order
    .addCase(getListOrder.pending, (state) => {
      state.pendingGetListOrder = true;
      state.responseGetListOrder = undefined;
      state.errorGetListOrder = false;
    })
    .addCase(getListOrder.fulfilled, (state, { payload }) => {
      state.responseGetListOrder = payload;
      state.pendingGetListOrder = false;
      state.errorGetListOrder = false;
    })
    .addCase(getListOrder.rejected, (state, { payload }) => {
      state.pendingGetListOrder = false;
      state.responseGetListOrder = undefined;
      state.errorGetListOrder = true;
      handleApiError(payload);
    });
});
