export enum ModeVideo {
  StandardMode,
  ProfessionalMode,
}

export enum ModeDuration {
  Five = 5,
  Ten = 10,
}

export enum TypeCreateVideo {
  TextToVideo,
  ImageToVideo,
}

export enum TypeScriptVideo {
  IDEA,
  SCRIPT,
}

export enum GenIdeaStyle {
  Hype,
  Sales,
  Storytime,
  Announcement,
  Inspirational,
  Random_Facts,
}

export const convertModeVideoFromValueToName = (key: ModeVideo): string => {
  switch (key) {
    case ModeVideo.StandardMode:
      return 'text_standard_mode';

    case ModeVideo.ProfessionalMode:
      return 'text_pofessional_mode';

    default:
      return '';
  }
};

export const convertModeVideoFromValueToText = (key: ModeVideo): string => {
  switch (key) {
    case ModeVideo.StandardMode:
      return 'std';

    case ModeVideo.ProfessionalMode:
      return 'pro';

    default:
      return '';
  }
};

export const convertGenIdeaStyleFromValueToName = (genIdeaStyle: GenIdeaStyle): string | undefined => {
  switch (genIdeaStyle) {
    case GenIdeaStyle.Hype:
      return 'Hype';

    case GenIdeaStyle.Sales:
      return 'Sales';

    case GenIdeaStyle.Storytime:
      return 'Storytime';

    case GenIdeaStyle.Announcement:
      return 'Announcement';

    case GenIdeaStyle.Inspirational:
      return 'Inspirational';

    case GenIdeaStyle.Random_Facts:
      return 'Random Facts';

    default:
      return undefined;
  }
};

export const convertGenIdeaStyleFromValueToText = (genIdeaStyle: GenIdeaStyle): string | undefined => {
  switch (genIdeaStyle) {
    case GenIdeaStyle.Hype:
      return 'Kích thích, gây chú ý';

    case GenIdeaStyle.Sales:
      return 'Bán hàng';

    case GenIdeaStyle.Storytime:
      return 'Kể chuyện';

    case GenIdeaStyle.Announcement:
      return 'Thông báo';

    case GenIdeaStyle.Inspirational:
      return 'Truyền cảm hứng';

    case GenIdeaStyle.Random_Facts:
      return 'Sự thật ngẫu nhiên';

    default:
      return undefined;
  }
};
