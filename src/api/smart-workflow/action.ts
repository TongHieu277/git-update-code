import type { Node } from '@xyflow/react';

import type { BaseReq, BaseRes, CodeReq } from '@/types/api';
import type {
  CreateNodeOfSmartWorkflowReq,
  CreateSmartWorkflowReq,
  NodeOfSmartWorkflowRes,
  SmartWorkflowRes,
  UpdateNodeOfSmartWorkflowReq,
} from '@/types/api/smart-workflow';

import { createAction } from '@reduxjs/toolkit';

import axiosInstance from '@/config/api';
import { TypeApi } from '@/config/enum';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const handleChangeSelectedNodeWorkflow = createAction<Node | undefined>(
  'smart-workflow/handle_change_selected_node_workflow',
);

export const getListWorkflow = createMyOwnAsyncThunk<{ typeApi?: TypeApi; data: BaseRes<SmartWorkflowRes[]> }, BaseReq>(
  'smart-workflow/get_list_workflow',
  async ({ typeApi, ...req }) => {
    const { data } = await axiosInstance.get(`v1/workflow/get-all${generateRequestParams(req)}`);
    return { typeApi, data };
  },
);

export const getDetailWorkflow = createMyOwnAsyncThunk<BaseRes<SmartWorkflowRes>, CodeReq>(
  'smart-workflow/get_detail_workflow',
  async ({ code }) => {
    const { data } = await axiosInstance.get(`v1/workflow/get-detail/${code}`);
    return data;
  },
);

export const createWorkflow = createMyOwnAsyncThunk<BaseRes<SmartWorkflowRes>, CreateSmartWorkflowReq>(
  'smart-workflow/create_workflow',
  async (req) => {
    const { data } = await axiosInstance.post('v1/workflow/create', req);
    return data;
  },
);

export const deleteWorkflow = createMyOwnAsyncThunk<BaseRes<SmartWorkflowRes>, CodeReq>(
  'smart-workflow/delete_workflow',
  async ({ code }) => {
    const { data } = await axiosInstance.delete(`v1/workflow/delete/${code}`);
    return data;
  },
);

export const getListNodeOfWorkflow = createMyOwnAsyncThunk<BaseRes<NodeOfSmartWorkflowRes[]>, CodeReq>(
  'smart-workflow/get_list_node_of_workflow',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/workflow-node/get-nodes-by-workflow${generateRequestParams(req)}`);
    return data;
  },
);

export const createNodeOfWorkflow = createMyOwnAsyncThunk<
  BaseRes<NodeOfSmartWorkflowRes>,
  CreateNodeOfSmartWorkflowReq
>('smart-workflow/create_node_of_workflow', async (req) => {
  const { data } = await axiosInstance.post('v1/workflow-node/create', req);
  return data;
});

export const updateNodeOfWorkflow = createMyOwnAsyncThunk<
  BaseRes<NodeOfSmartWorkflowRes>,
  UpdateNodeOfSmartWorkflowReq
>('smart-workflow/update_node_of_workflow', async ({ code, ...req }) => {
  const { data } = await axiosInstance.put(`v1/workflow-node/update/${code}`, req);
  return data;
});

export const deleteNodeOfWorkflow = createMyOwnAsyncThunk<BaseRes<NodeOfSmartWorkflowRes>, CodeReq>(
  'smart-workflow/delete_node_of_workflow',
  async ({ code }) => {
    const { data } = await axiosInstance.delete(`v1/workflow-node/delete/${code}`);
    return data;
  },
);
