import type { AuthInitState } from '@/types/api/auth';

import { createReducer } from '@reduxjs/toolkit';

import Cookies from 'js-cookie';

import {
  KEY_ACCESS_TOKEN,
  KEY_AUTH_INFOMATION,
  PACKAGE_TYPE,
  TOKEN_EXPIRATION_TIME,
  TYPE_MODEL_CLAUDE,
  TYPE_MODEL_DEEPSEEK,
  TYPE_MODEL_GEMINI,
  TYPE_MODEL_GROK,
} from '@/config/constants';
import { TypeModelClaudeAI, TypeModelDeepSeek, TypeModelGPT, TypeModelGrok } from '@/config/enum';

import { PUBLIC_ROUTERS } from '@/config/routers';
import { handleApiError, tripleDESDecryptText, tripleDESEncryptText } from '@/utils';
import {
  authForgotPassword,
  authLogin,
  authLoginWithGoogle,
  authLogout,
  authRegister,
  authResetPassword,
  authUpdateProfile,
  changeAuthInformation,
  getMyProfile,
  refreshToken,
  resetRefreshToken,
  uploadAvatar,
} from './action';

export const authReducer = createReducer(<AuthInitState>{}, ({ addCase }) => {
  addCase(authLogin.pending, (state) => {
    state.pendingAuthLogin = true;
    state.authInformation = undefined;
  })
    .addCase(authLogin.fulfilled, (state, { payload }) => {
      if (payload && payload.data && payload.data.token) {
        Cookies.set(
          KEY_ACCESS_TOKEN,
          payload.data.token,
          TOKEN_EXPIRATION_TIME
            ? { expires: Number(TOKEN_EXPIRATION_TIME) / (60 * 60 * 24) }
            : { expires: 60 * 60 * 24 },
        );
        window.localStorage.setItem(PACKAGE_TYPE, `${TypeModelGPT.CHAT_GPT_4O_MINI}`);
        window.localStorage.setItem(TYPE_MODEL_CLAUDE, `${TypeModelClaudeAI.CLAUDE_3_HAIKU}`);
        window.localStorage.setItem(TYPE_MODEL_GROK, `${TypeModelGrok.GROK_2}`);
        window.localStorage.setItem(TYPE_MODEL_DEEPSEEK, `${TypeModelDeepSeek.DEEPSEEK_CHAT}`);

        window.localStorage.setItem(KEY_AUTH_INFOMATION, tripleDESEncryptText(JSON.stringify(payload.data))!);
      }

      state.pendingAuthLogin = false;
    })
    .addCase(authLogin.rejected, (state, { payload }) => {
      state.pendingAuthLogin = false;
      state.authInformation = undefined;
      handleApiError(payload);
    })

    .addCase(authRegister.pending, (state) => {
      state.pendingAuthRegister = true;
      state.responseAuthRegister = undefined;
    })
    .addCase(authRegister.fulfilled, (state, { payload }) => {
      if (payload.data && payload.data?.token) {
        Cookies.set(
          KEY_ACCESS_TOKEN,
          payload.data.token,
          TOKEN_EXPIRATION_TIME
            ? { expires: Number(TOKEN_EXPIRATION_TIME) / (60 * 60 * 24) }
            : { expires: 60 * 60 * 24 },
        );

        window.localStorage.setItem(KEY_AUTH_INFOMATION, tripleDESEncryptText(JSON.stringify(payload.data))!);
        window.localStorage.setItem(PACKAGE_TYPE, `${TypeModelGPT.CHAT_GPT_4O_MINI}`);
        window.localStorage.setItem(TYPE_MODEL_CLAUDE, `${TypeModelClaudeAI.CLAUDE_3_HAIKU}`);
        window.localStorage.setItem(TYPE_MODEL_GROK, `${TypeModelGrok.GROK_2}`);
        window.localStorage.setItem(TYPE_MODEL_DEEPSEEK, `${TypeModelDeepSeek.DEEPSEEK_CHAT}`);
      }
      state.pendingAuthRegister = false;
    })
    .addCase(authRegister.rejected, (state, { payload }) => {
      state.pendingAuthRegister = false;
      state.responseAuthRegister = undefined;
      handleApiError(payload);
    })

    .addCase(authLoginWithGoogle.pending, (state) => {
      state.pendingAuthLoginGoogle = true;
      state.responseAuthLoginWithGoogle = undefined;
      state.authInformation = undefined;
    })
    .addCase(authLoginWithGoogle.fulfilled, (state, { payload }) => {
      state.pendingAuthLoginGoogle = false;
      if (payload.data && payload.data?.token) {
        state.responseAuthLoginWithGoogle = payload.data;
        state.authInformation = payload.data;

        Cookies.set(
          KEY_ACCESS_TOKEN,
          payload.data.token,
          TOKEN_EXPIRATION_TIME
            ? { expires: Number(TOKEN_EXPIRATION_TIME) / (60 * 60 * 24) }
            : { expires: 60 * 60 * 24 },
        );

        window.localStorage.setItem(PACKAGE_TYPE, `${TypeModelGPT.CHAT_GPT_4O_MINI}`);
        window.localStorage.setItem(TYPE_MODEL_CLAUDE, `${TypeModelClaudeAI.CLAUDE_3_HAIKU}`);
        window.localStorage.setItem(TYPE_MODEL_GROK, `${TypeModelGrok.GROK_2}`);
        window.localStorage.setItem(TYPE_MODEL_DEEPSEEK, `${TypeModelDeepSeek.DEEPSEEK_CHAT}`);
        window.localStorage.setItem(KEY_AUTH_INFOMATION, tripleDESEncryptText(JSON.stringify(payload.data))!);
      }
    })
    .addCase(authLoginWithGoogle.rejected, (state, { payload }) => {
      state.pendingAuthLoginGoogle = false;
      state.responseAuthLoginWithGoogle = undefined;
      handleApiError(payload);
    })

    .addCase(authForgotPassword.pending, (state) => {
      state.pendingAuthForgotPassword = true;
      state.responseAuthForgotPassword = undefined;
    })
    .addCase(authForgotPassword.fulfilled, (state, { payload }) => {
      state.pendingAuthForgotPassword = false;
      state.responseAuthForgotPassword = payload.data;
    })
    .addCase(authForgotPassword.rejected, (state, { payload }) => {
      state.pendingAuthForgotPassword = false;
      state.responseAuthForgotPassword = undefined;
      handleApiError(payload);
    })

    .addCase(authResetPassword.pending, (state) => {
      state.pendingAuthResetPassword = true;
      state.responseAuthResetPassword = undefined;
    })
    .addCase(authResetPassword.fulfilled, (state, { payload }) => {
      state.pendingAuthResetPassword = false;
      state.responseAuthResetPassword = payload.data;
    })
    .addCase(authResetPassword.rejected, (state, { payload }) => {
      state.pendingAuthResetPassword = false;
      state.responseAuthResetPassword = undefined;
      handleApiError(payload);
    })

    .addCase(getMyProfile.pending, (state) => {
      state.pendingGetProfile = true;
    })
    .addCase(getMyProfile.fulfilled, (state, { payload }) => {
      state.pendingGetProfile = false;
      state.responseMyProfile = payload.data;
    })
    .addCase(getMyProfile.rejected, (state) => {
      state.pendingGetProfile = false;
      state.responseMyProfile = undefined;
      // handleApiError(payload);
    })

    .addCase(refreshToken.pending, (state) => {
      state.pendingRefreshToken = true;
      state.responseRefreshToken = undefined;
    })
    .addCase(refreshToken.fulfilled, (state, { payload }) => {
      state.pendingRefreshToken = false;
      if (payload.data?.token) {
        state.authInformation = payload.data;
        state.responseRefreshToken = payload.data;

        window.localStorage.setItem(KEY_AUTH_INFOMATION, tripleDESEncryptText(JSON.stringify(payload.data))!);

        Cookies.set(
          KEY_ACCESS_TOKEN,
          payload.data.token,
          process.env.NEXT_PUBLIC_BASE_TIME_EXPIRES_TOKEN
            ? { expires: Number(process.env.NEXT_PUBLIC_BASE_TIME_EXPIRES_TOKEN) / (60 * 60 * 24) }
            : undefined,
        );

        window.location.reload();
      }
    })
    .addCase(refreshToken.rejected, (state, { payload }) => {
      state.pendingRefreshToken = false;
      state.responseRefreshToken = undefined;
      handleApiError(payload);
    })

    .addCase(authLogout, (state) => {
      state.authInformation = undefined;
      if (Cookies.get(KEY_ACCESS_TOKEN)) {
        Cookies.remove(KEY_ACCESS_TOKEN);
      }

      if (window.localStorage.getItem(KEY_AUTH_INFOMATION)) {
        window.localStorage.removeItem(KEY_AUTH_INFOMATION);
        window.localStorage.removeItem(TYPE_MODEL_GEMINI);
        window.localStorage.removeItem(TYPE_MODEL_GROK);
        window.localStorage.removeItem(PACKAGE_TYPE);
        window.localStorage.removeItem(TYPE_MODEL_CLAUDE);
        window.localStorage.removeItem(TYPE_MODEL_DEEPSEEK);
      }
      window.location.replace(PUBLIC_ROUTERS.LOGIN.INDEX);
    })

    .addCase(authUpdateProfile.pending, (state) => {
      state.responseChangeProfile = undefined;
      state.pendingAuthChangeProfile = true;
    })
    .addCase(authUpdateProfile.fulfilled, (state, { payload }) => {
      if (payload && payload.data) {
        state.authInformation = payload.data;
        state.responseChangeProfile = payload.data;

        window.localStorage.setItem(KEY_AUTH_INFOMATION, tripleDESEncryptText(JSON.stringify(payload.data))!);
      }

      state.pendingAuthChangeProfile = false;
    })
    .addCase(authUpdateProfile.rejected, (state, { payload }) => {
      state.responseChangeProfile = undefined;
      state.pendingAuthChangeProfile = false;

      handleApiError(payload);
    })

    .addCase(uploadAvatar.pending, (state) => {
      state.pendingUploadAvatar = true;
    })
    .addCase(uploadAvatar.fulfilled, (state, { payload }) => {
      state.pendingUploadAvatar = false;
      state.responseMyProfile = payload.data;
      // state.resUploadAvatar = payload.data;
    })
    .addCase(uploadAvatar.rejected, (state, { payload }) => {
      state.pendingUploadAvatar = false;
      state.resUploadAvatar = undefined;
      handleApiError(payload);
    })

    .addCase(changeAuthInformation, (state) => {
      if (window.localStorage.getItem(KEY_AUTH_INFOMATION)) {
        state.authInformation = JSON.parse(
          tripleDESDecryptText(`${window.localStorage.getItem(KEY_AUTH_INFOMATION)}`) as string,
        );
      }
    })

    .addCase(resetRefreshToken, (state, { payload }) => {
      state.responseRefreshToken = payload;
    });
});
