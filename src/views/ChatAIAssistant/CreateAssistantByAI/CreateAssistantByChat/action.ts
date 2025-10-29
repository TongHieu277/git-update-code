import {
  PACKAGE_TYPE,
  TYPE_MODEL_CLAUDE,
  TYPE_MODEL_DEEPSEEK,
  TYPE_MODEL_GEMINI,
  TYPE_MODEL_GROK,
} from '@/config/constants';
import {
  ChatSource,
  convertTypeModelClaudeAIToName,
  convertTypeModelDeepSeekFromValueToName,
  convertTypeModelGeminiToName,
  convertTypeModelGPTToName,
  convertTypeModelGrokFromValueToName,
  TypeModelClaudeAI,
  TypeModelDeepSeek,
  TypeModelGemini,
  TypeModelGPT,
  TypeModelGrok,
} from '@/config/enum';

import cssModuleClasses from './CreateAssistantByChat.module.scss';

export const MESSAGE_DONE = '[DONE]';
export const MESSAGE_SEARCH_INTERNET = 'Search internet';
export const MESSAGE_CREATE_IMAGE = 'Create image';

const handleToggleDisplay = (isDisplay: boolean, classNameElement: string, classNameHiddenElement?: string): void => {
  const element: HTMLDivElement | null = document.querySelector(`div.${cssModuleClasses[classNameElement]}`);

  if (element) {
    if (isDisplay) {
      if (element.classList.contains(cssModuleClasses[classNameHiddenElement || classNameElement + '--hidden'])) {
        element.classList.remove(cssModuleClasses[classNameHiddenElement || classNameElement + '--hidden']);
      }
    } else {
      if (!element.classList.contains(cssModuleClasses[classNameHiddenElement || classNameElement + '--hidden'])) {
        element.classList.add(cssModuleClasses[classNameHiddenElement || classNameElement + '--hidden']);
      }
    }
  }
};

export const handleToggleDisplayTitleMayIHelpYou = (isDisplay: boolean): void => {
  handleToggleDisplay(isDisplay, 'chat-body__title-may-i-help-you');
};

export const handleToggleDisplayHistoryConversation = (isDisplay: boolean): void => {
  handleToggleDisplay(isDisplay, 'chat-body__history-conversation');
};

export const handleToggleDisplaySuggestionPrompt = (isDisplay: boolean): void => {
  handleToggleDisplay(isDisplay, 'chat-body__suggestion-prompt');
};

export const handleToggleDisabledBtnSendMessage = (isDisabled: boolean): void => {
  const btnSendPrompt = document.querySelector(`div.${cssModuleClasses['input-typing__icon-send']}`);

  if (btnSendPrompt) {
    if (isDisabled) {
      if (btnSendPrompt.classList.contains(cssModuleClasses['input-typing__icon-send--active'])) {
        btnSendPrompt.classList.remove(cssModuleClasses['input-typing__icon-send--active']);
      }

      if (!btnSendPrompt.classList.contains(cssModuleClasses['input-typing__icon-send--disabled'])) {
        btnSendPrompt.classList.add(cssModuleClasses['input-typing__icon-send--disabled']);
      }
    } else {
      if (btnSendPrompt.classList.contains(cssModuleClasses['input-typing__icon-send--disabled'])) {
        btnSendPrompt.classList.remove(cssModuleClasses['input-typing__icon-send--disabled']);
      }

      if (!btnSendPrompt.classList.contains(cssModuleClasses['input-typing__icon-send--active'])) {
        btnSendPrompt.classList.add(cssModuleClasses['input-typing__icon-send--active']);
      }
    }
  }
};

export const getModelChatWithAssistant = (chatSource: ChatSource): string | undefined => {
  switch (chatSource) {
    case ChatSource.GPT:
      const localStoragePackageType = window.localStorage.getItem(PACKAGE_TYPE);
      return convertTypeModelGPTToName(
        localStoragePackageType ? Number(localStoragePackageType) : TypeModelGPT.CHAT_GPT_4O_MINI,
      );

    case ChatSource.GEMINI:
      const localStorageModelGemini = window.localStorage.getItem(TYPE_MODEL_GEMINI);
      return convertTypeModelGeminiToName(
        localStorageModelGemini ? Number(localStorageModelGemini) : TypeModelGemini.GEMINI_2_0_FLASH,
      );

    case ChatSource.CLAUDE:
      const localStorageModelClaude = window.localStorage.getItem(TYPE_MODEL_CLAUDE);
      return convertTypeModelClaudeAIToName(
        localStorageModelClaude ? Number(localStorageModelClaude) : TypeModelClaudeAI.CLAUDE_3_HAIKU,
      );

    case ChatSource.GROK:
      const localStorageModelGrok = window.localStorage.getItem(TYPE_MODEL_GROK);
      return convertTypeModelGrokFromValueToName(
        localStorageModelGrok ? Number(localStorageModelGrok) : TypeModelGrok.GROK_2,
      );

    case ChatSource.DEEPSEEK:
      const localStorageModelDeepSeek = window.localStorage.getItem(TYPE_MODEL_DEEPSEEK);
      return convertTypeModelDeepSeekFromValueToName(
        localStorageModelDeepSeek ? Number(localStorageModelDeepSeek) : TypeModelDeepSeek.DEEPSEEK_CHAT,
      );

    default:
      return undefined;
  }
};
