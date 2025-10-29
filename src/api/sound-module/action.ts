/* eslint-disable @typescript-eslint/no-explicit-any */
import type { BaseReq, BaseRes } from '@/types/api';
import type {
  BackgroundMusicRes,
  GenerateSpeechToSpeechReq,
  GenerateSpeechToSpeechRes,
  GenerateTextToSpeechReq,
  GenerateTextToSpeechRes,
  GetHistoryGeneratedSpeechSynthesisReq,
  HistoryGeneratedSpeechSynthesisRes,
  ModelElevenlabRes,
  ValuesFormSettingSpeechSynthesis,
  VoiceElevenlabRes,
} from '@/types/api/sound-module';

import { createAction } from '@reduxjs/toolkit';

import axiosInstance from '@/config/api';
import { TypeApi } from '@/config/enum';
import { generateRequestParams } from '@/utils';
import { createMyOwnAsyncThunk } from '..';

export const getModelElevenlab = createMyOwnAsyncThunk<BaseRes<ModelElevenlabRes[]>, BaseReq>(
  'sound-module/get_model_elevenla',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-model-elevenlab${generateRequestParams(req)}`);
    return data;
  },
);

export const getVoiceElevenlab = createMyOwnAsyncThunk<BaseRes<VoiceElevenlabRes[]>, BaseReq>(
  'sound-module/get_voice_elevenla',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/gen-file/get-voice-elevenlab${generateRequestParams(req)}`);
    return data;
  },
);

export const getBackgoundMusic = createMyOwnAsyncThunk<BaseRes<BackgroundMusicRes[]>, BaseReq>(
  'sound-module/get_background_music',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/music-background/list${generateRequestParams(req)}`);
    return data;
  },
);

export const downloadFileZip = createMyOwnAsyncThunk<any, { sceneId?: number; partScriptId?: number }>(
  'sound-module/download_file_zip',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/scene/zip/${req.partScriptId}`, {
      responseType: 'blob',
    });
    return data;
  },
);

export const downloadFileFullScriptZip = createMyOwnAsyncThunk<any, { scriptId?: number }>(
  'sound-module/download_file_full_script_zip',
  async (req) => {
    const { data } = await axiosInstance.get(`v1/scene/full-script-zip/${req.scriptId}`, {
      responseType: 'blob',
    });
    return data;
  },
);

export const generateTextToSpeechElevenlab = createMyOwnAsyncThunk<
  BaseRes<GenerateTextToSpeechRes>,
  GenerateTextToSpeechReq
>('sound-module/generate_text_to_speech', async (req) => {
  const { data } = await axiosInstance.post('v1/gen-file/tts-elevenlab', req);
  return data;
});

export const generateSpeechToSpeechElevenlab = createMyOwnAsyncThunk<
  BaseRes<GenerateSpeechToSpeechRes>,
  GenerateSpeechToSpeechReq
>('sound-module/generate_speech_to_speech', async (req) => {
  const payload = new FormData();

  for (const key in req) {
    const element = req[key as keyof typeof req];

    if (typeof element !== 'undefined') {
      payload.append(key, typeof element === 'number' || typeof element === 'boolean' ? element.toString() : element);
    }
  }

  const { data } = await axiosInstance.post('v1/gen-file/sts-elevenlab', payload);
  return data;
});

export const getHistoryGeneratedSpeechSynthesis = createMyOwnAsyncThunk<
  { data: BaseRes<HistoryGeneratedSpeechSynthesisRes[]>; typeApi: TypeApi },
  GetHistoryGeneratedSpeechSynthesisReq
>('sound-module/get_history_generated_speech_synthesis', async ({ typeApi, ...req }) => {
  const { data } = await axiosInstance.get(`v1/gen-file/get-all${generateRequestParams(req)}`);
  return { data, typeApi: typeApi! };
});

export const changeSelectedHistorySpeechSynthesis = createAction<HistoryGeneratedSpeechSynthesisRes | undefined>(
  'sound-module/change_selected_history_speech_synthesis',
);

export const resetResGenerateTextToSpeechElevenlab = createAction<undefined>(
  'sound-module/reset_res_generate_text_to_speech_elevenlab',
);

export const resetResGenerateSpeechToSpeechElevenlab = createAction<undefined>(
  'sound-module/reset_res_generate_speech_to_speech_elevenlab',
);

export const handleChangeValuesFormSettingSpeechSynthesis = createAction<ValuesFormSettingSpeechSynthesis>(
  'sound-module/handle_change_values_form_setting_speech_synthesis',
);
