import { KEY_LANGUAGE, LANGUAGE_VI } from '@/config/constants';

const getLanguage = (): string => {
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem(KEY_LANGUAGE) || LANGUAGE_VI;
  }

  return LANGUAGE_VI;
};

export default getLanguage;
