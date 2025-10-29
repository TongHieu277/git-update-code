import { checkIsJson } from '@/utils';

export const getImageUrlFromPathFile = (pathFile: string): { url: string; thumb: string; id: number }[] | undefined => {
  if (pathFile && checkIsJson(pathFile)) {
    return JSON.parse(pathFile).generated_images;
  }

  return undefined;
};
