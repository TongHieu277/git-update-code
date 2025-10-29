import type { SoundModuleInitialState } from '@/types/api/sound-module';

import { createReducer } from '@reduxjs/toolkit';

import { TypeApi } from '@/config/enum';
import { handleApiError } from '@/utils';
import downloadFile from '@/utils/downloadFile';
import { message } from 'antd';
import {
  changeSelectedHistorySpeechSynthesis,
  downloadFileFullScriptZip,
  downloadFileZip,
  generateSpeechToSpeechElevenlab,
  generateTextToSpeechElevenlab,
  getBackgoundMusic,
  getHistoryGeneratedSpeechSynthesis,
  getModelElevenlab,
  getVoiceElevenlab,
  handleChangeValuesFormSettingSpeechSynthesis,
  resetResGenerateSpeechToSpeechElevenlab,
  resetResGenerateTextToSpeechElevenlab,
} from './action';

export const soundModuleReducer = createReducer(<SoundModuleInitialState>{}, ({ addCase }) => {
  addCase(getModelElevenlab.pending, (state) => {
    state.pendingGetModelElevenlab = true;
    state.resModelElevenlab = undefined;
  })
    .addCase(getModelElevenlab.fulfilled, (state, { payload }) => {
      state.resModelElevenlab = payload;
      state.pendingGetModelElevenlab = false;
    })
    .addCase(getModelElevenlab.rejected, (state, { payload }) => {
      state.resModelElevenlab = undefined;
      state.pendingGetModelElevenlab = false;

      handleApiError(payload);
    })

    .addCase(getVoiceElevenlab.pending, (state) => {
      state.pendingGetVoiceElevenlab = true;
      state.resVoiceElevenlab = undefined;
    })
    .addCase(getVoiceElevenlab.fulfilled, (state, { payload }) => {
      state.resVoiceElevenlab = payload;
      state.pendingGetVoiceElevenlab = false;
    })
    .addCase(getVoiceElevenlab.rejected, (state, { payload }) => {
      state.resVoiceElevenlab = undefined;
      state.pendingGetVoiceElevenlab = false;

      handleApiError(payload);
    })

    .addCase(getBackgoundMusic.pending, (state) => {
      state.pendingGetBackgroundMusic = true;
      state.resGetBackgroundMusic = undefined;
    })
    .addCase(getBackgoundMusic.fulfilled, (state, { payload }) => {
      state.resGetBackgroundMusic = payload;
      state.pendingGetBackgroundMusic = false;
    })
    .addCase(getBackgoundMusic.rejected, (state, { payload }) => {
      state.resGetBackgroundMusic = undefined;
      state.pendingGetBackgroundMusic = false;

      handleApiError(payload);
    })

    .addCase(downloadFileZip.pending, (state) => {
      state.pendingDownloadZip = true;
    })
    .addCase(downloadFileZip.fulfilled, (state, { payload }) => {
      downloadFile(payload);
      message.success('Tải xuống file thành công');
      state.pendingDownloadZip = false;
    })
    .addCase(downloadFileZip.rejected, (state, { payload }) => {
      state.pendingDownloadZip = false;

      handleApiError(payload);
    })

    .addCase(downloadFileFullScriptZip.pending, (state) => {
      state.pendingDownloadFullZip = true;
    })
    .addCase(downloadFileFullScriptZip.fulfilled, (state, { payload }) => {
      downloadFile(payload);
      message.success('Tải xuống file thành công');
      state.pendingDownloadFullZip = false;
    })
    .addCase(downloadFileFullScriptZip.rejected, (state, { payload }) => {
      state.pendingDownloadFullZip = false;

      handleApiError(payload);
    })

    .addCase(generateTextToSpeechElevenlab.pending, (state) => {
      state.pendingGenerateTextToSpeechElevenlab = true;
      state.resGenerateTextToSpeechElevenlab = undefined;
    })
    .addCase(generateTextToSpeechElevenlab.fulfilled, (state, { payload }) => {
      state.resGenerateTextToSpeechElevenlab = payload.data;
      state.pendingGenerateTextToSpeechElevenlab = false;
    })
    .addCase(generateTextToSpeechElevenlab.rejected, (state, { payload }) => {
      state.resGenerateTextToSpeechElevenlab = undefined;
      state.pendingGenerateTextToSpeechElevenlab = false;

      handleApiError(payload);
    })

    .addCase(generateSpeechToSpeechElevenlab.pending, (state) => {
      state.pendingGenerateSpeechToSpeechElevenlab = true;
      state.resGenerateSpeechToSpeechElevenlab = undefined;
    })
    .addCase(generateSpeechToSpeechElevenlab.fulfilled, (state, { payload }) => {
      state.resGenerateSpeechToSpeechElevenlab = payload.data;
      state.pendingGenerateSpeechToSpeechElevenlab = false;
    })
    .addCase(generateSpeechToSpeechElevenlab.rejected, (state, { payload }) => {
      state.resGenerateSpeechToSpeechElevenlab = undefined;
      state.pendingGenerateSpeechToSpeechElevenlab = false;

      handleApiError(payload);
    })

    .addCase(getHistoryGeneratedSpeechSynthesis.pending, (state, { meta: { arg } }) => {
      if (arg.typeApi === TypeApi.GET_NEW) {
        state.pendingGetHistoryGeneratedSpeechSynthesis = true;
        state.resHistoryGeneratedSpeechSynthesis = undefined;
      }
    })
    .addCase(getHistoryGeneratedSpeechSynthesis.fulfilled, (state, { payload }) => {
      if (payload.data && payload.data.items && payload.data.items.length > 0) {
        if (
          !state.resHistoryGeneratedSpeechSynthesis ||
          (state.resHistoryGeneratedSpeechSynthesis.items &&
            state.resHistoryGeneratedSpeechSynthesis.items.length <= 0) ||
          payload.typeApi === TypeApi.GET_NEW
        ) {
          state.resHistoryGeneratedSpeechSynthesis = payload.data;
        } else if (payload.typeApi === TypeApi.GET_MORE) {
          state.resHistoryGeneratedSpeechSynthesis = {
            ...state.resHistoryGeneratedSpeechSynthesis,
            items: [...state.resHistoryGeneratedSpeechSynthesis.items!, ...payload.data.items],
            total: payload.data.total,
          };
        }
      }

      state.pendingGetHistoryGeneratedSpeechSynthesis = false;
    })
    .addCase(getHistoryGeneratedSpeechSynthesis.rejected, (state, { payload }) => {
      state.resHistoryGeneratedSpeechSynthesis = undefined;
      state.pendingGetHistoryGeneratedSpeechSynthesis = false;

      handleApiError(payload);
    })

    .addCase(changeSelectedHistorySpeechSynthesis, (state, { payload }) => {
      state.selectedHisstorySpeechSynthesis = payload;
    })

    .addCase(resetResGenerateTextToSpeechElevenlab, (state, { payload }) => {
      state.resGenerateTextToSpeechElevenlab = payload;
    })

    .addCase(resetResGenerateSpeechToSpeechElevenlab, (state, { payload }) => {
      state.resGenerateSpeechToSpeechElevenlab = payload;
    })

    .addCase(handleChangeValuesFormSettingSpeechSynthesis, (state, { payload }) => {
      state.valuesFormSettingSpeechSynthesis = {
        ...state.valuesFormSettingSpeechSynthesis,
        ...payload,
      };
    });
});
