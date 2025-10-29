export enum PackageType {
  PACKAGE_FREE = 1,
  PACKAGE_ENTERPRISE,
  PACKAGE_LUXURY,
  PACKAGE_PRO,
  PACKAGE_PLUS,
}

export enum PackageTypeLicense {
  EXPERIMENT,
  ONE_YEAR,
  ONE_MONTH,
  FIFTEEN_MONTH,
  THREE_MONTH,
  SIX_MONTH,
  ONE_WEEK,
  THREE_DAYS,
}

export enum TypeWalletMetaMark {
  ERROR,
  SUCCESS,
}

export enum TypeModelGPT {
  CHAT_GPT_4O_MINI,
  CHAT_GPT_4O,
  CHAT_GPT_4_1,
  CHAT_GPT_5,
  // CHAT_GPT_O1_MINI,
  CHAT_GPT_O3_MINI,
  CHAT_GPT_O4_MINI,
  CHAT_GPT_O3,
  CHAT_GPT_O1,
  CHAT_GPT_O3_PRO,
  // CHAT_GPT_O1_PRO,
}

export enum TypeModelGemini {
  GEMINI_2_0_FLASH,
  GEMINI_2_0_FLASH_LITE,
  GEMINI_2_5_PRO,
  GEMINI_2_5_FLASH,
}

export enum TypeModelClaudeAI {
  CLAUDE_3_HAIKU,
  CLAUDE_35_SONNET,
  CLAUDE_37_SONNET,
}

export enum TypeModelGrok {
  GROK_2,
  GROK_2_VISION,
  GROK_4,
}

export enum TypeModelDeepSeek {
  DEEPSEEK_CHAT,
  DEEPSEEK_REASONER,
}

export const convertTypeModelGPTToName = (key: number): string => {
  switch (key) {
    case TypeModelGPT.CHAT_GPT_5:
      return 'gpt-5';

    case TypeModelGPT.CHAT_GPT_4O_MINI:
      return 'gpt-4o-mini';

    case TypeModelGPT.CHAT_GPT_4O:
      return 'gpt-4o';

    case TypeModelGPT.CHAT_GPT_4_1:
      return 'gpt-4.1';

    case TypeModelGPT.CHAT_GPT_O1:
      return 'o1';

    case TypeModelGPT.CHAT_GPT_O3:
      return 'o3';

    case TypeModelGPT.CHAT_GPT_O3_MINI:
      return 'o3-mini';

    case TypeModelGPT.CHAT_GPT_O3_PRO:
      return 'o3-pro';

    case TypeModelGPT.CHAT_GPT_O4_MINI:
      return 'o4-mini';

    default:
      return '';
  }
};

export const convertTypeModelGPTToText = (key?: number): string => {
  switch (key) {
    case TypeModelGPT.CHAT_GPT_5:
      return 'GPT 5';

    case TypeModelGPT.CHAT_GPT_4O_MINI:
      return 'GPT 4o mini';

    case TypeModelGPT.CHAT_GPT_4O:
      return 'GPT 4o';

    case TypeModelGPT.CHAT_GPT_4_1:
      return 'GPT 4.1';

    case TypeModelGPT.CHAT_GPT_O1:
      return 'GPT o1';

    // case TypeModelGPT.CHAT_GPT_O1_MINI:
    //   return 'ChatGPT o1 Mini';

    // case TypeModelGPT.CHAT_GPT_O1_PRO:
    //   return 'ChatGPT o1 Pro';

    case TypeModelGPT.CHAT_GPT_O3:
      return 'GPT o3';

    case TypeModelGPT.CHAT_GPT_O3_MINI:
      return 'GPT o3 Mini';

    case TypeModelGPT.CHAT_GPT_O3_PRO:
      return 'GPT o3 Pro';

    case TypeModelGPT.CHAT_GPT_O4_MINI:
      return 'GPT o4 Mini';

    default:
      return '';
  }
};

export const convertTypeModelGPTToSubTitle = (key: number): string => {
  switch (key) {
    case TypeModelGPT.CHAT_GPT_4O_MINI:
      return 'Nhanh hơn cho công việc hàng ngày';

    case TypeModelGPT.CHAT_GPT_4O:
      return 'Hữu ích cho hầu hết các nhiệm vụ';

    default:
      return '';
  }
};

export const convertTypeModelGeminiToName = (key: number): string => {
  switch (key) {
    case TypeModelGemini.GEMINI_2_0_FLASH:
      return 'gemini-2.0-flash-001';

    case TypeModelGemini.GEMINI_2_0_FLASH_LITE:
      return 'gemini-2.0-flash-lite-001';

    case TypeModelGemini.GEMINI_2_5_FLASH:
      return 'gemini-2.5-flash';

    case TypeModelGemini.GEMINI_2_5_PRO:
      return 'gemini-2.5-pro';

    default:
      return '';
  }
};

export const convertTypeModelGeminiToText = (key?: number): string => {
  switch (key) {
    case TypeModelGemini.GEMINI_2_0_FLASH:
      return 'Gemini 2.0 Flash';

    case TypeModelGemini.GEMINI_2_0_FLASH_LITE:
      return 'Gemini 2.0 Flash Lite';

    case TypeModelGemini.GEMINI_2_5_FLASH:
      return 'gemini-2.5-flash';

    case TypeModelGemini.GEMINI_2_5_PRO:
      return 'Gemini 2.5 Pro';

    default:
      return '';
  }
};

export const convertTypeModelGeminiToSubTitle = (key: number): string => {
  switch (key) {
    case TypeModelGemini.GEMINI_2_0_FLASH:
      return 'with 2.0 Flash';

    case TypeModelGemini.GEMINI_2_0_FLASH_LITE:
      return 'with 2.0 Flash Lite';

    default:
      return '';
  }
};

export const convertTypeModelClaudeAIToName = (key: number): string => {
  switch (key) {
    case TypeModelClaudeAI.CLAUDE_3_HAIKU:
      return 'claude-3-haiku-20240307';

    case TypeModelClaudeAI.CLAUDE_35_SONNET:
      return 'claude-3-5-sonnet-20241022';

    case TypeModelClaudeAI.CLAUDE_37_SONNET:
      return 'claude-3-7-sonnet-20250219';

    default:
      return '';
  }
};

export const convertTypeModelClaudeAIToText = (key?: number): string => {
  switch (key) {
    case TypeModelClaudeAI.CLAUDE_3_HAIKU:
      return 'Claude 3 Haiku';

    case TypeModelClaudeAI.CLAUDE_35_SONNET:
      return 'Claude 35 Sonnet';

    case TypeModelClaudeAI.CLAUDE_37_SONNET:
      return 'Claude 37 Sonnet';

    default:
      return '';
  }
};

export const convertTypeModelClaudeAIToSubTitle = (key: number): string => {
  switch (key) {
    case TypeModelClaudeAI.CLAUDE_3_HAIKU:
      return 'with 3 Haiku';

    case TypeModelClaudeAI.CLAUDE_35_SONNET:
      return 'with 3.5 Sonnet';

    case TypeModelClaudeAI.CLAUDE_37_SONNET:
      return 'with 3.7 Sonnet';

    default:
      return '';
  }
};

export const convertTypeModelGrokFromValueToName = (key: TypeModelGrok): string => {
  switch (key) {
    case TypeModelGrok.GROK_2:
      return 'grok-2-1212';

    case TypeModelGrok.GROK_2_VISION:
      return 'grok-2-vision-1212';

    case TypeModelGrok.GROK_4:
      return 'grok-4';

    default:
      return '';
  }
};

export const convertTypeModelGrokFromValueToText = (key?: TypeModelGrok): string => {
  switch (key) {
    case TypeModelGrok.GROK_2:
      return 'Grok 2';

    case TypeModelGrok.GROK_2_VISION:
      return 'Grok 2 vision';

    case TypeModelGrok.GROK_4:
      return 'Grok 4';

    default:
      return '';
  }
};

export const convertTypeModelGrokFromValueToSubTitle = (key: TypeModelGrok): string => {
  switch (key) {
    case TypeModelGrok.GROK_2:
      return 'Our latest text model supporting structured outputs, with improved efficiency, speed and capabilities.';

    case TypeModelGrok.GROK_2_VISION:
      return 'Our latest image understanding model with increased context window that can process a wide variety of visual information, including documents, diagrams, charts, screenshots, and photographs.';

    default:
      return '';
  }
};

export const convertTypeModelDeepSeekFromValueToName = (key: TypeModelDeepSeek): string => {
  switch (key) {
    case TypeModelDeepSeek.DEEPSEEK_CHAT:
      return 'deepseek-chat';

    case TypeModelDeepSeek.DEEPSEEK_REASONER:
      return 'deepseek-reasoner';

    default:
      return '';
  }
};

export const convertTypeModelDeepSeekFromValueToText = (key?: TypeModelDeepSeek): string => {
  switch (key) {
    case TypeModelDeepSeek.DEEPSEEK_CHAT:
      return 'DeepSeek V3';

    case TypeModelDeepSeek.DEEPSEEK_REASONER:
      return 'DeepSeek R1';

    default:
      return '';
  }
};

export const convertTypeModelDeepSeekFromValueToSubTitle = (key: TypeModelDeepSeek): string => {
  switch (key) {
    case TypeModelDeepSeek.DEEPSEEK_CHAT:
      return 'DeepSeek V3';

    case TypeModelDeepSeek.DEEPSEEK_REASONER:
      return 'DeepSeek R1';

    default:
      return '';
  }
};

export const convertPackageTypeToName = (key?: number) => {
  switch (key) {
    case PackageType.PACKAGE_FREE:
      return 'Free plan';
    case PackageType.PACKAGE_ENTERPRISE:
      return 'GuruAi Enterprise Package';
    case PackageType.PACKAGE_LUXURY:
      return 'GuruAi Luxury Package';
    case PackageType.PACKAGE_PRO:
      return 'GuruAi Pro Package';
    default:
      return '';
  }
};

export const convertOrderPackageTypeLicense = (key: number): string => {
  switch (key) {
    case PackageTypeLicense.EXPERIMENT:
      return 'Gói thử nghiệm';

    case PackageTypeLicense.ONE_MONTH:
      return 'Gói 1 tháng';

    case PackageTypeLicense.ONE_YEAR:
      return 'Gói 1 năm';

    case PackageTypeLicense.FIFTEEN_MONTH:
      return 'Gói 15 tháng';

    case PackageTypeLicense.THREE_MONTH:
      return 'Gói 3 tháng';

    case PackageTypeLicense.SIX_MONTH:
      return 'Gói 6 tháng';
    case PackageTypeLicense.ONE_WEEK:
      return 'Gói 1 tuần';
    case PackageTypeLicense.THREE_DAYS:
      return 'Gói 3 ngày';

    default:
      return '';
  }
};
