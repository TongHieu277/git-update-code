/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ChatSource, TypeApi } from '@/config/enum';
import type { BaseRes, ErrorResponse } from '..';

export type NewChatRequest = {
  title: string;
  source?: number | string;
  promptId?: number;
  categoryId?: number;
  chatAIType?: number;
};

export type ChatBotDetails = {
  [key in ChatSource]: {
    image: any;
    name: string;
    typeModel: any;
    convertText: (key?: number) => string;
    convertSubTitle: (key: number) => string;
  };
};

export type NewChatResponse = GetGroupConversationListRes;

export type GetAllChatRequest = {
  page: number;
  source?: number | string;
  typeApi?: TypeApi;
  q?: string;
  promptId?: number;
};

export type ChatItem = {
  deleted: boolean;
  createdAt: string;
  type?: string;
  updatedAt: string;
  id: number;
  title?: string;
  userId: number;
  source?: number;
};

export type NewConversationRequest = {
  content: string;
  chatId: number;
  // userId: number;
  // type?: string;
};
export type NewConversationResponse = {
  role?: string;
  type?: string | number | null;
  content: string;
  title: string;
  chatId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  userId?: number;
  id: number;
  mediaUrl?: string;
  mediaId?: number[];
  originUrl?: string;
  nameFile?: string[];
  relatedContents?: IRelatedContentsItem[];
  boolean?: string;
  source?: number;
  files?: IFilesItem[];
};

export type ConversationsRequest = {
  page: number;
  chatId: number;
  hash: string;
  typeApi: TypeApi;
};

export type ConversationItem = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  title: string;
  type?: number | string | null;
  id: number;
  role?: string;
  content: string;
  chatId?: number;
  mediaUrl?: string;
  mimeType?: string;
  nameFile?: string[];
  originUrl?: string;
  relatedContents?: IRelatedContentsItem[];
  boolean?: string;
  source?: number;
  like?: number | null;
  files?: IFilesItem[];
};

export type IFilesItem = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  originUrl: string;
  thumbUrl: null;
  type: number;
  nameFile: string;
  status: null;
  chatBorCode: string;
  pathFile: null;
  mimeType: string;
  relationId: string;
};

export type IRelatedContentsItem = {
  content: string;
  source?: number | null;
};

export type DeleteChatItemRequest = {
  id: number;
  chatAIType?: number;
};

export type UpdateChatItemRequest = {
  id?: number;
  title?: string;
  source?: number | string;
  tag?: number;
  autoReply?: boolean;
};

export type DeleteOrUpdateChatItemResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  title: string;
  userId: number;
};

export type GetAllChatBotResponse = {
  autoReply: boolean;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
  description: string;
  uploadFileId: any;
  code: string;
  userId: number;
  note: string;
};

export type GetDetailChatBotResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  originUrl: any;
  thumbUrl: any;
  type: number;
  nameFile: string;
  pathFile: string;
  status: number;
  chatBorCode: string;
};

export type CreateNewChatBotResponse = {
  title: string;
  userId: number;
  type?: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
};

export type AddNewChatBotItemResponse = {
  role: string;
  content: string;
  chatId: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
};

export type DeleteUploadFileResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  originUrl: any;
  thumbUrl: any;
  type: number;
  nameFile: string;
  status: number;
  chatBorCode: string;
  pathFile: any;
};

export type CreateImageResponse = {
  url: string;
};

export type DetailInfoBot = {
  deleted: boolean;
  autoReply: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
  description: string;
  uploadFileId: any;
  code: string;
  userId: number;
  note: any;
  type: number;
  prompt: string;
};

export type GetAllHistoryChatBotResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  title: string;
  userId: number;
  type: number;
  ratingContent: string;
  emailCustomer: string;
  summarized: string;
  customerId: string | null;
  phone: string | null;
  tag: number;
  autoReply: boolean;
};

export type SetDataChatResponse = {
  title: string;
  content: string;
  promptId?: number;
};

export type BodyAddBot = {
  id: number;
  name: string;
  description: string;
  note: string;
  prompt?: string;
};
export type BodyAutoRep = {
  id: number;
  autoReply: boolean;
};

export type BodyAutoRepConversation = {
  id: number;
  autoReply: boolean;
};

export type UploadLinkSuccess = {
  message: string;
  data: any;
};

export type AllSiteMap = {
  url: string;
};

export type ChatWithChatGPTRequest = {
  content: string;
  checksum: string;
  chatId?: number;

  type: TypeApi;
};

export type ModelGenerateFileResponse = {
  id: string;
  name: string;
  description: string;
  nsfw: boolean;
  featured: boolean;
  generated_image?: {
    id: string;
    url: string;
  };
};

export type GenerateFromPromptToImageReq = {
  prompt: string;
  promptVi?: string;
  width?: number;
  height?: number;
  n: number;
  model?: string;
  size?: string;
};

export type AddNewChatBotResponse = {
  name: string;
  description: string;
  type: number;
  userId: number;
  code: string;
  orderId: number;
  createdAt: string;
  updatedAt: string;
  uploadFileId: any;
  note: any;
  deleted: boolean;
  id: number;
};

export type GetLastChatPdfBot = {
  chatbot: Chatbot;
  files: File[];
  conversation?: Conversation;
};

export type Chatbot = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
  description: string;
  uploadFileId: any;
  code: string;
  userId: number;
  note: any;
  orderId: number;
  type: number;
};

export type File = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  originUrl: any;
  thumbUrl: any;
  type: number;
  nameFile: string;
  status: number;
  chatBorCode: string;
  pathFile: string;
};

export type Conversation = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  title: string;
  userId: number;
  type: number;
  source: number;
  emailCustomer: string;
  orderId: number;
  chatbotId: number;
};

export type BookTicketRequest = {
  departureAirportCode: string;
  destinationAirportCode: string;
  adult: number;
  children: number;
  infant: number;
  listFareData: ListFareDaum[];
  paymentMethod: string;
  note: string;
  listPassenger: ListPassenger[];
  contact: Contact;
  typeBook: string;
};

export type ListFareDaum = {
  session: string;
  fareDataId: number;
  listFlight: ListFlight[];
  airline: string;
  flightNumber: string;
  departureDate: string;
  landDate: string;
  classTicket: string;
  adultPrice: number;
  childrenPrice: number;
  infantPrice: number;
  totalPrice: number;
};

export type ListFlight = {
  flightValue: string;
  leg: number;
};

export type ListPassenger = {
  lastName: string;
  firstName: string;
  gender: boolean;
  index: number;
  type: string;
  birthday: string;
  listBaggage: ListBaggage[];
};

export type ListBaggage = {
  airline: string;
  value: string;
  code: string;
  price: number;
  currency: string;
  leg: number;
  route: string;
};

export type Contact = {
  gender: boolean;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  area: string;
};
export type BookTicketResponse = {
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
  itineraryType: number;
  departureAirportCode: string;
  departureCountryCode: string;
  destinationAirportCode: string;
  destinationCountryCode: string;
  departureDate: string;
  returnDate: string;
  people: number;
  departureAirlineCode: string;
  returnAirlineCode: string;
  finalDeparturePrice: any;
  finalReturnPrice: any;
  departurePriceTotal: number;
  departureFeeTotal: number;
  departureFlightNumber: string;
  returnPriceTotal: number;
  returnFeeTotal: number;
  returnFlightNumber: string;
  staffId: number;
  userId: number;
  customers: Customer[];
  contact: Contact1;
  typeBook: string;
  status: string;
  paymentMethod: string;
  departureCode: string;
  returnCode: string;
  cskh: boolean;
  bank: any;
  payDate: any;
  bankTransactionId: any;
  transactionId: any;
  cardType: any;
  departureLandDate: string;
  returnLandDate: string;
  departureClassTicket: string;
  returnClassTicket: string;
  delayInsuranceId: number;
  delayInsurance: any;
  saleCode: string;
  note: string;
  paymentUrl: any;
  departureName: any;
  returnName: any;
  totalPrice: number;
  plan: string;
  code: string;
  paymentStatus: number;
  invitation: any;
  vtpayToken: any;
  trackingId: any;
  codeReceiptTime: any;
  debt: any;
  numberAdt: number;
};

export interface Customer {
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  id: number;
  baggageDeparture: string;
  baggageReturn: string;
  birthday: string;
  email: string;
  firstName: string;
  gender: boolean;
  lastName: string;
  passportExpiryDate: string;
  passportIssueCountry: string;
  passportNumber: string;
  phone: string;
  type: string;
  priceDeparture: number;
  priceReturn: number;
  departureTicketNumber: any;
  departureTotalPrice: any;
  returnTicketNumber: any;
  returnTotalPrice: any;
}

export interface Contact1 {
  id: number;
  address: string;
  company: string;
  contactEmail: string;
  email: string;
  firstName: string;
  gender: boolean;
  lastName: string;
  phone: string;
  fullName: any;
}

export type GetPublishBanksResponse = {
  id: any;
  accountName: string;
  accountNumber: string;
  address: string;
  bankName: string;
  imageUrl: string;
};

export type IdChatSocketRequest = { chatId: number; id: number };

export type ChatItemConversationReq = {
  content: string;
  title: string;
  chatId: number;
  hash: string;
  promptId?: number;
  model?: string;
  mediaUrl?: string | null;
  type?: number | null;
  mediaId?: number[] | null;
  chatSource?: number;
  categoryId?: number;
  allowSearch?: boolean;
  assistantId?: number | null;
};

export type ChatItemRelationReq = {
  title?: string;
  chatId: number;
  content: string;
  hash: string;
  chatSource: number;
  model?: string;
  chatItemId: number;
  indexChat?: number | null;
};

export type AddFeedbackReq = {
  chatItemId: number;
  likeType: number;
};

export type AddFeedBackRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  role: string;
  content: string;
  chatId: number;
  title: string;
  tokenCount: number;
  like: number;
  model: string;
  type: number;
  chatSource: number;
};

export type GetVoiceByIdItemChatRequest = {
  data: string;
  id: number;
};

export type GetVoiceByIdItemChatResponse = string;

export type GetGroupConversationListReq = {
  id: number;
  page: number;
  keyword?: string;
  typeApi?: TypeApi;
};

export type GetGroupConversationListRes = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  title: string;
  userId: number;
  promptId: number;
  workspaceId: number;
  workspaceGroupId: number;
  type: string;
  emailCustomer: string;
  orderId: number;
  source: number;
  chatBotId: number;
  summarized: string;
  senderId: string;
  groupId: string;
  ratingContent: string;
  rate: number;
  autoReply: string;
  tag: number;
  partnerConversationId: string;
  note: string;
};

export type ChatWithChatGPTSummaryRes = string;

export type ChatWithChatGPTSummaryReq = {
  content: string;
  checksum: string;
  chatId: number;
  type: number;
};

export type ChatInitialState = {
  pendingChatWithChatGPTSummary?: boolean;
  resChatWithChatGPTSummary?: BaseRes<ChatWithChatGPTSummaryRes>;
  errChatWithChatGPTSummary?: boolean;

  pending?: boolean;
  error?: boolean;
  pendingGetAllHistory?: boolean;
  pendingNewChatBot?: boolean;
  pendingGetDetailBot?: boolean;
  pendingAllSiteMap?: boolean;
  pendingUploadLink?: boolean;
  pendingTrainBot?: boolean;
  pendingGetAllChatBot?: boolean;
  pendingNewConversationItem?: boolean;
  pendingNewConversation?: boolean;
  pendingCreateImage?: boolean;
  pendingNewConversationBot?: boolean;
  pendingGetAllConversationsBot?: boolean;
  pendingUpload?: boolean;
  pendingUploadImage?: boolean;
  pendingChatItemRelation?: boolean;
  pendingChatItemRelationAnswer?: boolean;
  pendingFeedback?: boolean;
  loadingMore?: boolean;
  pendingChatCoverAssistant?: boolean;
  pendingAnswerChatCover?: boolean;
  pendingUploadFileAssistant?: boolean;
  pendingGetGroupConversationList?: boolean;

  responseNewChat?: BaseRes<NewChatResponse>;
  responseGetAllChatItems?: BaseRes<ChatItem[]>;
  responseMenuHistoryChat?: ChatItem[];
  responseMenuPage?: number;
  responseNewConversation?: BaseRes<NewConversationResponse>;
  responseGetAllConversations?: BaseRes<ConversationItem[]>;
  responseGetAllChatAssistant?: BaseRes<ConversationItem[]>;
  responseGetAllConversationsBot?: BaseRes<ConversationItem[]>;
  responseDeleteChatItem?: DeleteOrUpdateChatItemResponse;
  responseUpdateChatItem?: BaseRes<DeleteOrUpdateChatItemResponse>;
  responseGetAllChatBot?: BaseRes<GetAllChatBotResponse[]>;
  responseGetDetailChatBot?: GetDetailChatBotResponse[];
  responseTrainChatBot?: string;
  responseAddNewChatBot?: AddNewChatBotResponse;
  responseDataResponseChat?: string;
  responseSetTitleChat?: { id: number; title: string };
  responseCreateNewChatBot?: CreateNewChatBotResponse;
  responseCreateNewTypeBotV2?: CreateNewChatBotResponse;
  responseAddNewChatBotItem?: AddNewChatBotItemResponse;
  responseCreateImage?: CreateImageResponse[];
  responseSetDataChat?: SetDataChatResponse;
  responseGetAllHistoryChatBot?: BaseRes<GetAllHistoryChatBotResponse[]>;
  responseDeleteUploadFile?: DeleteUploadFileResponse;
  responseDeleteChatBot?: any;
  responseDataChatId?: number;
  responseNewConversationV2?: BaseRes<NewConversationResponse>;
  responseAddAnswerChatStop?: BaseRes<NewConversationResponse>;
  responseChatItemRelation?: BaseRes<NewConversationResponse>;
  resChatCoverCreateAssistant?: any;
  responseAddAnswerChatCoverAssistantStop?: BaseRes<NewConversationResponse>;
  responseChatItemRelationAnswer?: BaseRes<NewConversationResponse>;
  pendingAddAnswerChatStop?: boolean;
  pendingSendMessage?: boolean;
  pendingDeleteUploadFile?: boolean;
  pendingDeleteBot?: boolean;
  responseDetailBot?: DetailInfoBot;
  responseUpdateBot?: DetailInfoBot;
  responseUpdateAutoReply?: DetailInfoBot;
  responseUploadLink?: UploadLinkSuccess;
  responseAllSiteMap?: BaseRes<AllSiteMap[]>;
  responseGetUrlLoginZalo?: { url: string };
  responseGetUrlLoginFaceBoook?: { url: string };
  pendingTranslateToEnglish?: boolean;
  responseTranslateToEnglish?: BaseRes<string>;
  responseModelGenerateFile?: ModelGenerateFileResponse[];

  responseBookTicketChat?: BookTicketResponse;
  pendingBookTicketChat?: boolean;
  responseGetPublishBanks?: GetPublishBanksResponse[];
  responseAddAssistantItem?: string;
  responseChatWithChatGPT?: BaseRes<string>;
  pendingChatWithChatGPT?: boolean;
  responseChatWithChatGPTNoStream?: BaseRes<string>;
  pendingChatWithChatGPTNoStream?: boolean;
  idChatSocket?: IdChatSocketRequest[];

  responseModelChatGPT?: string;

  responseGetLastChatPdf?: GetLastChatPdfBot;
  responseErrorResponse?: ErrorResponse;

  pendingGetVoiceByItemChat?: boolean;
  idItemChatHasAudio?: number;
  responseVoiceByItemChat?: GetVoiceByIdItemChatResponse;
  responseSaveTitleChat?: string;
  responseUploadImage?: GetDetailChatBotResponse;
  responseUploadImageGemini?: any;
  mediaUrl?: string;
  resMediaAssistant?: IFilesItem[];
  responseGetGroupConversationList?: BaseRes<GetGroupConversationListRes[]>;
};
