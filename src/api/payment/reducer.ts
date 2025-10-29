import type { PaymentInitState } from '@/types/api/payment';

import { createReducer } from '@reduxjs/toolkit';

import { handleApiError } from '@/utils';
import {
  connectedAccount,
  createOrder,
  getAllPackage,
  getMyPackage,
  getMyTeam,
  inviteMyTeam,
  removeMemberFromTeam,
  resetCreateOrder,
} from './action';

export const paymentReducer = createReducer({} as PaymentInitState, ({ addCase }) => {
  addCase(getAllPackage.pending, (state) => {
    state.pendingGetAllPackage = true;
    state.responseAllPackage = undefined;
  })
    .addCase(getAllPackage.fulfilled, (state, { payload }) => {
      state.pendingGetAllPackage = false;
      state.responseAllPackage = payload;
    })
    .addCase(getAllPackage.rejected, (state, { payload }) => {
      state.error = true;
      state.pendingGetAllPackage = false;
      state.responseAllPackage = undefined;
      handleApiError(payload);
    })

    .addCase(createOrder.pending, (state) => {
      state.pending = true;
      state.loadingBuy = true;
      state.responseBuySuccess = undefined;
    })
    .addCase(createOrder.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.loadingBuy = false;
      if (payload) {
        state.responseBuySuccess = payload;
      }
    })
    .addCase(createOrder.rejected, (state, { payload }) => {
      state.error = true;
      state.loadingBuy = false;
      state.pending = false;
      handleApiError(payload);
    })

    .addCase(resetCreateOrder, (state, { payload }) => {
      state.responseBuySuccess = payload;
    })

    .addCase(getMyTeam.pending, (state) => {
      state.pendingGetMyTeam = true;
      state.responseGetMyTeam = undefined;
    })
    .addCase(getMyTeam.fulfilled, (state, { payload }) => {
      state.pendingGetMyTeam = false;
      state.responseGetMyTeam = payload.data;
    })
    .addCase(getMyTeam.rejected, (state, { payload }) => {
      state.error = true;
      state.responseGetMyTeam = undefined;
      state.pendingGetMyTeam = false;
      handleApiError(payload);
    })
    .addCase(inviteMyTeam.pending, (state) => {
      state.pendingInviteMemberToMyTeam = true;
      state.responseInviteMemberToMyTeam = undefined;
    })
    .addCase(inviteMyTeam.fulfilled, (state, { payload }) => {
      if (payload && payload.data) {
        state.responseInviteMemberToMyTeam = payload.data;
        state.responseGetMyTeam?.push(payload.data);
      }

      state.pendingInviteMemberToMyTeam = false;
    })
    .addCase(inviteMyTeam.rejected, (state, { payload }) => {
      state.error = true;
      state.responseInviteMemberToMyTeam = undefined;
      state.pendingInviteMemberToMyTeam = false;
      handleApiError(payload);
    })

    .addCase(getMyPackage.pending, (state) => {
      state.responseMyPackage = undefined;
      state.pendingGetMyPackage = true;
    })
    .addCase(getMyPackage.fulfilled, (state, { payload }) => {
      state.responseMyPackage = payload.data;
      state.pendingGetMyPackage = false;
    })
    .addCase(getMyPackage.rejected, (state, { payload }) => {
      state.error = true;
      state.responseMyPackage = undefined;
      state.pendingGetMyPackage = false;
      handleApiError(payload);
    })

    .addCase(removeMemberFromTeam.pending, (state) => {
      state.pendingRemoveMemberFromTeam = true;
      state.responseRemoveMemberFromTeam = undefined;
    })
    .addCase(removeMemberFromTeam.fulfilled, (state, { payload }) => {
      if (payload && payload.data && state.responseGetMyTeam) {
        state.responseRemoveMemberFromTeam = payload.data;
        state.responseGetMyTeam = state.responseGetMyTeam.filter((item) => item.id !== payload.data?.id);
      }

      state.pendingRemoveMemberFromTeam = false;
    })
    .addCase(removeMemberFromTeam.rejected, (state, { payload }) => {
      state.error = true;
      state.responseRemoveMemberFromTeam = undefined;
      state.pendingRemoveMemberFromTeam = false;
      handleApiError(payload);
    })

    .addCase(connectedAccount, (state, { payload }) => {
      state.responseConnectedAccount = payload;
    });
});
