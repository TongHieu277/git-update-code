import type { SmartWorkflowInitialState } from '@/types/api/smart-workflow';

import { createReducer } from '@reduxjs/toolkit';

import { TypeApi } from '@/config/enum';
import {
  createNodeOfWorkflow,
  createWorkflow,
  deleteNodeOfWorkflow,
  deleteWorkflow,
  getDetailWorkflow,
  getListNodeOfWorkflow,
  getListWorkflow,
  handleChangeSelectedNodeWorkflow,
  updateNodeOfWorkflow,
} from './action';

export const smartWorkflowReducer = createReducer(<SmartWorkflowInitialState>{}, ({ addCase }) => {
  addCase(handleChangeSelectedNodeWorkflow, (state, { payload }) => {
    state.selectedNodeSmartWorkflow = payload;
  })
    .addCase(getListWorkflow.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetListWorkflow = true;
        state.resListWorkflow = undefined;
      }
    })
    .addCase(getListWorkflow.fulfilled, (state, { payload }) => {
      if (payload.data && payload.data.items && payload.data.items.length > 0) {
        if (
          typeof state.resListWorkflow === 'undefined' ||
          (state.resListWorkflow.items && state.resListWorkflow.items.length <= 0) ||
          payload.typeApi === TypeApi.GET_NEW
        ) {
          state.resListWorkflow = payload.data;
        } else if (payload.typeApi === TypeApi.GET_MORE) {
          state.resListWorkflow = {
            ...state.resListWorkflow,
            data: [...state.resListWorkflow.items!, ...payload.data.items],
            total: payload.data.total,
          };
        }
      }

      state.pendingGetListWorkflow = false;
    })
    .addCase(getListWorkflow.rejected, (state) => {
      state.pendingGetListWorkflow = false;
    })

    .addCase(getDetailWorkflow.pending, (state) => {
      state.pendingGetDetailWorkflow = true;
      state.resDetailWorkflow = undefined;
    })
    .addCase(getDetailWorkflow.fulfilled, (state, { payload }) => {
      state.resDetailWorkflow = payload;
      state.pendingGetDetailWorkflow = false;
    })
    .addCase(getDetailWorkflow.rejected, (state) => {
      state.pendingGetDetailWorkflow = false;
      state.resDetailWorkflow = undefined;
    })

    .addCase(createWorkflow.pending, (state) => {
      state.resCreateWorkflow = undefined;
      state.pendingCreateWorkflow = true;
    })
    .addCase(createWorkflow.fulfilled, (state, { payload }) => {
      if (payload.data) {
        if (
          typeof state.resListWorkflow === 'undefined' ||
          (state.resListWorkflow.data && state.resListWorkflow.data.length <= 0)
        ) {
          state.resListWorkflow = {
            message: 'success',
            items: [payload.data],
            total: 1,
          };
        } else {
          state.resListWorkflow = {
            ...state.resListWorkflow,
            items: [...state.resListWorkflow.items!, payload.data],
            total: Number(state.resListWorkflow.total) + 1,
          };
        }
      }

      state.resCreateWorkflow = payload;
      state.pendingCreateWorkflow = false;
    })
    .addCase(createWorkflow.rejected, (state) => {
      state.pendingCreateWorkflow = false;
      state.resCreateWorkflow = undefined;
    })

    .addCase(deleteWorkflow.pending, (state) => {
      state.resDeleteWorkflow = undefined;
      state.pendingDeleteWorkflow = true;
    })
    .addCase(deleteWorkflow.fulfilled, (state, { payload }) => {
      if (
        payload.data &&
        state.resListWorkflow &&
        state.resListWorkflow.items &&
        state.resListWorkflow.items.length >= 0
      ) {
        const findIndexWorkflow = state.resListWorkflow.items.findIndex(({ id }) => id === payload.data!.id);

        if (findIndexWorkflow >= 0) {
          state.resListWorkflow.items.splice(findIndexWorkflow, 1);
        }
      }

      state.resDeleteWorkflow = payload;
      state.pendingDeleteWorkflow = false;
    })
    .addCase(deleteWorkflow.rejected, (state) => {
      state.pendingDeleteWorkflow = false;
      state.resDeleteWorkflow = undefined;
    })

    .addCase(getListNodeOfWorkflow.pending, (state) => {
      state.resListNodeOfWorkflow = undefined;
      state.pendingGetListNodeOfWorkflow = true;
    })
    .addCase(getListNodeOfWorkflow.fulfilled, (state, { payload }) => {
      state.resListNodeOfWorkflow = payload;
      state.pendingGetListNodeOfWorkflow = false;
    })
    .addCase(getListNodeOfWorkflow.rejected, (state) => {
      state.pendingGetListNodeOfWorkflow = false;
      state.resListNodeOfWorkflow = undefined;
    })

    .addCase(createNodeOfWorkflow.pending, (state) => {
      state.resCreateNodeOfWorkflow = undefined;
      state.pendingCreateNodeOfWorkflow = true;
    })
    .addCase(createNodeOfWorkflow.fulfilled, (state, { payload }) => {
      state.resCreateNodeOfWorkflow = payload;
      state.pendingCreateNodeOfWorkflow = false;
    })
    .addCase(createNodeOfWorkflow.rejected, (state) => {
      state.pendingCreateNodeOfWorkflow = false;
      state.resCreateNodeOfWorkflow = undefined;
    })

    .addCase(updateNodeOfWorkflow.pending, (state) => {
      state.resUpdateNodeOfWorkflow = undefined;
      state.pendingUpdateNodeOfWorkflow = true;
    })
    .addCase(updateNodeOfWorkflow.fulfilled, (state, { payload }) => {
      state.resUpdateNodeOfWorkflow = payload;
      state.pendingUpdateNodeOfWorkflow = false;
    })
    .addCase(updateNodeOfWorkflow.rejected, (state) => {
      state.pendingUpdateNodeOfWorkflow = false;
      state.resUpdateNodeOfWorkflow = undefined;
    })

    .addCase(deleteNodeOfWorkflow.pending, (state) => {
      state.resDeleteNodeOfWorkflow = undefined;
      state.pendingDeleteNodeOfWorkflow = true;
    })
    .addCase(deleteNodeOfWorkflow.fulfilled, (state, { payload }) => {
      state.resDeleteNodeOfWorkflow = payload;
      state.pendingDeleteNodeOfWorkflow = false;
    })
    .addCase(deleteNodeOfWorkflow.rejected, (state) => {
      state.pendingDeleteNodeOfWorkflow = false;
      state.resDeleteNodeOfWorkflow = undefined;
    });
});
