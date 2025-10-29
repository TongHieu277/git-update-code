import type { TablePaginationConfig } from 'antd';

export const COLOR_PRIMARY = 'rgba(18, 160, 13, 1)';

export const KEY_ACCESS_TOKEN = 'S0VZX0FDQ0VTU19UT0VLTg';
export const KEY_AUTH_INFOMATION = 'S0VZX0FVVEhfSU5GT01BVElPTg';
export const KEY_TOGGLE_SIDEBAR = 'S0VZX1RPR0dMRV9TSURFQkFS';
export const KEY_SEED_PHRASE = 'YourKeySeedPhraseHere';
export const KEY_LANGUAGE = 'S0VZX0xBTkdVQUdF';
export const KEY_PACKAGE_TYPE = 'S0VZX1BBQ0tBR0VfVFlQRQ';
export const KEY_ID_MESSAGE_SOCKET = 'S0VZX0lEX01FU1NBR0VfU09DS0VUIA';
export const KEY_CONFIRM_EMAIL_CHAT_BOT = 'KEY_CONFIRM_EMAIL_CHAT_BOT';
export const KEY_AGENT_CODE = 'AGENT-CODE';
export const KEY_SHOW_CHAT_SECTION = 'showChat';
export const KEY_SHOW_IMAGE_CREATION = 'showCreateImage';
export const KEY_SHOW_ASSISTANT_SECTION = 'showAssistant';

export const LANGUAGE_VI = 'vi';
export const LANGUAGE_EN = 'en';
export const KEY_FORM_IMAGE = 'image';
export const TYPE_ADT = 'ADT';
export const TYPE_CHD = 'CHD';
export const TYPE_INF = 'INF';

export const CHAT_GPT_4 = 'gpt-4';
export const CHAT_GPT_3_5 = 'gpt-3.5-turbo-16k';

export const TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH = 'DD/MM/YYYY';
export const TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH_01 = 'DD/MM';
export const TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_01 = 'DD/MM/YYYY HH:mm:ss';
export const TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_02 = 'HH:mm:ss DD/MM/YYYY';
export const TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_03 = 'DD/MM/YYYY HH:mm';
export const TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04 = 'YYYY-MM-DD HH:mm:ss';
export const TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_05 = 'YYYY_MM_DD_HHmmss';
export const TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_06 = 'YYYY_MM_DD_HH_mm_ss';
export const TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07 = 'HH:mm DD/MM/YYYY';
export const TYPE_FORMAT_TIME_ASIA_HO_CHI_MINH = 'HH:mm:ss';
export const TYPE_FORMAT_TIME_ASIA_HO_CHI_MINH_01 = 'HH:mm';
export const TYPE_FORMAT_TIME_ASIA_HO_CHI_MINH_02 = 'HH:mm:ss.SS';
export const TYPE_FORMAT_DATE_SEND_REQUEST_SERVER = 'YYYY-MM-DD';
export const TYPE_FORMAT_DATE_SEND_REQUEST_SERVER_01 = 'YYYY-MM-DDTHH:mm:ss.SSSZ';
export const TYPE_FORMAT_DATE_SEND_REQUEST_SERVER_02 = 'YYYY-MM-DD HH:mm:ss';
export const TYPE_FORMAT_DATE_SEND_REQUEST_SERVER_03 = 'YYYY-MM-DDTHH:mm:ss';

// export const TYPE_FORMAT_DATE_SEND_REQUEST_BOOK_TICKET = 'YYYY-MM-DDTHH:mm:ss.SSSZ'
// export const REGEX_PHONE = /^(((\+|)84)|0)(3[2-9]|5[6|8|9]|7[0|6-9]|8[0-6|8|9]|9[0-4|6-9])[0-9]{7}$/
export const TYPE_FORMAT_HOUR_ASIA_HO_CHI_MINH = 'HH';
export const TYPE_FORMAT_MINUTE_ASIA_HO_CHI_MINH = 'mm';

// eslint-disable-next-line no-useless-escape
export const REGEX_PHONE = /^[\+\d]{0,1}\d{7,15}$/gm;
export const REGEX_PASSWORD = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z])(?=.*[!@#$%^&*()]).{8,}$/;
export const REGEX_EMAIL =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
export const REGEX_NO_ALL_SPACE = /[^\s]+/g;
// export const REGEX_FORMAT_NUMBER = /\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g
export const REGEX_FORMAT_NUMBER = /\B(?=(\d{3})+(?!\d))/g;

export const PAGE_SIZE_TABLE = 20;

// * Type File
export const TYPE_FILE_EXCEL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
// * Type File

export const THE_FIRST_MESSAGE_BELONGS_TO_JSON = '***loading***';
export const KEY_CHAT_BOT_APP_ID = 'S0VZX0NIQVRfQk9UX0FQUF9JRA';

export const PAGINATION_TABLE_CONFIG: TablePaginationConfig = {
  pageSize: PAGE_SIZE_TABLE,
  showLessItems: true,
  showSizeChanger: false,
};

export const NEXT_PUBLIC_WEBSITE_DOMAIN = process.env.NEXT_PUBLIC_WEBSITE_DOMAIN as string;
// export const GOOGLE_RECAPTCHA_KEY = process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_KEY;
export const TOKEN_EXPIRATION_TIME = process.env.NEXT_PUBLIC_TOKEN_EXPIRATION_TIME;

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
export const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
export const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || '';
export const KEY_CAKEAI_CHAT = process.env.NEXT_PUBLIC_KEY_CAKEAI_CHAT as string;
export const KEY_AGENT_CAKEAI_CHAT = process.env.NEXT_PUBLIC_KEY_AGENT_CAKEAI_CHAT;

export const NEXT_PUBLIC_BASE_API_URL = process.env.NEXT_PUBLIC_BASE_API_URL as string;
export const NEXT_PUBLIC_BASE_URL_SOCKET = process.env.NEXT_PUBLIC_BASE_URL_SOCKET as string;
export const NEXT_PUBLIC_BASE_URL_WEB_SOCKET = process.env.NEXT_PUBLIC_BASE_URL_WEB_SOCKET as string;
export const NEXT_PUBLIC_URL_IMAGE = process.env.NEXT_PUBLIC_URL_IMAGE as string;
export const NEXT_PUBLIC_LINK_WORKFLOW = process.env.NEXT_PUBLIC_LINK_WORKFLOW as string;

export const KEY_LOAD_GET_DATA_FIRST = 'S0VZX0xPQURfR0VUX0RBVEFfRklSU1Q=';
export const KEY_LOAD_GET_HISTORY_CHAT = 'S0VZX0xPQURfR0VUX0hJU1RPUllfQ0hBVA==';
export const KEY_HISTORY_PAGE = 'VFlQRV9NT0RFTFTE62EUVQU0VFSw==';

export const KEY_CONFIG_FILTER = 'configFilter';

export const PACKAGE_TYPE = 'PACKAGE_TYPE';
export const TYPE_MODEL_GEMINI = 'VFlQRV9NT0RFTF9HRU1JTkk=';
export const TYPE_MODEL_CLAUDE = 'VFlQRV9NT0RFTF9DTEFVREU=';
export const TYPE_MODEL_GROK = 'VFlQRV9NT0RFTF9HUk9L';
export const TYPE_MODEL_DEEPSEEK = 'VFlQRV9NT0RFTF9ERUVQU0VFSw==';
export const STORAGE_KEY = 'SELECTED_CHAT_MODEL';
export const MODEL_BASIC_ASSISTANT_KEY = 'VFlQRV9NT0RF466e6FSTWTF9ERUVVFSw==';
export const MODEL_ADVANCED_ASSISTANT_KEY = 'VFlQRV9NT0RFT25WEEWTDQTQU0VFSw==';

export const KEY_FASHION_PRODUCTION = 'FASHION_PRODUCTION';
export const KEY_FLIGHT_TICKET_PRODUCTION = 'FLIGHT_TICKET_PRODUCTION';
export const KEY_AQUA_REPAIR_TYPE = 'AQUA_REPAIR_TYPE';
export const KEY_AQUA_AGENT_TYPE = 'AQUA_AGENT_TYPE';
export const KEY_ORDER = 'FASHION_ORDER';
export const KEY_VNA_CHANGE_TYPE = 'VNA_CHANGE_TYPE';
export const KEY_VNA_CANCEL_TYPE = 'VNA_CANCEL_TYPE';
export const KEY_VNA_CHECKIN_TYPE = 'VNA_CHECKIN_TYPE';
export const KEY_VNA_REMOVE_CHECKIN_TYPE = 'VNA_REMOVE_CHECKIN_TYPE';
export const KEY_VNA_BUY_BAGGAGE_TYPE = 'VNA_BUY_BAGGAGE_TYPE';
export const KEY_VNA_TICKET_CONDITION_TYPE = 'VNA_TICKET_CONDITION_TYPE';
export const KEY_VNA_TICKET_PROCESS_TYPE = 'VNA_TICKET_PROCESS_TYPE';

export const KEY_ADD_FORM_ITEM_INPUT = 'ADD_FORM_ITEM_INPUT';
export const KEY_ADD_FORM_ITEM_OUTPUT = 'ADD_FORM_ITEM_OUTPUT';
