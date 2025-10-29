import type { ConfigInitialState } from '@/types/api/config';

import { createReducer } from '@reduxjs/toolkit';

import { KEY_CONFIG_FILTER } from '@/config/constants';
import { handleApiError } from '@/utils';
import { getConfig, toggleIsFilterConfig, toggleIsShowHideSidebar } from './action';

export const configReducer = createReducer({ isFilterConfig: true } as ConfigInitialState, ({ addCase }) => {
  addCase(getConfig.pending, (state) => {
    state.pending = true;
    state.responseConfig = undefined;
  })
    .addCase(getConfig.fulfilled, (state, { payload }) => {
      state.pending = false;
      state.responseConfig = payload;
    })
    .addCase(getConfig.rejected, (state, { payload }) => {
      state.error = true;
      state.pending = false;
      state.responseConfig = undefined;
      handleApiError(payload);
    })

    .addCase(toggleIsFilterConfig, (state) => {
      state.isFilterConfig = !state.isFilterConfig;
      window.localStorage.setItem(KEY_CONFIG_FILTER, String(state.isFilterConfig));
    })

    .addCase(toggleIsShowHideSidebar, (state) => {
      state.isShowHideSidebar = !state.isShowHideSidebar;
    });
});
