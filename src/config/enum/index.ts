export * from './category-prompt';
export * from './create-image';
export * from './gender';
export * from './order';
export * from './package.enum';
export * from './packagetype';
export * from './prompt';
export * from './public-data';
export * from './smart-flow';
export * from './speech-synthesis';

export enum TypeApi {
  GET_NEW,
  GET_MORE,
  CHAT,
  TRANSLATE,
}

export enum ChatSource {
  GPT,
  CLAUDE,
  GEMINI,
  KILA,
  FACEBOOK,
  ZALO,
  GROK,
  ASSISTANT,
  PROMPT_WORKFLOW,
  DEEPSEEK,
}

export enum TypeRoleString {
  USER = 'user',
  SYSTEM = 'system',
  ASSISTANT = 'assistant',
}

export enum ContentType {
  TEXT,
  IMAGES,
  FILE,
}

export enum RoleChatConversation {
  ROLE_ASSISTANT,
  ROLE_USER,
  ROLE_SYSTEM,
}

export enum TypeSongATime {
  TWO_SONG = '2',
  FOUR_SONG = '4',
}

export enum UserChatType {
  BOT,
  USER,
  MESSAGE_START,
}

export enum TypeChatBotAI {
  ChatBotRegular,
  ChatBotPdf,
}

export enum BlockStatusOrder {
  PENDING,
  ALLOW,
  REJECT,
}

export enum RoleTypeUser {
  USER,
  ADMIN,
  AGENCY,
}

export enum TypeChangeValueAddUpload {
  NAME_BOT = 'name',
  NAME_COMPANY = 'company',
  IMAGE_BOT = 'image-bot',
  SUB = 'sub',
  REMOVE_BG = 'remove-background',
  TITLE_BOX = 'box',
}

export enum BlogViewPage {
  ViewPage,
}

export enum WorkSpaceType {
  Community,
  Personal,
}

export enum FeedBackType {
  NO_FEEDBACK,
  LIKE,
  DISLIKE,
}

export enum ChatAIType {
  CHAT_ALL_IN_ONE,
  WORK_SPACE,
}

export const convertRoleChatConversationFromValueToName = (key: RoleChatConversation): string | undefined => {
  switch (key) {
    case RoleChatConversation.ROLE_ASSISTANT:
      return 'assistant';

    case RoleChatConversation.ROLE_USER:
      return 'user';

    case RoleChatConversation.ROLE_SYSTEM:
      return 'system';

    default:
      return undefined;
  }
};

export const convertRoleTypeUserFromValueToText = (key: number): string => {
  switch (key) {
    case RoleTypeUser.USER:
      return 'Người dùng';

    case RoleTypeUser.ADMIN:
      return 'Admin';

    case RoleTypeUser.AGENCY:
      return 'Đại lý';

    default:
      return '';
  }
};
