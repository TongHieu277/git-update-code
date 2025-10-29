/* eslint-disable @typescript-eslint/no-explicit-any */
import { GenFileType, TypeApi } from '@/config/enum';
import { BaseRes } from '..';
import { GeneratePromptToImageWithDallERes } from '../create-image';

export type GetAllMediaScriptReq = {
  page: number;
  typeApi: TypeApi;
};

export type GeneratePromptVideoKlingRes = {
  height: number;
  width: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  userId: number;
  generationId: number;
  n: number;
  pathFile: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
  data?: DataSocket;
};

export type DataSocket = {
  id: number;
  message: MessageSocket;
};

export type MessageSocket = {
  height: number;
  width: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  userId: number;
  generationId: number;
  n: number;
  pathFile: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
};

export type GeneratePromptVideoRunwayRes = GeneratePromptVideoKlingRes;

export type GeneratePromptVideoHailuoRes = GeneratePromptVideoKlingRes;

export type GeneratePromptVideoKlingReq = {
  imageUrl?: string;
  prompt?: string;
  duration?: number;
  ratio?: string;
  model?: string;
  mode?: string;
  type?: number;
  cfgScale?: number;
  negativePrompt?: string;
};

export type GeneratePromptVideoRunwayReq = GeneratePromptVideoKlingReq;

export type GeneratePromptVideoHailuoReq = {
  model: string;
  prompt: string;
  type: number;
  imageId: number;
  sourceImage?: number;
  sceneId?: number;
};

export type GetHistoryCreateVideoReq = {
  page: number;
  typeApi: TypeApi;
  type: GenFileType;
};

export type HistoryCreateVideoRes = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  width: number;
  height: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  pathFile?: string;
  userId: number;
  generationId: string;
  status: string;
  n: number;
  contentType: number;
};

export type HintsImageRes =
  | {
      name: string;
      prompt: string;
      firstFrameURL: string;
      endFrameURL: null;
      coverPageURL: string;
      resourceURL: null;
    }
  | {
      name: string;
      prompt: string;
      firstFrameURL: string;
      endFrameURL: string;
      coverPageURL: string;
      resourceURL: null;
    };

export type GetMediaScriptRes = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  title: string;
  description: string;
  categoryId: null;
  content: string | null;
  public: boolean;
  original: boolean;
  characterPrompt: string | null;
  scenePrompt: string | null;
  mixPrompt: string | null;
  userId: number;
  characterId: number | null;
  idea: string | null;
  user?: IUser;
  character: ICharacter | null;
  scenes?: IScenesItem[];
  thumbUrl?: string;
  videoUrl: null | string;
  parts: IPartsItem[];
};

export type IPartsItem = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  scriptId: number;
  content: string;
  thumbUrl: null;
  audioId: null;
  audio: null;
  scenes: IScenesItem[];
};

export type IUser = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
  email: string;
  phone: string;
  address: null;
  idOpenAi: null;
  isAccept: boolean;
  role: number;
  password: string;
  parentId: null;
  active: number;
  code: string;
  agentCode: null;
  note: null;
};

export type ICharacter = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  width: number;
  height: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  pathFile: string;
  userId: number;
  generationId: string;
  status: string;
  n: number;
  contentType: number;
};

export type MediaScriptCreateReq = {
  title?: string;
  description?: string;
  public?: boolean;
  original?: boolean;
};

export type UpdateMediaScriptReq = MediaScriptCreateReq & {
  content?: string;
  categoryId?: number;
  characterId?: number;
  scriptId?: number;
  idea?: string;
  voiceId?: string;
  voiceModel?: string;
  size?: string;
  backgroundMusic?: string;
};

export type UpdateSceneReq = {
  title?: string;
  content?: string;
  imagePrompt?: string;
  imageId?: number;
  videoPrompt?: string;
  videoId?: number;
  id?: number;
  checkType?: number;
  childImageId?: number;
  audioId?: number;
  ass?: string;
};

export type GenScenesByScriptReq = {
  scriptId?: number;
  numberScenes?: number;
  id?: number;
  content?: string;
  partScriptId?: number;
  prompt?: string;
};

export type GetGenScenesScriptRes = {
  title: string;
  content: string;
  scriptId: number;
  imagePrompt: string;
  imageId: number;
  videoPrompt: string;
  videoId: number;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  video: GeneratePromptVideoKlingRes;
  image: GeneratePromptToImageWithDallERes;
};

export type GetScenesByScriptRes = {
  characterSeed: number;
  scenes: IScenesItem[];
};
export type IScenesItem = GetGenScenesScriptRes;

export type ScriptIdReq = {
  scriptId: number;
};

export type GenStoryByWebsiteURLReq = {
  url: string;
  scriptId: number;
  style: string;
  prompt?: string;
};

export type GenMediaScriptFinalVideoRes = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  title: string;
  description: string;
  categoryId: null;
  content: string;
  public: boolean;
  original: boolean;
  characterPrompt: null;
  scenePrompt: null;
  mixPrompt: null;
  userId: number;
  characterId: null;
  idea: string;
  videoUrl: string;
  thumbUrl: string;
  character: null;
};

export type GenerateAudioAndSubtitleRes = {
  audio: IAudio;
  subTitle: ISubTitle;
};

export type IAudio = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  width: number;
  height: number;
  type: number;
  model: string;
  prompt: string;
  promptVi: string;
  pathFile: string;
  userId: number;
  generationId: null;
  status: string;
  n: number;
  contentType: number;
  sceneId: null;
};

export type ISubTitle = {
  content: string;
  duration: number;
};

export type GenerateAudioAndSubtitleReq = {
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
  scriptId?: number;
  partScriptId?: number;
};

export type GenerateStoryByIdeaRes = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  title: string;
  description: string;
  categoryId: null;
  content?: string;
  public: boolean;
  original: boolean;
  characterPrompt: null;
  scenePrompt: null;
  mixPrompt: null;
  userId: number;
  characterId: null;
  idea: string;
  videoUrl: null;
  thumbUrl: null;
  style: string;
  backgroundMusic: null;
  voiceId: null;
  voiceModel: null;
  size: null;
  audioId: null;
  ass: null;
  parts: IPartsItem[];
};

export type GenStoryByIdeaReq = {
  idea: string;
  scriptId: number;
  style: string;
};

export type CreateVideoInitState = {
  pendingGenerateVideoKling?: boolean;
  pendingUpload?: boolean;
  pendingGetHistoryVideo?: boolean;
  pendingGetMediaScript?: boolean;
  isLoadingMore?: boolean;
  pendingCreateMedia?: boolean;
  pendingGenerateIdea?: boolean;
  pedingGenCharacter?: boolean;
  pendingGenScenes?: boolean;
  pendingUpdateScene?: boolean;
  pendingGetScenes?: boolean;
  pendingGenPrompt?: boolean;
  pendingGetDetail?: boolean;
  pendingpUpdateMediaScript?: boolean;
  pendingGenMediaScriptFinalVideo?: boolean;
  pendingGenerateAudioAndSubtitleVideo?: boolean;
  loadingSocketVideo?: boolean;

  error?: boolean;

  responseGenerateImageToVideoKling?: GeneratePromptVideoKlingRes;
  responseGetVideoKling?: GeneratePromptVideoKlingRes;
  responseGenerateVideoRunway?: GeneratePromptVideoRunwayRes;
  responseGetVideoRunway?: GeneratePromptVideoRunwayRes;
  responseGetHistoryVideo?: BaseRes<HistoryCreateVideoRes[]>;
  responseGenerateVideoHailuo?: GeneratePromptVideoHailuoRes;
  responseGetVideoHailuo?: GeneratePromptVideoHailuoRes;
  resMediaCreateScript?: any;
  resUpdateMediaScript?: any;
  resGenerateIdea?: GenerateStoryByIdeaRes;
  resGenCharacter?: any;
  resGenScenes?: BaseRes<GetGenScenesScriptRes[]>;
  resGetScenesByScript?: GetScenesByScriptRes;
  resGenPromptByScene?: IScenesItem;
  resGetMediaScripts?: BaseRes<GetMediaScriptRes[]>;
  resGetDetailMedia?: GetMediaScriptRes;

  resGenMediaScriptFinalVideo?: GenMediaScriptFinalVideoRes;
  resGenerateAudioAndSubtitleVideo?: GenerateAudioAndSubtitleRes;
  resUpdateSceneInPart?: GeneratePromptToImageWithDallERes;
};
