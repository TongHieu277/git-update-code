/* eslint-disable @typescript-eslint/no-explicit-any */
import { GenFileType } from '@/config/enum';
import type { BaseReq, BaseRes } from '..';

export type ModelElevenlabRes = {
  model_id: string;
  name: string;
  can_be_finetuned: boolean;
  can_do_text_to_speech: boolean;
  can_do_voice_conversion: boolean;
  can_use_style: boolean;
  can_use_speaker_boost: boolean;
  serves_pro_voices: boolean;
  token_cost_factor: number;
  description: string;
  requires_alpha_access: boolean;
  max_characters_request_free_user: number;
  max_characters_request_subscribed_user: number;
  maximum_text_length_per_request: number;
  languages: ILanguagesItem[];
  model_rates: IModel_rates;
  concurrency_group: string;
};

export type ILanguagesItem = {
  language_id: string;
  name: string;
};
export type IModel_rates = {
  character_cost_multiplier: number;
};

export type VoiceElevenlabRes = {
  voice_id: string;
  name: string;
  samples: null;
  category: string;
  fine_tuning: IFine_tuning;
  labels: ILabels;
  description: null;
  preview_url: string;
  available_for_tiers: any[];
  settings: null;
  sharing: null;
  high_quality_base_model_ids: string[];
  verified_languages: any[];
  safety_control: null;
  voice_verification: IVoice_verification;
  permission_on_resource: null;
  is_owner: boolean;
  is_legacy: boolean;
  is_mixed: boolean;
  created_at_unix: null;
};

export type IFine_tuning = {
  is_allowed_to_fine_tune: boolean;
  state: IState;
  verification_failures: any[];
  verification_attempts_count: number;
  manual_verification_requested: boolean;
  language: string;
  progress: IProgress;
  message: IMessage;
  dataset_duration_seconds: null;
  verification_attempts: null;
  slice_ids: null;
  manual_verification: null;
  max_verification_attempts: number;
  next_max_verification_attempts_reset_unix_ms: number;
};
export type IState = {
  eleven_multilingual_v2?: string;
  eleven_turbo_v2_5?: string;
  eleven_flash_v2_5?: string;
  eleven_v2_flash?: string;
  eleven_v2_5_flash?: string;
  eleven_turbo_v2?: string;
  eleven_flash_v2?: string;
  eleven_multilingual_sts_v2?: string;
};
export type IProgress = {
  eleven_flash_v2_5?: number;
  eleven_v2_flash?: number;
  eleven_flash_v2?: number;
  eleven_v2_5_flash?: number;
};
export type IMessage = {
  eleven_flash_v2_5?: string;
  eleven_v2_flash?: string;
  eleven_flash_v2?: string;
  eleven_v2_5_flash?: string;
  eleven_turbo_v2?: string;
  eleven_multilingual_v2?: string;
  eleven_turbo_v2_5?: string;
};
export type ILabels = {
  accent: string;
  description: string;
  age: string;
  gender: string;
  use_case: string;
};
export type IVoice_verification = {
  requires_verification: boolean;
  is_verified: boolean;
  verification_failures: any[];
  verification_attempts_count: number;
  language: null;
  verification_attempts: null;
};

export type GenerateTextToSpeechReq = {
  prompt: string;
  model: string;
  stability: number;
  similarityBoost: number;
  style: number;
  useSpeakerBoost: boolean;
  speed: number;
  removeBackgroundNoise?: boolean;
  voiceId?: string;
  duration?: number;
  promptInfluence?: string;
};

export type GenerateSpeechToSpeechReq = GenerateTextToSpeechReq & {
  file: File;
};

export type GenerateTextToSpeechRes = {
  height: number;
  width: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  userId: number;
  generationId: null;
  n: number;
  pathFile: string;
  status: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  contentType: number;
};

export type GenerateSpeechToSpeechRes = GenerateTextToSpeechRes;

export type SpeechSynthesisPathFileType = {
  generated_audios: { url: string; duration: number }[];
  status: string;
  data: {
    stability: number;
    similarityBoost: number;
    style: number;
    useSpeakerBoost: boolean;
    voiceId: string;
    model: string;
    prompt: string;
    speed: number;
  };
};

export type ValuesFormSettingSpeechSynthesis = {
  voiceId?: string;
  modelId?: string;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  useSpeakerBoost?: boolean;
  speed?: number;
  removeBackgroundNoise?: boolean;
  voiceId?: string;
  duration?: number;
  promptInfluence?: string;
  id?: number;
};

export type GetHistoryGeneratedSpeechSynthesisReq = BaseReq & {
  type: GenFileType;
};

export type HistoryGeneratedSpeechSynthesisRes = GenerateTextToSpeechRes;

export type BackgroundMusicRes = {
  id: number;
  name: string;
  author: string;
  url: string;
  coverUrl: string;
  duration: number;
};

export type SoundModuleInitialState = {
  pendingGetModelElevenlab?: boolean;
  pendingGetVoiceElevenlab?: boolean;
  pendingGenerateTextToSpeechElevenlab?: boolean;
  pendingGenerateSpeechToSpeechElevenlab?: boolean;
  pendingGenerateSpeechToSpeechElevenlab?: boolean;
  pendingGetHistoryGeneratedSpeechSynthesis?: boolean;
  pendingGetBackgroundMusic?: boolean;
  pendingDownloadZip?: boolean;
  pendingDownloadFullZip?: boolean;

  valuesFormSettingSpeechSynthesis?: ValuesFormSettingSpeechSynthesis;
  selectedHisstorySpeechSynthesis?: HistoryGeneratedSpeechSynthesisRes;

  resModelElevenlab?: BaseRes<ModelElevenlabRes[]>;
  resVoiceElevenlab?: BaseRes<VoiceElevenlabRes[]>;
  resGenerateTextToSpeechElevenlab?: GenerateTextToSpeechRes;
  resGenerateSpeechToSpeechElevenlab?: GenerateSpeechToSpeechRes;
  resHistoryGeneratedSpeechSynthesis?: BaseRes<HistoryGeneratedSpeechSynthesisRes[]>;
  resGetBackgroundMusic?: BaseRes<BackgroundMusicRes[]>;
};
