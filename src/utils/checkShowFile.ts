const extensions = [
  // Document & audio
  '.pdf',
  '.doc',
  '.docx',
  '.ogg',
  // Video
  '.mp4',
  '.mpeg',
  '.mov',
  '.avi',
  '.x-flv',
  '.mpg',
  '.webm',
  '.wmv',
  '.3gpp',
];

export const isSupportedFile = (mediaUrl?: string): boolean => {
  if (mediaUrl) {
    return extensions.some((ext) => mediaUrl.toLowerCase().endsWith(ext));
  }
  return false;
};
