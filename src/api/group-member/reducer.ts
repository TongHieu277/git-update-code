import { MemberInitialState } from '@/types/api/group-member';
import { handleApiError } from '@/utils';
import { createReducer } from '@reduxjs/toolkit';
import { notification } from 'antd';
import { createGroupMember, deleteGroupMember, getGroupPromptList } from './action';

export const memberReducer = createReducer({} as MemberInitialState, ({ addCase }) => {
  addCase(createGroupMember.pending, (state) => {
    state.pendingcreateGroupMember = true;
    state.responsecreateGroupMember = undefined;
    state.errorcreateGroupMember = false;
  })
    .addCase(createGroupMember.fulfilled, (state, { payload }) => {
      if (payload.data) {
        state.responsecreateGroupMember = payload;
        notification.success({
          message: 'Thông báo',
          description: 'Tạo nhân sự thành công',
          duration: 9,
          placement: 'topRight',
        });
      }
      state.pendingcreateGroupMember = false;
      state.errorcreateGroupMember = false;
    })
    .addCase(createGroupMember.rejected, (state, { payload }) => {
      state.pendingcreateGroupMember = false;
      state.responsecreateGroupMember = undefined;
      state.errorcreateGroupMember = true;
      handleApiError(payload);
    })

    // Delete Group
    .addCase(deleteGroupMember.pending, (state) => {
      state.pendingDeleteGroupMember = true;
      state.responseDeleteGroupMember = undefined;
      state.errorDeleteGroupMember = false;
    })
    .addCase(deleteGroupMember.fulfilled, (state, { payload }) => {
      if (payload) {
        state.responseDeleteGroupMember = payload;
        notification.success({
          message: 'Thông báo',
          description: 'Xóa người dùng thành công',
          duration: 9,
          placement: 'topRight',
        });
      }
      state.pendingDeleteGroupMember = false;
      state.errorDeleteGroupMember = false;
    })
    .addCase(deleteGroupMember.rejected, (state, { payload }) => {
      state.pendingDeleteGroupMember = false;
      state.responseDeleteGroupMember = undefined;
      state.errorDeleteGroupMember = true;
      handleApiError(payload);
    })

    .addCase(getGroupPromptList.pending, (state) => {
      state.pendingGroupPromptList = true;
      state.responseGroupPromptList = undefined;
      state.errorGroupPromptList = false;
    })
    .addCase(getGroupPromptList.fulfilled, (state, { payload }) => {
      state.responseGroupPromptList = payload;
      state.pendingGroupPromptList = false;
      state.errorGroupPromptList = false;
    })
    .addCase(getGroupPromptList.rejected, (state, { payload }) => {
      state.pendingGroupPromptList = false;
      state.responseGroupPromptList = undefined;
      state.errorGroupPromptList = true;
      handleApiError(payload);
    });
});
