import { createHash } from 'crypto';

import { KEY_CAKEAI_CHAT } from '@/config/constants';

export const generateContentBase64 = (str: string): string => {
  return Buffer.from(str, 'utf-8').toString('base64').replace(/\s+/g, '+');
};

export const generateSha256 = (str: string, chatId: number): string => {
  return createHash('sha256')
    .update(`${generateContentBase64(str)}${chatId}${KEY_CAKEAI_CHAT}`)
    .digest('hex');
};
