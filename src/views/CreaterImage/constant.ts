export const MODEL_CREATE_IMAGE = {
  DALL_E: {
    MODEL_DALL_E_2: 'dall-e-2',
    MODEL_DALL_E_3: 'dall-e-3',
  },
  GPT_IMAGE: {
    GPT_IMAGE_1: 'gpt-image-1',
  },
  FLUX_KONTEXT: {
    FLUX_1_KONTEXT: 'flux.1-kontext'
  }
};

export const KEY_TABS_CREATE_IMAGE = 'KEY_TABS_CREATE_IMAGE';
export const KEY_TABS_HISTORY_CREATE_IMAGE = 'KEY_TABS_HISTORY_CREATE_IMAGE';

export const SIZE_CREATE_IMAGE = {
  DALL_E: [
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
  GPT_IMAGE: [
    {
      value: '1024x1024',
      model: [MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1],
    },
    {
      value: '1792x1024',
      model: [MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1],
    },
    {
      value: '1024x1792',
      model: [MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1],
    },
  ],
  FLUX_KONTEXT: [
    {
      value: '1024x1024',
      model: [MODEL_CREATE_IMAGE.FLUX_KONTEXT.FLUX_1_KONTEXT],
    },
    {
      value: '1792x1024',
      model: [MODEL_CREATE_IMAGE.FLUX_KONTEXT.FLUX_1_KONTEXT],
    },
    {
      value: '1024x1792',
      model: [MODEL_CREATE_IMAGE.FLUX_KONTEXT.FLUX_1_KONTEXT],
    },
  ],
  LEONARDO: ['512x512', '768x768', '768x512', '512x768', '512x1024', '768x1024', '1024x768', '1024x1024'],
};
