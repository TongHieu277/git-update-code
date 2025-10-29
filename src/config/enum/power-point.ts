export enum VerbosityOptions {
  Concise,
  Standard,
  TextHeavy,
}

export enum ToneOptions {
  default,
  casual,
  professional,
  funny,
  educational,
  sales_pitch,
}

export enum PresentationLength {
  Eight = 8,
  Twelve = 12,
}

export const convertVerbosityOptionsFromValueToName = (key: VerbosityOptions): string => {
  switch (key) {
    case VerbosityOptions.Concise:
      return 'concise';

    case VerbosityOptions.Standard:
      return 'standard';

    case VerbosityOptions.TextHeavy:
      return 'text-heavy';

    default:
      return '';
  }
};

export const convertPresentationLengthFromValueToText = (key: PresentationLength): string => {
  switch (key) {
    case PresentationLength.Eight:
      return 'Short';

    case PresentationLength.Twelve:
      return 'Informative';

    default:
      return '';
  }
};
