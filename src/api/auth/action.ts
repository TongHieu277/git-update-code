import type { BaseReq, BaseRes } from '@/types/api';

import type {
  AuthLoginReq,
  AuthLoginWithGoogleReq,
  AuthRegisterReq,
  AuthRegisterRes,
  AuthRes,
  AuthResetPasswordReq,
  ChangeProfileReq,
} from '@/types/api/auth';

import axiosInstance from '@/config/api';
import { createAction } from '@reduxjs/toolkit';
import { createMyOwnAsyncThunk } from '..';

export const authLogin = createMyOwnAsyncThunk<BaseRes<AuthRes>, AuthLoginReq>('auth/auth_login', async (req) => {
  const { data } = await axiosInstance.post('v1/auth/login', req);
  return data;
});

export const authRegister = createMyOwnAsyncThunk<BaseRes<AuthRegisterRes>, AuthRegisterReq>(
  'auth/auth_register',
  async (req) => {
    const { data } = await axiosInstance.post('v1/auth/register', req);
    return data;
  },
);

// export const authRefreshToken = createMyOwnAsyncThunk<BaseRes<AuthRes>, undefined>(
//   'auth/auth_refresh_token',
//   async () => {
//     const { data } = await axiosInstance.post('v1/auth/refresh-token');
//     return data;
//   },
// );

export const authLoginWithGoogle = createMyOwnAsyncThunk<BaseRes<AuthRes>, AuthLoginWithGoogleReq>(
  'auth/auth_login_with_google',
  async (req) => {
    const { data } = await axiosInstance.post('v1/auth/login-google', req);
    return data;
  },
);

export const uploadAvatar = createMyOwnAsyncThunk<BaseRes<AuthRes>, { file: File }>(
  'auth/auth_upload_avatar',
  async (req) => {
    const formData = new FormData();
    formData.append('file', req.file);

    const { data } = await axiosInstance.post('v3/user/upload-avatar', formData, {
      headers: {
        'content-type': 'multipart/form-data',
      },
    });
    return data;
  },
);

export const authUpdateProfile = createMyOwnAsyncThunk<BaseRes<AuthRes>, ChangeProfileReq>(
  'auth/auth_update_profile',
  async (req) => {
    const { data } = await axiosInstance.post('v1/users/update-profile', req);
    return data;
  },
);

export const authForgotPassword = createMyOwnAsyncThunk<BaseRes<AuthRes>, BaseReq>(
  'auth/auth_forgot_password',
  async (req) => {
    const { data } = await axiosInstance.post('v1/auth/forgot-password', req);
    return data;
  },
);

export const authResetPassword = createMyOwnAsyncThunk<BaseRes<AuthRes>, AuthResetPasswordReq>(
  'auth/auth_reset_password',
  async (req) => {
    const { data } = await axiosInstance.post('v1/auth/set-password', req);
    return data;
  },
);

export const getMyProfile = createMyOwnAsyncThunk<BaseRes<AuthRes>, undefined>('auth/my-profile', async () => {
  const { data } = await axiosInstance.get('v3/user/my-profile');
  return data;
});

export const refreshToken = createMyOwnAsyncThunk<BaseRes<AuthRes>, undefined>('auth/auth_refresh_token', async () => {
  const { data } = await axiosInstance.post('v1/auth/refresh-token');
  return data;
});

export const changeAuthInformation = createAction<undefined>('auth/change_auth_infomation');
export const authLogout = createAction<undefined>('auth/auth_logout');
export const resetRefreshToken = createAction<undefined>('auth/reset_token');
