import { WorkspaceInitialState } from '@/types/api/work-space';
import { handleApiError } from '@/utils';
import { createReducer } from '@reduxjs/toolkit';
import { notification } from 'antd';
import {
  activePromptWorkspace,
  addMemberDepartments,
  createWorkspace,
  createWorkspaceGroup,
  deleteWorkspaceGroup,
  getWorkspaceFileList,
  getWorkspaceGroupList,
  getWorkspaceMemberList,
  getWorkspaceMyself,
  getWorkspacePromptList,
} from './action';

export const workspaceReducer = createReducer({} as WorkspaceInitialState, (builder) => {
  builder
    // Create Workspace
    .addCase(createWorkspace.pending, (state) => {
      state.pendingCreateWorkspace = true;
      state.responseCreateWorkspace = undefined;
      state.errorCreateWorkspace = false;
    })
    .addCase(createWorkspace.fulfilled, (state, { payload }) => {
      if (payload) {
        state.responseCreateWorkspace = payload;
        notification.success({
          message: 'Thông báo',
          description: 'Tạo không gian làm việc thành công',
          duration: 9,
          placement: 'topRight',
        });
      }
      state.pendingCreateWorkspace = false;
      state.errorCreateWorkspace = false;
    })
    .addCase(createWorkspace.rejected, (state, { payload }) => {
      state.pendingCreateWorkspace = false;
      state.responseCreateWorkspace = undefined;
      state.errorCreateWorkspace = true;
      handleApiError(payload);
    })

    // Get Workspace Myself
    .addCase(getWorkspaceMyself.pending, (state) => {
      state.pendingGetWorkspaceMyself = true;
      state.responseGetWorkspaceMyself = undefined;
      state.errorGetWorkspaceMyself = false;
    })
    .addCase(getWorkspaceMyself.fulfilled, (state, { payload }) => {
      state.responseGetWorkspaceMyself = payload;
      state.pendingGetWorkspaceMyself = false;
      state.errorGetWorkspaceMyself = false;
    })
    .addCase(getWorkspaceMyself.rejected, (state, { payload }) => {
      state.pendingGetWorkspaceMyself = false;
      state.responseGetWorkspaceMyself = undefined;
      state.errorGetWorkspaceMyself = true;
      handleApiError(payload);
    })

    // Create Workspace Group
    .addCase(createWorkspaceGroup.pending, (state) => {
      state.pendingCreateWorkspaceGroup = true;
      state.responseCreateWorkspaceGroup = undefined;
      state.errorCreateWorkspaceGroup = false;
    })
    .addCase(createWorkspaceGroup.fulfilled, (state, { payload }) => {
      if (payload) {
        state.responseCreateWorkspaceGroup = payload;
        notification.success({
          message: 'Thông báo',
          description: 'Tạo phòng ban thành công',
          duration: 9,
          placement: 'topRight',
        });
      }
      state.pendingCreateWorkspaceGroup = false;
      state.errorCreateWorkspaceGroup = false;
    })
    .addCase(createWorkspaceGroup.rejected, (state, { payload }) => {
      state.pendingCreateWorkspaceGroup = false;
      state.responseCreateWorkspaceGroup = undefined;
      state.errorCreateWorkspaceGroup = true;
      handleApiError(payload);
    })

    // Delete Group
    .addCase(deleteWorkspaceGroup.pending, (state) => {
      state.pendingDeleteWorkspaceGroup = true;
      state.responseDeleteWorkspaceGroup = undefined;
      state.errorDeleteWorkspaceGroup = false;
    })
    .addCase(deleteWorkspaceGroup.fulfilled, (state, { payload }) => {
      if (payload) {
        state.responseDeleteWorkspaceGroup = payload;
        notification.success({
          message: 'Thông báo',
          description: 'Xóa phòng ban thành công',
          duration: 9,
          placement: 'topRight',
        });
      }
      state.pendingDeleteWorkspaceGroup = false;
      state.errorDeleteWorkspaceGroup = false;
    })
    .addCase(deleteWorkspaceGroup.rejected, (state, { payload }) => {
      state.pendingDeleteWorkspaceGroup = false;
      state.responseDeleteWorkspaceGroup = undefined;
      state.errorDeleteWorkspaceGroup = true;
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
    })

    // Get Workspace Group
    .addCase(getWorkspaceGroupList.pending, (state) => {
      state.pendingGetWorkspaceGroupList = true;
      state.responseGetWorkspaceGroupList = undefined;
      state.errorGetWorkspaceGroupList = false;
    })
    .addCase(getWorkspaceGroupList.fulfilled, (state, { payload }) => {
      state.responseGetWorkspaceGroupList = payload;
      state.pendingGetWorkspaceGroupList = false;
      state.errorGetWorkspaceGroupList = false;
    })
    .addCase(getWorkspaceGroupList.rejected, (state, { payload }) => {
      state.pendingGetWorkspaceGroupList = false;
      state.responseGetWorkspaceGroupList = undefined;
      state.errorGetWorkspaceGroupList = true;
      handleApiError(payload);
    })

    // Get Workspace Group
    .addCase(getWorkspacePromptList.pending, (state) => {
      state.pendingGetWorkspacePromptList = true;
      state.responseGetWorkspacePromptList = undefined;
      state.errorGetWorkspacePromptList = false;
    })
    .addCase(getWorkspacePromptList.fulfilled, (state, { payload }) => {
      state.responseGetWorkspacePromptList = payload;
      state.pendingGetWorkspacePromptList = false;
      state.errorGetWorkspacePromptList = false;
    })
    .addCase(getWorkspacePromptList.rejected, (state, { payload }) => {
      state.pendingGetWorkspacePromptList = false;
      state.responseGetWorkspacePromptList = undefined;
      state.errorGetWorkspacePromptList = true;
      handleApiError(payload);
    })

    .addCase(addMemberDepartments.pending, (state) => {
      state.pendingAddMember = true;
    })
    .addCase(addMemberDepartments.fulfilled, (state, { payload }) => {
      state.pendingAddMember = false;
      if (
        payload &&
        payload.data &&
        payload.data.length > 0 &&
        state.responseGetWorkspaceGroupList &&
        state.responseGetWorkspaceGroupList.data &&
        state.responseGetWorkspaceGroupList.data.length > 0
      ) {
        const findIndex = state.responseGetWorkspaceGroupList.data.findIndex(
          (item) => item.id === payload.data[0].groupId,
        );

        if (findIndex > -1) {
          state.responseGetWorkspaceGroupList.data[findIndex] = {
            ...state.responseGetWorkspaceGroupList.data[findIndex],
            memberCount: state.responseGetWorkspaceGroupList.data[findIndex].memberCount + payload.data.length,
          };
        }
      }
    })
    .addCase(addMemberDepartments.rejected, (state, { payload }) => {
      state.pendingAddMember = false;
      handleApiError(payload);
    })

    // Active Prompt
    .addCase(activePromptWorkspace.pending, (state) => {
      state.pendingActivePromptList = true;
      state.responseActivePromptList = undefined;
      state.errorActivePromptList = false;
    })
    .addCase(activePromptWorkspace.fulfilled, (state, { payload }) => {
      if (payload) {
        state.responseActivePromptList = payload;
        notification.success({
          message: 'Thông báo',
          description: 'Kích hoạt prompt thành công',
          duration: 9,
          placement: 'topRight',
        });
      }
      state.pendingActivePromptList = false;
      state.errorActivePromptList = false;
    })
    .addCase(activePromptWorkspace.rejected, (state, { payload }) => {
      state.pendingActivePromptList = false;
      state.responseActivePromptList = undefined;
      state.errorActivePromptList = true;
      handleApiError(payload);
    })

    // Get Workspace File
    .addCase(getWorkspaceFileList.pending, (state) => {
      state.pendingGetWorkspaceFileList = true;
      state.responseGetWorkspaceFileList = undefined;
      state.errorGetWorkspaceFileList = false;
    })
    .addCase(getWorkspaceFileList.fulfilled, (state, { payload }) => {
      state.responseGetWorkspaceFileList = payload;
      state.pendingGetWorkspaceFileList = false;
      state.errorGetWorkspaceFileList = false;
    })
    .addCase(getWorkspaceFileList.rejected, (state, { payload }) => {
      state.pendingGetWorkspaceFileList = false;
      state.responseGetWorkspaceFileList = undefined;
      state.errorGetWorkspaceFileList = true;
      handleApiError(payload);
    });
});
