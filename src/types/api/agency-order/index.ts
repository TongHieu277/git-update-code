/* eslint-disable @typescript-eslint/no-explicit-any */

import { BaseRes } from '..';

export type QueryOrderParams = {
  page: number;
  packageId?: number | string;
  status?: number | string;
  agentCode?: string;
  email?: string;
  startTime: string;
  endTime: string;
};
export type QueryAllUserParams = {
  page: number;
  email: string;
  startTime: string;
  endTime: string;
};

export interface GetAllOrder {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  code: string;
  userId: number;
  packageId: number;
  words?: number;
  price: number;
  users: number;
  status: number;
  namePackage: string;
  note: any;
  licenseId?: number;
  licenseType: number;
  name: string;
  email: string;
  address: string;
  phone: string;
  expirationDate?: string;
  amount: number;
  block: number;
}

export interface GetAllUser {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  name?: string;
  email: string;
  phone: any;
  address: any;
  idOpenAi?: string;
  isAccept: boolean;
  role: number;
  password?: string;
  parentId: any;
}

export interface GetLicenseKey {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  licenseKey: string;
  type: number;
  active: number;
  agent: string;
  orderId: number;
}

export type GetListOrderReq = {
  userId?: number;
  page: number;
  status?: string;
  packageId?: number;
  agentCode?: string;
  email?: string;
  code?: string;
  startTime?: string;
  endTime?: string;
};

export type GetListOrderRes = {
  id: number;
  createdAt: string;
  deleted: boolean;
  code: string;
  userId: number;
  packageId: number;
  price: number;
  users: number;
  status: number;
  licenseId: number;
  name: string;
  email: string;
  address: string;
  phone: string;
  expirationDate: string;
  block: number;
  packageName: string;
  commissionAmount: number;
  paymentGateway: number;
  licenseType: number;
};

export type AgencyOrderInitialState = {
  pending?: boolean;
  error?: boolean;
  pendingGetLicense?: boolean;
  pendingUpdateNote?: boolean;
  responseAllOrder?: BaseRes<GetAllOrder[]>;
  responseAllUser?: BaseRes<GetAllUser[]>;
  responseLicenseKey?: GetLicenseKey;
  responseUpdateNote: GetLicenseKey;

  pendingGetListOrder?: boolean;
  responseGetListOrder?: BaseRes<GetListOrderRes[]>;
  errorGetListOrder?: boolean;
};
