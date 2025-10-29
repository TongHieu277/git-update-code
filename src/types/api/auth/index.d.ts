/* eslint-disable @typescript-eslint/no-explicit-any */

import { GetWorkspaceMyselfRes } from '../work-space';

export type AuthLoginReq = {
  email: string;
  password: string;
  recaptchaToken?: string;
};

export type AuthLoginWithGoogleReq = {
  token: string;
  agentCode?: string;
};

export type AuthRegisterReq = AuthLoginReq & {
  phone?: string;
  name?: string;
  deviceKey?: string;
  agentCode?: string;
};

export type AuthRegisterRes = AuthRes;

export type AuthRes = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  status: string;
  name: string;
  phone: string;
  email: string;
  idOpenAi: any;
  packageId: number;
  isAccept: boolean;
  role: number;
  password: string;
  token: string;
  expirationDate: string;
  code: string;
  category: any[];
  credit: number;
  custom?: boolean;
  avatar: IAvatar;
  workspace: GetWorkspaceMyselfRes;
};

export type IAvatar = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  originUrl: string;
  thumbUrl: string;
  type: number;
  nameFile: string;
  mimeType: string;
  pathFile: string;
  capacity: number;
};

export type ChangeProfileReq = {
  id?: number;
  name?: string;
  gender?: number;
  address?: string;
  birthday?: string | Date;
  phone?: string;
  avatarId?: number;
  email?: string;
  oldPassword?: string;
  password?: string;
};

export type ChangePasswordReq = {
  newPass: string;
  oldPass: string;
};

export type AuthResetPasswordReq = {
  otp: string;
  email: string;
  password: string;
};

export type TypeConfigUser = {
  messageTotal: number;
  messageTotalUsed: null;
  gpt4ominiMessage: number;
  gpt4ominiMessageUsed: null;
  claud3HaikuMessage: number;
  claud3HaikuMessageUsed: number;
  gemniniMessage: number;
  gemniniMessageUsed: null;
  deepseekMessage: number;
  deepseekMessageUsed: number;
  grokMessage: number;
  grokMessageUsed: number;
  imagesTotal: number;
  imagesTotalUsed: number;
  imagesLenardo: number;
  imagesLenardoUsed: number;
  imagesDalle: number;
  imagesDalleUsed: number;
  imagesMidjourney: number;
  imagesMidjourneyUsed: number;
  slideTotal: number;
  slideTotalUsed: number;
  slideAI: number;
  slideAIUsed: number;
  videoTotal: number;
  videoTotalUsed: number;
  videoRunWay5s: number;
  videoRunWay5sUsed: number;
  videoRunWay10s: number;
  videoRunWay10sUsed: number;
  videoStdKling5s: number;
  videoStdKling5sUsed: number;
  videoStdKling10s: number;
  videoStdKling10sUsed: number;
  videoHailuo: number;
  videoHailuoUsed: number;
  audioTotal: number;
  audioTotalUsed: number;
  elevenlabTTSMultilingual: number;
  elevenlabTTSMultilingualUsed: number;
  elevenlabTTSFlash: number;
  elevenlabTTSFlashUsed: number;
  elevenlabVTV: number;
  elevenlabVTVUsed: number;
  elevenlabSoundEffects: number;
  elevenlabSoundEffectsUsed: number;
  assistants: number;
  chatbotMessage: number;
  chatbotMessageUsed: number;
  pdfMessage: number;
  pdfMessageUsed: number;
  sizeUsed: number;
  size: number;
  fileUsed: number;
  file: number;
  linkUsed: number;
  link: number;
  sizePdf: number;
  sizePdfUsed: number;
  filePdf: number;
  filePdfUsed: number;
  changeBackgroundImage: number;
  changeBackgroundImageUsed: number;
  media: number;
  mediaUsed: number;
};

export type AuthInitState = {
  pendingGetProfile?: boolean;
  pendingAuthLogin?: boolean;
  pendingAuthRegister?: boolean;
  pendingAuthChangeProfile?: boolean;
  pendingAuthChangePassword?: boolean;
  pendingAuthForgotPassword?: boolean;
  pendingAuthResetPassword?: boolean;
  pendingAuthLoginGoogle?: boolean;
  pendingRefreshToken?: boolean;
  pendingUploadAvatar?: boolean;

  responseAuthLoginWithGoogle?: AuthRes;
  authInformation?: AuthRes;
  responseAuthRegister?: AuthRegisterRes;
  responseChangeProfile?: AuthRes;
  responseChangePassword?: AuthRes;
  responseAuthForgotPassword?: AuthRes;
  responseAuthResetPassword?: AuthRes;
  responseMyProfile?: AuthRes;
  responseRefreshToken?: AuthRes;
  resUploadAvatar?: AuthRes;
};
