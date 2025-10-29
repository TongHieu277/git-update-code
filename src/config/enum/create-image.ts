export enum ImageType {
  GetImage,
  GetChildImage,
}

export enum ImageStatus {
  PROCESS,
  COMPLETE,
  FAILED,
}

export enum ContentTypeImageMiddjourney {
  SINGLE,
  GROUP,
}

export const convertImageStatusFromValueToName = (key: ImageStatus): string => {
  switch (key) {
    case ImageStatus.COMPLETE:
      return 'COMPLETE';

    case ImageStatus.PROCESS:
      return 'PROCESS';

    case ImageStatus.FAILED:
      return 'FAILED';

    default:
      return '';
  }
};

export enum StatusGenerateImage {
  PENDING,
  COMPLETE,
  FAILED,
}

export const convertStatusGenerateImageFromValueToName = (key: number): string => {
  switch (key) {
    case StatusGenerateImage.PENDING:
      return 'PENDING';

    case StatusGenerateImage.COMPLETE:
      return 'COMPLETE';

    case StatusGenerateImage.FAILED:
      return 'FAILED';

    default:
      return '';
  }
};
