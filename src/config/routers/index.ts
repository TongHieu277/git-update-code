export const PUBLIC_ROUTERS = {
  LOGIN: {
    INDEX: '/login',
  },
  REGISTER: {
    INDEX: '/register',
  },
  FORGOT_PASSWORD: {
    INDEX: '/forgot-password',
  },
  RESET_PASSWORD: {
    INDEX: '/reset-password',
  },
  COMMING_SOON: {
    INDEX: '/coming-soon',
  },
  TERMS_OF_USE: {
    INDEX: '/terms-of-use',
  },
  PRIVACY_POLICY: {
    INDEX: '/privacy-policy',
  },
} as const;

export const PRIVATE_ROUTERS = {
  HOME: {
    INDEX: '/',
  },

  HISTORY: {
    INDEX: '/all-history',
    ALL_HISTORY_CHAT: '/all-history-chat',
  },

  BLOG: {
    INDEX: '/blog-page',
  },

  PAYMENT: {
    INDEX: '/payment',
  },

  AFFILIATE: {
    INDEX: '/affiliate',
  },

  COMMENT: {
    INDEX: '/comment',
  },

  // TERMS_OF_USE: {
  //   INDEX: '/terms-of-use',
  // },

  // PRIVACY_POLICY: {
  //   INDEX: '/privacy-policy',
  // },

  LABS: {
    INDEX: '/labs',
    VIDEO_PODCAST: '/video-podcast',
    INTERACTIVE_AVATAR: '/interactive-avatar',
    URL_TO_VIDEO: '/url-to-video',
    INSTANT_HIGHLIGHTS: '/instant-highlights',

    VIDEO_FROM_SCRIPT: {
      INDEX: '/video-from-script',
      GENERATE: '/generate',
      VIDEO_DETAIL: '/video-detail',
    },
  },

  MANAGER: {
    INDEX: '/manager',
    CREATE_MANAGER: '/create-manager',
  },

  CREATE_IMAGE: {
    CREATE_IMAGE_NEW: '/create-image-new',
    CREATE_IMAGE_WITH_DALL_E: {
      INDEX: '/create-image-with-dall-e',
    },
    CREATE_IMAGE_WITH_LEONARDO: {
      INDEX: '/create-image-all-art-gen',
    },
    CREATE_IMAGE_WITH_MID_JOURNEY: {
      INDEX: '/create-image-with-midjourney',
    },
    REMOVE_BACKGROUND: {
      INDEX: '/remove-background',
    },
    GPT_IMAGE: {
      INDEX: '/create-image-with-gpt-image',
    },
    POWER_POINT: {
      INDEX: '/powerpoint',
      CREATE_SLIDE: '/create-slides',
    },
  },

  CREATE_VIDEO: {
    INDEX: '/create-video',

    CREATE_VIDEO_WITH_KLING: {
      INDEX: '/create-video-with-kling',
    },
    CREATE_VIDEO_WITH_RUNWAY: {
      INDEX: '/create-video-with-runway',
    },
    CREATE_VIDEO_WITH_HAILUO: {
      INDEX: '/create-video-with-hailuo',
    },
    LIST_VIDEO_SCRIPT: {
      INDEX: '/list-video-script',
      CREATE_VIDEO: '/create-video-from-script',
    },
  },

  CHAT_WITH_ASSISTANT: {
    INDEX: '/chat-with-assistant',
    CHAT_WITH_CHATGPT: '/chat-all-in-one',
    CHAT_WITH_GEMINI: '/chat-with-gemini',
    CHAT_WITH_CLAUDE_AI: '/chat-with-claude-ai',
    // CHAT_WITH_MEET_AI: '/chat-with-meet-ai',
    SMART_PDF_ASSISTANT: '/smart-pdf-assistant',
    CHAT_WITH_GROK: '/chat-with-grok',
    CHAT_WITH_DEEP_SEEK: '/chat-with-deepseek',
    SMART_ASSISTANT: '/smart-assistant',
    SMART_ASSISTANT_BY_AI: '/smart-assistant-by-ai',
    SMART_ASSISTANT_IMAGE: '/smart-assistant-image',
    CHAT_WITH_MANGA: '/chat-with-manga',
  },

  WORK_SPACE: {
    INDEX: '/workspace',
    WORK_SPACE_PERSONAL: '/personal-workspace',
    WORK_SPACE_COMMUNITY: '/community-workspace',
    WORK_SPACE_SETUP: '/setup-workspace',
    WORK_SPACE_DASHBOARD: '/dashboard-workspace',
    WORK_SPACE_DEPARTMENT: '/department-workspace',
    CREATE_ASSISTANT_REPORT_WORKSPACE: '/create-assistant-report-workspace',
  },

  CHAT_BOT_AI: {
    INDEX: '/train-bot',
  },

  CHAT_BOT_AI_V2: {
    INDEX: '/train-botv2',
    CHAT_BOT: '/chat-bot',
  },

  CHAT_BOT_AI_NEW: {
    INDEX: '/chat-bot/bot-management',
  },

  MENU: {
    DISCOVER: {
      INDEX: '/discover',
    },
    NOTIFICATION: '/notification',
    COURCES: '/cources',
  },

  ACCOUNT: {
    // SETTING: '/settings',
    PERSONAL_INFORMATION: '/personal-information',
    MANAGE_USER: '/manage-user',
    MANAGE_ORDER: '/manage-order',
    // REFERRALS: '/referrals',
  },

  SELECT_PROFESSION: {
    INDEX: '/select-profession',
  },

  SMART_WORKFLOW: {
    INDEX: '/smart-workflow',
    DETAIL: '/smart-workflow-detail',
  },

  SOUND_MODULE: {
    SPEECH_SYNTHESIS: {
      INDEX: '/speech-synthesis',
      TEXT_TO_SPEECH: '/text-to-speech',
      SPEECH_TO_SPEECH: '/speech-to-speech',
    },

    SOUND_EFFECTS: {
      INDEX: '/sound-effects',
      EXPLORE: {
        INDEX: '/explore',
      },
      GENRATE: {
        INDEX: '/generate',
      },
      HISTORY: {
        INDEX: '/history',
      },
    },
  },
} as const;
