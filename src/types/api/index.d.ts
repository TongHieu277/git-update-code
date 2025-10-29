// import type { ActiveStatus } from '@/config/enum';
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { TypeApi } from '@/config/enum';

export type ErrorRes = {
  data: {
    message: string;
  };
  status?: number;
  statusText?: string;
};

export type ErrorMessage = {
  message: string;
  statusCode: number;
};

export type BaseRes<T> = {
  data?: T;
  message: string;
  totalRecord?: number;
  total_record?: number;
  records?: T;
  package?: T;
  items?: T;
  total?: number;
};

export type IdReq = {
  id: number;
};

export type CodeReq = {
  code: string;
};

export type SlugReq = {
  slug: string;
};

export type IdsReq = {
  ids: number[];
};

export type BaseReq = {
  page?: number;
  name?: number;
  deleted?: boolean;
  email?: string;
  // status?: ActiveStatus;
  startDate?: string | Date;
  endDate?: string | Date;
  typeApi?: TypeApi;
  /**
   * @param q => query
   */
  q?: string;
};

export type ChatWithAssistantSocketRes = {
  data: {
    id: number;
    message: string;
    assistant_chat_id?: number;
    functionName?: string;
    assistantId: number;
  };
};

export type CustomImg = {
  src: string;
  alt: string;
  height: number;
  width: number;
};

export type SideBarItem = {
  key: string;
  label: string;
  title: string;
  icon: any;
  show?: boolean;
  hiddenAtSmallScreen?: boolean;
  children?: {
    key: string;
    label: string;
    title: string;
    icon: any;
  }[];
};

export type GroupList = {
  id: number;
  name: string;
  workspaceId: number;
};
