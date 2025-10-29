/* eslint-disable @typescript-eslint/no-explicit-any */

import type { ButtonProps, DrawerProps, MenuProps, ModalProps } from 'antd';
import type { StaticImageData } from 'next/image';
import type { KeyboardEvent, MouseEvent, ReactNode, Ref, RefObject } from 'react';

import type { HistoryConservationChatbotResponse } from '@/api/chat-bot';
import type { HistoryImageMessageResponse } from '@/api/create-image';
import type { MyTeamResponse, Price, User } from '@/api/payment';
import type {
  AppType,
  ArrayFileDataType,
  AssistantPageType,
  BlogViewPage,
  ChatSource,
  ConditionalOperator,
  DataType,
  FeatureSpeechSynthesis,
  FileDataType,
  GenFileType,
  NodeType,
  WorkSpaceType,
} from '@/config/enum';
import { BotType } from '@/config/enum/chatbot-ai';
import type { HistoryConversationRef } from '@/views/ChatWithAssistant/components/HistoryConversation/HistoryConversation';
import type { ConversationItem, GetAllChatBotResponse, GetAllHistoryChatBotResponse } from '../api/chat';
import { GetGenScenesScriptRes } from '../api/create-video';
import type { Image, Video } from '../api/discover';
import { Package } from '../api/payment';
import { GetPromptAssistantRes, PromptRes } from '../api/prompt';
import type { SmartWorkflowRes } from '../api/smart-workflow';
import { GetWorkspaceGroupListRes } from '../api/work-space';

export type AppAuthLayoutProps = {
  children: ReactNode;
  title?: string;
  description?: string;
};

export type ButtonCustomizeProps = ButtonProps & {
  isBtnDelete?: boolean;
  isBtnEdit?: boolean;
  isBtnSeeDetail?: boolean;
  isBtnAddNew?: boolean;
  isBtnRestore?: boolean;
};

export type ItemMessageImageProps = HistoryImageMessageResponse & {
  logoBot: ReactNode;
};

export type BoxchatListMessageProps = {
  onTogglePendingListionSocketIO: (value: boolean) => void;
};

export type BoxchatItemMessageProps = HistoryConservationChatbotResponse & {
  logoBot: ReactNode;
};

export type BoxChatLastMessageProps = {
  onScrollToBottomBoxMessage: () => void;
  onTogglePendingListenionSocketIO: (value?: boolean) => void;
  logoBot: ReactNode;
};

export type ShowHideNotMissonProps = {
  appType: AppType;
};

export type SuggestedQuestionProps = {
  onSendSuggestedMessage: (userMessage: string) => void;
};

export type ListItemChatProps = {
  allHistoryChatBot: GetAllHistoryChatBotResponse[];
  dataChatHistory?: GetAllHistoryChatBotResponse;
  recorDataChatBot: GetAllChatBotResponse;
  handleClickChat: (data: GetAllHistoryChatBotResponse) => void;
};

export type AppLayoutProps = {
  showSideBar?: boolean;
  showFooter?: boolean;
  title?: string;
  description?: string;
  imageUrl?: string;
  url?: string;
  locale?: string;
  children: ReactNode;
  name_screen?: string;
};

export type NavLinkProps = {
  href: string;
};

export type ModalDefaultProps = {
  isOpen: boolean;
  onCancel: () => void;
  dataCreateBot?: string;
  type?: BotType;
};

export type ChatBotAIProps = {
  type?: BotType;
};

export type SidebarDrawerProps = {
  isOpen?: boolean;
  onCancel?: () => void;
  collapsed?: boolean;
};

export type MarkdownMessageProps = {
  content: string;
  role?: string;
};

export type ModalRecordAudioProps = ModalDefaultProps;

export type ModalEditFileProps = ModalDefaultProps & {
  idFile?: number;
};

export type ModalPromptAndAssistantProps = {
  // theme: string;
  dataSearch?: string;
  keyTabSelect: number;
  topicName?: { name: string; id: number };
  onCancel: () => void;
  idChat?: string | null;
  handleOnClickTopic: (data: { left: number[]; right: number[]; message: string[]; descriptionVi: string }) => void;
  onGetAssistantContent: (assistantContent: string, assistantTitle: string) => void;
};
export type ModalPromptAndAssistantUnlimitProps = {
  topicName?: { name: string; id: number };
  open: (value: boolean) => void;
  handleOnClickTopic: (idTopic: number) => void;
  idChat?: string | null;
  completedTyping: boolean;
  isOpenChat: boolean;
};

export type HistoryChatProps = {
  isOpenSideBar?: boolean;
  closeModalDrawer: () => void;
  handleAbort?: () => void;
  chatScreenId?: number;
  keyChatBot?: number | string;
  changeTabSelect?: (value: number) => void;
  onSelectedIdChat?: (value: number) => void;
};

// export type ChatContentProps = {
//   configData: {
//     language?: String;
//     detail?: String;
//     style?: String;
//     tone?: String;
//   };
//   chatId: number;
//   // fistTimeRender: boolean;
//   valueTyping: { text: string; chatId: number };
//   completedTyping: boolean;
//   keyChatBot: number | string;
//   resetValueTyping: () => void;
//   stopChat: () => void;
//   topicId?: number;
// };

export type ModalPaddingCustomProps = {
  icon?: ReactNode;
  width?: number | string;
  children?: ReactNode;
  position?: string;
};
export type NavbarMobileProps = {
  icon?: ReactNode;
  onOpen?: (value: boolean) => void;
  text: string | number;
  iconHistory?: ReactNode;
  keyChatBot?: number | string;
  uploadFile?: ReactNode;
  iconDropDown?: ReactNode;
  isOpenChat?: boolean;
};

export type BlogListProps = {
  onGetBlogWithPage?: (page: number) => void;
};

export type ModalPropsManageData = ModalDefaultProps & {
  handleSelectedAccount: (value: string) => void;
};

// export type ChatBotBoxTicket = {
//   imageUrl: string;
//   name: string;
//   code: string;
//   subDescription: string;
//   id: number;
//   price: number;
// }[];
export type ChatBotBoxTicket = {
  message: string;
  title: string;
  data: Daum[];
};

export type Daum = {
  airlineCode: string;
  // debugId: any;
  departureFlights: DepartureFlights;
  // returnFlights: ReturnFlights;
  // sessionAll: any;
  // sessionDepart: any;
  // sessionReturn: any;
};

export type DepartureFlights = {
  flightFare: FlightFare[];
};
export type DataClothers = {
  name: string;
  images: string;
  code: string;
  category: string;
  discount: number;
  brand_name: string;
  description: string;
  node: string;
  sizes: Size[];
  colors: Color[];
  price: string;
  currency: string;
};

export type Size = {
  name: string;
  price: number;
};

export type Color = {
  name: string;
  code: string;
  price: number;
};
export type FlightFare = {
  adult: number;
  child: number;
  currency: string;
  duration: number;
  endDate: string;
  endPoint: string;
  feeAdult: number;
  feeChild: number;
  feeInfant: number;
  infant: number;
  availFlight: AvailFlight;
  priceAdult: number;
  priceChild: number;
  priceInfant: number;
  selectValue: string;
  startDate: string;
  startPoint: string;
  stops: number;
  taxAdult: number;
  taxChild: number;
  taxInfant: number;
  totalPrice: number;
  airlineCode: string;
  session: string;
  fareDataId: number;
  leg: number;
  listAvailFlights: ListAvailFlights;
};

export type AvailFlight = {
  availFlight: AvailFlight2[];
};

export type AvailFlight2 = {
  clazz: string;
  duration: number;
  endDate: string;
  endPoint: string;
  flightNumber: string;
  part: number;
  plane: string;
  seatsRemaining: number;
  startDate: string;
  startPoint: string;
  baggage?: string;
  refundOrCancel?: string;
  changeFlight?: string;
  imageUrl: string;
  typeTicket: number;
  nameAirline: string;
  airline: string;
};

export type ListAvailFlights = {
  availFlight: AvailFlight3[];
};

export type AvailFlight3 = {
  clazz: string;
  duration: number;
  endDate: string;
  endPoint: string;
  flightNumber: string;
  part: number;
  plane: string;
  seatsRemaining: number;
  startDate: string;
  startPoint: string;
  baggage?: string;
  refundOrCancel?: string;
  changeFlight?: string;
  imageUrl: string;
  typeTicket: number;
  nameAirline: string;
  airline: string;
};

export type ResetFormTriggerProps = {
  resetFormTrigger: boolean;
};

export type TypeDetailImage = {
  url: { url: string }[];
  width?: number;
  height?: number;
  n?: number;
  model?: string;
};

export type TypeModalImage = {
  dataDetailImage?: TypeDetailImage;
  isModalShowImage: boolean;
  handleCancelModal: () => void;
  onClickRemoveBackground?: (url: string) => void;
  indexNumberPreview: number;
};

export type ItemChatProps = ConversationItem & {
  index: number;
};

export type DrawerHistoryChatProps = {
  isOpen: boolean;
  onClose: () => void;
  keyChatBot: string | number;
};

export type InputTypingProps = {
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  onKeyUp: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  ref: Ref<InputTypingRefType>;
  placeholderText?: string;
};

export type InputAntdTypingProps = {
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  ref: Ref<InputTypingRefType>;
};

export type InputTypingRefType = {
  clearValue: () => void;
  getValue: () => string;
};

export type SidebarProps = {
  onToggleCollapsed: () => void;
  isCollapsed: boolean;
};

export type CreaterImageProps = {
  genFileType: GenFileType;
};

export type ModalWithdrawProps = {
  open?: boolean;
  onCancel: () => void;
};

export type ViewDataProps = {
  type?: number;
  name: string;
  imageUrl: StaticImageData | string;
  description: string;
  url_page: string;
  user: number;
  comment: number;
  rating: number;
};

export type ChatWithAssistantComponentProps = {
  // appType: AppType;
  chatSource: ChatSource;
};

export type WorkSpaceComponentProps = {
  typeView: WorkSpaceType;
};

export type BlogComponentProps = {
  viewBlog?: BlogViewPage;
};

export type AppAuthorizationWrapProps = {
  title: string;
  children: ReactNode;
  isShowLoginWithGoogle?: boolean;
  isLoginView?: boolean;
};

export type ModalInfoPackageProps = {
  isOpen: boolean;
  onCancel: () => void;
  packageItem?: Package;
  priceId?: Price | User;
  userId?: User;
  typePrices?: string;
};

export type ModalConfirmDeleteMemberProps = ModalProps & {
  recordMember?: MyTeamResponse;
};

export type ModelChatWithAssistantProps = {
  chatSoucre: ChatSource;
  historyConverstionRef: RefObject<HistoryConversationRef | null>;
};

export type AppMenuProps = {
  onToggleMenu?: () => void;
  isExpanded?: boolean;
};

export type IconConditionOperatorProps = {
  conditionOperator: ConditionalOperator;
};

export type SmartWorkflowNodeTaskHeaderProps = {
  nodeType: NodeType;
};

export type SmartWorkflowStartNodeTaskCollapseHeaderProps = {
  onClickAddFormItem: (e: MouseEvent<HTMLDivElement>) => void;
};

export type SmartWorkflowIconDataTypeProps = {
  dataType: DataType;
  fileDataType?: FileDataType;
  arrayFileDataType?: ArrayFileDataType;
};

export type SmartWorkflowStartNodeTaskCollapseHeaderLabelProps = SmartWorkflowIconDataTypeProps;

export type ModalCreateUpdateWorkflowProps = ModalProps & {
  recordSmartWorkflow?: SmartWorkflowRes;
};

export type MicrophoneProps = {
  handleCloseSpeech: () => void;
  chatIdWithAssistant?: number | null;
};

export type ModalShowProps = ModalProps & {
  url?: string;
};

export type ModalShowVideoProps = ModalProps & {
  videoItem?: Video;
};

export type ModalShowImageProps = ModalProps & {
  imageItem?: Image;
};

export type SmartWorkflowActionProps = unknown;

export type MenuCategoryPromptProps = {
  onMenuSelect: MenuProps['onSelect'];
};

export type SpeechSynthesisProps = {
  featureSpeechSynthesis: FeatureSpeechSynthesis;
};

export type SpeechSynthesisTextToSpeechProps = {
  onOpenSettingDrawer: () => void;
  onOpenHistoryDrawer: () => void;
};

export type SpeechSynthesisSpeechToSpeechProps = SpeechSynthesisTextToSpeechProps;

export type SoundEffectsSettingDrawerProps = DrawerProps & {};

export type SoundEffectsProps = {
  childrenTab: ReactNode;
  activeKeyTab: string;
};

export type SoundModuleDrawerSelectModelProps = DrawerProps & {
  onSelectModel: (modelId: string) => void;
};

export type SoundModuleDrawerSelectVoiceProps = DrawerProps & {
  onSelectVoice: (voiceId: string) => void;
};

export type SoundModuleDrawerHistoryDetailProps = DrawerProps & {
  selectedHistoryId?: number;
};

export type InfoPromptProps = {
  dataInfoPrompt?: PromptRes;
};

export type HeaderPromptProps = {
  handleClickDrawer: (value: boolean) => void;
};

export type CreateVideoStepProps = {
  handleNextStep: () => void;
  handlePrevStep?: () => void;
};

export type ProjectInformationVideoToBuildChannelsProps = {
  onNextStep: (step?: number) => void;
};

export type GenerateIdeasVideoToBuildChannelsProps = ProjectInformationVideoToBuildChannelsProps & {
  onBackStep: (step?: number) => void;
};

export type GenerateVideosInBulkVideoToBuildChannelsProps = GenerateIdeasVideoToBuildChannelsProps;

export type GeneratePartinalListProps = GenerateIdeasVideoToBuildChannelsProps;

export type ModalUpdateSceneVideoToBuildChannelsProps = ModalProps & {
  scene?: GetGenScenesScriptRes;
  onGenerateImage: (scene: GetGenScenesScriptRes, isRegenerate?: boolean) => Promise<void>;
  onConfirmSaveScene: (scene: GetGenScenesScriptRes) => Promise<void>;
};

export type FinalCompilationVideoVideoToBuildChannelsProps = {
  onBackStep: (step?: number) => void;
};

export type SoundModuleDrawerSelectBackgroundMusicProps = DrawerProps & {
  onSelectBackgroundMusic: (url: string) => void;
};

export type ModalOverviewVideoVideoToBuildChannelsProps = ModalProps & {
  dataVideoOverview?: GetGenScenesScriptRes;
};

export type PromptAssistantItemProps = {
  item: Partial<GetPromptAssistantRes> | Partial<Prompt>;
  handleSeeDetail: (id: number) => void;
  handleSetHeart: (e: any, item: GetPromptAssistantRes, type?: any) => void;
  handleDelete?: (id: number) => void;
  type?: any;
};

export type ModalAddMemberProps = ModalProps & {
  recordDepartment?: GetWorkspaceGroupListRes;
};

export type ModelChatProps = {
  handleSelect: (source: number, model: string) => void;
  isSourceChat?: number;
  isModelChat?: number;
};

export type ModelChatAssistantProps = {
  handleSelect: (source: number, model: string) => void;
  assistantType: AssistantPageType;
};
