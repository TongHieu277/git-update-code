/* eslint-disable @typescript-eslint/no-explicit-any */

import type { Node } from '@xyflow/react';

import type { NodeType } from '@/config/enum';
import type { BaseRes, CodeReq } from '..';

export type SmartWorkflowRes = {
  code: string;
  name: string;
  description: string;
  chatbotId: number;
  userId: number;
  nameFunc: string;
  logoId: null;
  result: null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  status: number;
};

/* eslint-disable @typescript-eslint/no-empty-object-type */
export type NodeOfSmartWorkflowRes = {};
/* eslint-enable @typescript-eslint/no-empty-object-type */

export type CreateSmartWorkflowReq = {
  name: string;
  logoId?: number;
  chatbotId: number;
  description: string;
};

export type CreateNodeOfSmartWorkflowReq = {
  name: string;
  workflowId: number;
  description: string;
  type: NodeType;
  indexRoot?: number;
  nodeBeforeId?: number;
  metadata: any;
  output: any;
  input: any;
};

export type UpdateNodeOfSmartWorkflowReq = CreateNodeOfSmartWorkflowReq & CodeReq;

export type SmartWorkflowInitialState = {
  pendingGetListWorkflow?: boolean;
  pendingGetDetailWorkflow?: boolean;
  pendingCreateWorkflow?: boolean;
  pendingDeleteWorkflow?: boolean;
  pendingGetListNodeOfWorkflow?: boolean;
  pendingCreateNodeOfWorkflow?: boolean;
  pendingUpdateNodeOfWorkflow?: boolean;
  pendingDeleteNodeOfWorkflow?: boolean;

  selectedNodeSmartWorkflow?: Node;

  resListWorkflow?: BaseRes<SmartWorkflowRes[]>;
  resDetailWorkflow?: BaseRes<SmartWorkflowRes>;
  resCreateWorkflow?: BaseRes<SmartWorkflowRes>;
  resDeleteWorkflow?: BaseRes<SmartWorkflowRes>;
  resListNodeOfWorkflow?: BaseRes<NodeOfSmartWorkflowRes[]>;
  resCreateNodeOfWorkflow?: BaseRes<NodeOfSmartWorkflowRes>;
  resUpdateNodeOfWorkflow?: BaseRes<NodeOfSmartWorkflowRes>;
  resDeleteNodeOfWorkflow?: BaseRes<NodeOfSmartWorkflowRes>;
};
