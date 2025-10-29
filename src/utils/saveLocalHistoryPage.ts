import { KEY_HISTORY_PAGE } from '@/config/constants';

export const saveLocalHistoryPage = (localPage: string): void => {
  if (localPage) {
    return window.localStorage.setItem(KEY_HISTORY_PAGE, localPage);
  }
};
