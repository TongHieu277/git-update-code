export enum TypeSetting {
  NAME_BOT = 'name',
  NAME_COMPANY = 'company',
  IMAGE_BOT = 'image-bot',
  SUB = 'sub',
  REMOVE_BG = 'remove-background',
  TITLE_BOX = 'box',
}

export enum TranitbotStatus {
  PROCESSING,
  TRAINED,
  ERROR,
}

export enum ChatTag {
  DEFAULT,
  NEED_TO_HANDLE,
  DONE,
}

export enum BotType {
  CHATBOT,
  PDF,
  BOT_WORKFLOW,
  GPT_ASSITANT
}

export const convertChatTagFromValueToName = (key: ChatTag): string => {
  switch (key) {
    case ChatTag.DEFAULT:
      return 'Chưa cần xử lý';
    case ChatTag.DONE:
      return 'Hoàn thành';
    case ChatTag.NEED_TO_HANDLE:
      return 'Cần xử lý gấp';

    default:
      return '';
  }
};
