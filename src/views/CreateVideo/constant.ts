export const MODEL_CREATE_IMAGE = {
  DALL_E: {
    MODEL_DALL_E_2: 'dall-e-2',
    MODEL_DALL_E_3: 'dall-e-3',
  },
};

export const MODEL_CREATE_VIDEO = {
  KLING_AI: {
    MODEL_KLING_V1: 'kling-v1',
    MODEL_KLING_V1_5: 'kling-v1-5',
    MODEL_KLING_V1_6: 'kling-v1-6',
  },
  RUNWAY: {
    MODEL_GEN3A_TURBO: 'gen3a_turbo',
  },
  HAILUO_AI: {
    TEXT_TO_VIDEO: {
      MODEL_T2V_01_Director: 'T2V-01-Director',
      MODEL_T2V_01: 'T2V-01',
    },
    IMAGE_TO_VIDEO: {
      MODEL_I2V_01_Director: 'I2V-01-Director',
      MODEL_I2V_01: 'I2V-01',
      MODEL_I2V_01_live: 'I2V-01-live',
    },
  },
};

export const KEY_TABS_CREATE_IMAGE = 'KEY_TABS_CREATE_IMAGE';
export const KEY_TABS_HISTORY_CREATE_IMAGE = 'KEY_TABS_HISTORY_CREATE_IMAGE';

export const KEY_TABS_TEXT_TO_VIDEO = 'KEY_TABS_TEXT_TO_VIDEO';
export const KEY_TABS_IMAGE_TO_VIDEO = 'KEY_TABS_IMAGE_TO_VIDEO';

export const SIZE_CREATE_IMAGE = {
  DALL_E: [
    // {
    //   value: '256x256',
    //   model: [MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2],
    // },
    // {
    //   value: '512x512',
    //   model: [MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2],
    // },
    {
      value: '1024x1024',
      model: [MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2, MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_3],
    },
    {
      value: '1792x1024',
      model: [MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_3],
    },
    {
      value: '1024x1792',
      model: [MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_3],
    },
  ],
  LEONARDO: ['512x512', '768x768', '768x512', '512x768', '512x1024', '768x1024', '1024x768', '1024x1024'],
};

export const SIZE_CREATE_VIDEO = {
  RATIO_KLING: [
    {
      value: '1280x720',
      text_ratio: '16:9',
    },
    {
      value: '720x1280',
      text_ratio: '9:16',
    },
    {
      value: '960x960',
      text_ratio: '1:1',
    },
  ],
  RATIO_RUNWAY: [
    {
      value: '1280x768',
      text_ratio: '1280:768',
    },
    {
      value: '768x1280',
      text_ratio: '768:1280',
    },
  ],
  // LEONARDO: ['512x512', '768x768', '768x512', '512x768', '512x1024', '768x1024', '1024x768', '1024x1024'],
};
