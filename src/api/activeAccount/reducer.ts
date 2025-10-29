import type { ActiveAccountInitialState } from '@/types/api/activeAccount';

import { createReducer } from '@reduxjs/toolkit';
import { notification } from 'antd';

import { sendLicense } from './action';

export const activeAccountReducer = createReducer({} as ActiveAccountInitialState, ({ addCase }) => {
  addCase(sendLicense.pending, (state) => {
    state.pending = true;
    state.responseActiveAccount = undefined;
  })
    .addCase(sendLicense.fulfilled, (state, { payload }) => {
      state.pending = false;
      if (payload) {
        state.responseActiveAccount = payload;
        notification.success({
          message: 'Thông báo',
          description: 'Nâng cấp gói thành công',
          duration: 9,
          placement: 'topRight',
        });
      }
    })
    .addCase(sendLicense.rejected, (state) => {
      state.error = true;
      state.pending = false;
      state.responseActiveAccount = undefined;
    });
});
