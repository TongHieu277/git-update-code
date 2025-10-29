/* eslint-disable @typescript-eslint/no-explicit-any */

export type Package = {
  id: number;
  name: string;
  nameEn?: string;
  description: string;
  descriptionEn: string;
  discount?: number;
  prices?: IPricesItem[];
  pricesV2?: IPricesV2Item[];
  monthly?: IMonthly;
  use: string[];
  useEn: string[];
  type: string;
};

export type IPricesItem = {
  id: number;
  price: number;
  users: number;
  model: string;
  gpt3Words: number;
  claudWords: number;
  bardWords: number;
  gpt4Words: number;
  images: number;
  size: number;
  file: number;
  link: number;
  sitemap: number;
  chatbotWords: number;
  sizePdf: number;
  filePdf: number;
  pdfWords: number;
  kilaWords: number;
};
export type IPricesV2Item = {
  id: number;
  price: number;
  type: string;
  discount: number;
  number: number;
};
export type IMonthly = {
  total: number;
  users: number;
  messageTotal: number;
  gpt4ominiMessage: number;
  claud3HaikuMessage: number;
  gemniniMessage: number;
  deepseekMessage: number;
  grokMessage: number;
  imagesTotal: number;
  imagesLenardo: number;
  imagesDalle: number;
  assistants: number;
  imagesMidjourney?: number;
  sildeTotal?: number;
  slideAI?: number;
  videoTotal?: number;
  videoRunWay5s?: number;
  videoRunWay10s?: number;
  videoStdKling5s?: number;
  videoStdKling10s?: number;
  videoHailuo?: number;
  audioTotal?: number;
  elevenlabTTSMultilingual?: number;
  elevenlabTTSFlash?: number;
  elevenlabVTV?: number;
  elevenlabSoundEffects?: number;
};

export type Price = {
  guruPrice: number;
  id: number;
  price: number;
  users: number;
  gpt35: number | null;
  claud35Haiku: number | null;
  gpt4oMini: number;
  gemini15Flash: number | null;
  gpt4o: number;
  claud35Sonnet: number;
  gemini15Pro: number;
  o1Mini: number;
  gpt4Turbo: number;
  o1Preview: number;
  dalle: number;
  leonardo: number;
  midjourney: number;
  removeBackground: number;
  chatbot: number;
  size: number;
  file: number;
  link: number;
  chatbotMessage: number;
  chatPdf: number;
  sizePdf: number;
  filePdf: number;
  chatPdfMessage: number;
  book: number;
  assistant: number;
  chatWithAssistant: number;
};
export type User = {
  id: number;
  words: any;
  price: number;
  users: number;
};

export type BuyOrderSuccess = {
  code: string;
  userId: number;
  packageId: number;
  words: any;
  price: number;
  users: number;
  name: string;
  email: string;
  address: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
  note: any;
  licenseId: any;
  deleted: boolean;
  id: number;
  status: number;
  transactionId: string;
  qrCode: string;
};

export type BuyOrderRequest = {
  packageId: number;
  users: number;
  priceId: number;
  name: string;
  email: string;
  address: string;
  phone: string;
  agentCode?: string | null;
  paymentOnline?: boolean;
};

export type MyTeamResponse = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  name: string;
  email: string;
  idOpenAi: string;
  isAccept: boolean;
  role: number;
  password: any;
  parentId: number;
  phone?: string;
};

export type MyPackageResponse = {
  currentOrder: CurrentOrder;
  lastOrder: LastOrder;
  parentOrder: ParentOrder;
};

export type ParentOrder = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  code: string;
  userId: number;
  packageId: number;
  words: number;
  price: number;
  users: number;
  status: number;
  note: any;
  licenseId: number;
  name: string;
  email: string;
  address: string;
  phone: string;
  expirationDate: string;
  wordsUsed: number;
  agentCode: string;
  block: number;
  amount: number;
  transactionId: any;
  config: string;
};

export type CurrentOrder = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  code: string;
  userId: number;
  packageId: number;
  words: any;
  price: number;
  users: number;
  status: number;
  note: any;
  licenseId: number;
  name: string;
  email: string;
  address: string;
  phone: string;
  expirationDate: string;
  wordsUsed: number;
  agentCode: any;
  block: any;
  amount: any;
  config: string;
  credits: number;
  creditsUsed: number;
};

export type LastOrder = {
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  id: number;
  code: string;
  userId: number;
  packageId: number;
  words: any;
  price: number;
  users: number;
  status: number;
  note: any;
  licenseId: any;
  name: string;
  email: string;
  address: string;
  phone: string;
  expirationDate: any;
};

export type PaymentInitState = {
  pending?: boolean;
  pendingGetAllPackage?: boolean;
  pendingGetMyPackage?: boolean;
  pendingGetMyTeam?: boolean;
  pendingInviteMemberToMyTeam?: boolean;
  pendingRemoveMemberFromTeam?: boolean;
  error?: boolean;
  loadingMyTeam?: boolean;
  loadingBuy?: boolean;
  responseAllPackage?: Package[];
  responseBuySuccess?: BuyOrderSuccess;
  responseGetMyTeam?: MyTeamResponse[];
  responseInviteMemberToMyTeam?: MyTeamResponse;
  responseRemoveMemberFromTeam?: MyTeamResponse;
  responseMyPackage?: MyPackageResponse;
  responseConnectedAccount?: any;
};
