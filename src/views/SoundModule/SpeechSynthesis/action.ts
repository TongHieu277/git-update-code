import { checkIsJson } from '@/utils';

export const getVideoUrlFromPathFile = (pathFile: string): { url: string }[] | undefined => {
  if (pathFile && checkIsJson(pathFile)) {
    return JSON.parse(pathFile).generated_audios;
  }

  return undefined;
};
