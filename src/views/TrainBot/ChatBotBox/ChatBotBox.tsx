/* eslint-disable @typescript-eslint/no-explicit-any */

import type { GetAllChatBotResponse } from '@/types/api/chat';
import type { ChangeEvent, EffectCallback, FC, KeyboardEvent } from 'react';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  addAssistantItem,
  addNewChatBotItem,
  chatSelector,
  createNewChatBot,
  deleteFileUpload,
  resetBookTicket,
  resetResponseAddNewChatBotItem,
  resetResponseCreateNewChatBot,
  uploadImage,
} from '@/api/chat';
import { useAppDispatch, useAppSelector, useResize } from '@/hooks';

import { authSelector } from '@/api/auth';
import { paymentSelector } from '@/api/payment';
import iconBotColor from '@/assets/icons/bot_02.png';
import {
  KEY_CAKEAI_CHAT,
  KEY_CONFIRM_EMAIL_CHAT_BOT,
  KEY_FASHION_PRODUCTION,
  KEY_FLIGHT_TICKET_PRODUCTION,
  KEY_ORDER,
  NEXT_PUBLIC_BASE_URL_SOCKET,
  THE_FIRST_MESSAGE_BELONGS_TO_JSON,
} from '@/config/constants';
import { UserChatType } from '@/config/enum';
import { DataClothers, FlightFare } from '@/types/components';
import checkIsJson from '@/utils/checkIsJson';
import {
  faArrowLeft,
  faCircleXmark,
  faClose,
  faDownLeftAndUpRightToCenter,
  faUpRightAndDownLeftFromCenter,
  faUpRightFromSquare,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input } from 'antd';
import { createHash } from 'crypto';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

import { Image as ImageAntd } from 'antd';
import Link from 'next/link';
import { io } from 'socket.io-client';
import IconChatBot from '../Icon/iconChatBot';
import { BookTicketForm } from './BookTicketForm';
import styles from './ChatBotBox.module.scss';
import { OrderClothersForm } from './OrderClothersForm';
import { RenderMessage } from './RenderMessage';
export const OnewayTickets = 1;
export const RoundtripTickets = 2;

import attachFile from '@/assets/icons/attach-file.png';

const ChatBotBox: FC<{ recorDataChatBot: GetAllChatBotResponse; selectedTab: string }> = ({
  recorDataChatBot,
  selectedTab,
}) => {
  const [form] = Form.useForm();
  const { authInformation } = useAppSelector(authSelector);
  const dispatch = useAppDispatch();
  const {
    responseCreateNewChatBot,
    responseDetailBot,
    pendingSendMessage,
    responseGetDetailChatBot,
    pendingGetDetailBot,
    responseBookTicketChat,
    mediaUrl,
  } = useAppSelector(chatSelector);

  const [isShowChatBot, setIsShowChatBot] = useState<{ isShowConfirmEmail: boolean; isShowBoxMessage: boolean }>({
    isShowBoxMessage: false,
    isShowConfirmEmail: false,
  });
  const [isDisableButtonSendMessage, setIsDisableButtonSendMessage] = useState<boolean>(true);
  const [dataSettingBot, setDataSettingBot] = useState<any>();
  const chatbotAppGroupRef = useRef<HTMLDivElement>(null);
  const chatbotAppGroupToggle = useRef<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [messageList, setMessageList] = useState<
    {
      type: UserChatType.BOT | UserChatType.USER;
      content: any;
      typeMessageBegins?: number;
      id: number;
      source?: any;
      imageUrl?: string;
    }[]
  >([]);

  const chatbotAppMessageListRef = useRef<HTMLUListElement>(null);
  const { screenWidth } = useResize();
  const socketRef = useRef<any>(null);
  const [completedTyping, setCompletedTyping] = useState<boolean>(true);
  const [valueTyping, setValueTyping] = useState<{ message: string; id: number }>({ message: '', id: 0 });
  const [dataSource, setDataSource] = useState<{ message: string; id: number }>({ message: '', id: 0 });
  const [fullscreen, setFullscreen] = useState<boolean>(false);
  const [isKeyDownShift, setIsKeyDownShift] = useState<boolean>(false);
  const [urlPage, setUrlPage] = useState<string>('');
  const [dataFlightFare, setDataFlightFare] = useState<{
    departureFlights?: FlightFare;
    returnFlights?: FlightFare;
  }>({
    departureFlights: undefined,
    returnFlights: undefined,
  });
  const [checkTypeFlightFare, setCheckTypeFlightFare] = useState<number>(OnewayTickets);
  const [checkSearchAndChoeseTicket, setCheckSearchAndChoeseTicket] = useState<{
    searchTicket: boolean;
    choeseTicket: boolean;
  }>({
    searchTicket: false,
    choeseTicket: false,
  });
  const [choeseTicket, setChoeseTicket] = useState<FlightFare | undefined>(undefined);
  const [choeseClothers, setChoeseClothers] = useState<DataClothers | undefined>(undefined);
  const { responseMyPackage } = useAppSelector(paymentSelector);
  const chatIdBotBox = useRef<number | undefined | null>(null);

  const translation = useTranslations('TrainBot');

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files;

    if (file && file[0]) {
      dispatch(uploadImage({ file: file[0] }));
    }
  };

  const handleDeleteImage = () => {
    dispatch(deleteFileUpload(undefined));
  };

  const handleScrollBottomBoxChat = (): void => {
    if (chatbotAppMessageListRef.current && chatbotAppMessageListRef.current.lastElementChild) {
      chatbotAppMessageListRef.current.lastElementChild.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const handleCallBack = useCallback(
    (
      data: {
        type: UserChatType.BOT | UserChatType.USER;
        content: any;
        typeMessageBegins?: number;
        id: number;
        imageUrl?: string;
      }[],
    ) => {
      setMessageList(data);
    },
    [],
  );
  const dataCheckVoice = (data: number) => {
    if (
      data !== 0 &&
      authInformation &&
      responseDetailBot &&
      responseMyPackage &&
      JSON.parse(responseMyPackage.currentOrder.config) &&
      JSON.parse(responseMyPackage.currentOrder.config).media &&
      Number(JSON.parse(responseMyPackage.currentOrder.config).media) >
        Number(JSON.parse(responseMyPackage.currentOrder.config).mediaUsed)
    ) {
      return true;
    } else {
      return false;
    }
  };

  const handleSocketListenIO = () => {
    if (typeof chatIdBotBox.current === 'number') {
      socketRef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);

      socketRef.current?.on(`message-${chatIdBotBox.current}`, (res: any): void => {
        if (res.data.source && res.data.source.length > 0) {
          setDataSource({ message: res.data.source, id: 0 });
        } else if (res.data.message === '[DONE]') {
          setValueTyping((prev) => ({
            message: prev.message,
            id: res.data.assistant_chat_id ?? 0,
          }));
          setCompletedTyping(true);
          setIsDisableButtonSendMessage(true);
        } else {
          setValueTyping((prev) => ({ message: prev.message.concat(res.data.message), id: 0 }));
          setCompletedTyping(false);
        }
      });
    }
  };

  const handleSendMessage = (): void => {
    setValueTyping({ message: '', id: 0 });

    if (textareaRef.current && textareaRef.current.value.trim() !== '') {
      if (responseCreateNewChatBot) {
        const valueOfTextareaRef = textareaRef.current.value.trim();
        textareaRef.current.value = '';
        const contentBase64 = Buffer.from(valueOfTextareaRef.trim(), 'utf8').toString('base64').replaceAll(' ', '+');
        const dataString = contentBase64 + responseCreateNewChatBot.id + KEY_CAKEAI_CHAT;
        const hash = createHash('sha256').update(dataString).digest('hex');

        dispatch(
          addNewChatBotItem({
            chatId: responseCreateNewChatBot.id,
            content: contentBase64,
            hash,
            imageUrl: mediaUrl,
          }),
        );

        const addMessageList = async () => {
          await handleCallBack([
            ...messageList,
            {
              type: UserChatType.USER,
              id: 0,
              content: valueOfTextareaRef,
              imageUrl: mediaUrl,
            },
          ]);
          await setCompletedTyping(false);
        };
        addMessageList();

        dispatch(deleteFileUpload(undefined));

        setIsDisableButtonSendMessage(true);

        // handleSocketListenIO();
      } else {
        if (
          recorDataChatBot &&
          responseGetDetailChatBot &&
          responseGetDetailChatBot.length > 0 &&
          window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT)
        ) {
          dispatch(
            createNewChatBot({
              chatBotCode: recorDataChatBot.code,
              name: JSON.parse(`${window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT)}`).name,
              email: JSON.parse(`${window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT)}`).email,
            }),
          );
          // .unwrap()
          // .then(({ data }) => {
          //   if (data && typeof data.id === 'number') {
          //     window.localStorage.setItem('chatIdBotBox', String(data.id));
          //   }
          // });
        }
      }
    }
  };

  const handleKeyUpTextarea = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    setIsDisableButtonSendMessage(e.currentTarget.value.trim() === '');
    if (e.key === 'Shift') {
      setIsKeyDownShift(false);
    }
  };

  const handleKeyDownTextarea = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === 'Shift') {
      setIsKeyDownShift(true);
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!pendingSendMessage) {
        if (
          recorDataChatBot &&
          responseGetDetailChatBot &&
          responseGetDetailChatBot.length > 0 &&
          e.currentTarget.value.trim() !== '' &&
          window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT)
        ) {
          if (isKeyDownShift) {
            e.currentTarget.value = e.currentTarget.value + '\n';
          } else {
            handleSendMessage();
          }
        }
      }
    }
  };

  const handleToggleChatbotApp = async (): Promise<void> => {
    if (chatbotAppGroupRef.current) {
      // if (chatbotAppGroupRef.current.classList.contains(styles['show'])) {
      if (chatbotAppGroupToggle.current === false) {
        if (chatbotAppGroupRef.current.classList.contains(styles['app__group__mobile'])) {
          chatbotAppGroupRef.current.classList.remove(styles['app__group__mobile']);
        }
        chatbotAppGroupRef.current.classList.remove(styles['show']);
        chatbotAppGroupRef.current.classList.add(styles['hidden']);
        // } else if (chatbotAppGroupRef.current.classList.contains(styles['hidden'])) {
      } else if (chatbotAppGroupToggle.current === true) {
        if (chatbotAppGroupRef.current.classList.contains(styles['app__group__mobile'])) {
          chatbotAppGroupRef.current.classList.remove(styles['app__group__mobile']);
        }
        chatbotAppGroupRef.current.classList.remove(styles['hidden']);
        chatbotAppGroupRef.current.classList.add(styles['show']);
      }
      //  else {
      //   if (screenWidth !== 0 && screenWidth < 576) {
      //     chatbotAppGroupRef.current.classList.add(styles['hidden']);
      //   } else {
      //     chatbotAppGroupRef.current.classList.add(styles['show']);
      //   }
      // }
    }
    chatbotAppGroupToggle.current = !chatbotAppGroupToggle.current;
    setIsShowChatBot({
      isShowBoxMessage: !!window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT),
      isShowConfirmEmail: !!!window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT),
    });
    dispatch(deleteFileUpload(undefined));
  };

  const handleShowFullScreen = (): void => {
    if (chatbotAppGroupRef.current) {
      chatbotAppGroupRef.current.classList.remove(styles['hidden']);
      chatbotAppGroupRef.current.classList.remove(styles['show']);
      chatbotAppGroupRef.current.classList.add(styles['fullscreen']);
      setFullscreen(true);
    }
  };

  const handleCloseFullScreen = (): void => {
    if (chatbotAppGroupRef.current) {
      chatbotAppGroupRef.current.classList.remove(styles['fullscreen']);
      chatbotAppGroupRef.current.classList.add(styles['show']);
      setFullscreen(false);
    }
  };

  const handleSubmitForm = (values: any): void => {
    window.localStorage.setItem(KEY_CONFIRM_EMAIL_CHAT_BOT, JSON.stringify(values));

    setIsShowChatBot({
      isShowConfirmEmail: false,
      isShowBoxMessage: true,
    });
  };

  const handleBackChat = (orderClothers: boolean): void => {
    setChoeseClothers(undefined);
    dispatch(resetBookTicket());
    setChoeseTicket(undefined);
    setDataFlightFare({
      departureFlights: undefined,
      returnFlights: undefined,
    });
    if (orderClothers && responseCreateNewChatBot && choeseClothers) {
      const contentBase64 = Buffer.from(`Bạn đã đặt hàng thành công đơn hàng với mã là ${choeseClothers.code}`, 'utf8')
        .toString('base64')
        .replaceAll(' ', '+');
      const dataString = contentBase64 + responseCreateNewChatBot.id + KEY_CAKEAI_CHAT;
      const hash = createHash('sha256').update(dataString).digest('hex');
      dispatch(addAssistantItem({ chatId: responseCreateNewChatBot.id, content: contentBase64, hash }));
    }
    if (responseBookTicketChat && responseCreateNewChatBot) {
      const contentBase64 = Buffer.from(
        `${translation('chat_bot_text_56')} ${responseBookTicketChat.code}. ${translation('chat_bot_text_59')}`.trim(),
        'utf8',
      )
        .toString('base64')
        .replaceAll(' ', '+');
      setValueTyping({ message: '', id: 0 });

      const dataString = contentBase64 + responseCreateNewChatBot.id + KEY_CAKEAI_CHAT;
      const hash = createHash('sha256').update(dataString).digest('hex');
      dispatch(addAssistantItem({ chatId: responseCreateNewChatBot.id, content: contentBase64, hash }));
    }
  };

  const handleClickQuestion = (item: string) => {
    if (
      recorDataChatBot &&
      responseGetDetailChatBot &&
      responseGetDetailChatBot.length > 0 &&
      window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT) &&
      textareaRef.current
    ) {
      textareaRef.current.value = item;

      dispatch(
        createNewChatBot({
          chatBotCode: recorDataChatBot.code,
          name: JSON.parse(`${window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT)}`).name,
          email: JSON.parse(`${window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT)}`).email,
        }),
      );
    }
  };

  const handleClickTicket = (data: FlightFare) => {
    if (checkTypeFlightFare === OnewayTickets) {
      setChoeseTicket(data);
    } else if (checkTypeFlightFare === RoundtripTickets) {
      if (!dataFlightFare.departureFlights) {
        setDataFlightFare((prev) => ({ ...prev, departureFlights: data }));
        if (
          checkIsJson(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')) &&
          !checkSearchAndChoeseTicket.choeseTicket
        ) {
          handleCallBack([
            ...messageList,
            {
              type: UserChatType.USER,
              id: 0,
              content: translation('chat_bot_text_57'),
            },
            {
              type: UserChatType.BOT,
              id: 0,
              content: {
                flightFare: JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).data[0]
                  .returnFlights?.flightFare,
                type: KEY_FLIGHT_TICKET_PRODUCTION,
              },
            },
          ]);
          setCheckSearchAndChoeseTicket((prev) => ({ ...prev, choeseTicket: true }));
        }
      } else {
        setDataFlightFare((prev) => ({ ...prev, returnFlights: data }));
      }
    }
  };
  const handleClickClothers = (data: DataClothers) => {
    setChoeseClothers(data);
  };

  const handleCallBackValueTyping = useCallback(
    (stringResponse: string, index: number) => {
      setValueTyping({ id: 0, message: stringResponse.slice(0, index) });
    },
    [responseDetailBot],
  );

  const addMessageOpenChatBot = () => {
    const addMessage = (data: string, typeMessageBegins?: number) => {
      setCompletedTyping(false);

      let i = 0;
      const stringResponse = data;
      const intervalId = setInterval(() => {
        handleCallBackValueTyping(stringResponse, i);

        i++;

        if (i > stringResponse.length) {
          clearInterval(intervalId);
          setCompletedTyping(true);
          // const mappedItems: any = responseGetAllConversationsBot?.items
          //   ? responseGetAllConversationsBot?.items.map((item) => ({
          //       type: item.role === 'assistant' ? UserChatType.BOT : UserChatType.USER,
          //       id: item.id,
          //       content: item.title,
          //     }))
          //   : [];

          handleCallBack([
            {
              type: UserChatType.BOT,
              id: 0,
              content: stringResponse,
              typeMessageBegins,
            },
            // ...mappedItems,
          ]);
        }
      }, 50);
    };

    if (messageList.length <= 0 && !pendingGetDetailBot) {
      if (responseDetailBot && responseDetailBot.note) {
        // set data cho dữ liệu con chat bot
        setDataSettingBot(JSON.parse(responseDetailBot.note));
        if (JSON.parse(responseDetailBot.note) && JSON.parse(responseDetailBot.note).colorCode) {
          document.documentElement.style.setProperty(
            '--app-background-color',
            JSON.parse(responseDetailBot.note).colorCode,
          );
        }

        if (JSON.parse(responseDetailBot.note).message) {
          addMessage(JSON.parse(responseDetailBot.note).message, UserChatType.MESSAGE_START);
        } else {
          addMessage(translation('chat_bot_text_1'));
        }
      } else {
        addMessage(translation('chat_bot_text_1'));
      }
    }
  };

  const handleClickLink = useCallback((data: string) => {
    setUrlPage(data);
  }, []);

  const dataRenderMessage = useMemo(() => {
    return {
      dataSettingBot: dataSettingBot,
      // completedTyping: completedTyping,
      dataFlightFare: dataFlightFare,
      handleClickClothers: handleClickClothers,
      handleClickTicket: handleClickTicket,
      handleClickLink: handleClickLink,
    };
  }, [dataSettingBot]);

  useEffect((): ReturnType<EffectCallback> => {
    if (screenWidth !== 0 && screenWidth < 576 && chatbotAppGroupRef.current) {
      chatbotAppGroupRef.current.classList.add(styles['app__group__mobile']);
    }
    setIsShowChatBot({
      isShowBoxMessage: !!window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT),
      isShowConfirmEmail: !!!window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT),
    });

    // if (window.localStorage.getItem('chatIdBotBox')) {
    //   const idChatBotBox = Number(window.localStorage.getItem('chatIdBotBox'));

    //   chatIdBotBox.current = idChatBotBox;

    //   const dataString = idChatBotBox + String(KEY_CAKEAI_CHAT);
    //   const hash = createHash('sha256').update(dataString).digest('hex');
    //   dispatch(
    //     getAllConversationsBot({
    //       page: 0,
    //       chatId: idChatBotBox,
    //       hash,
    //       typeApi: TypeApi.GET_NEW,
    //     }),
    //   );
    // }

    return (): void => {
      dispatch(resetResponseAddNewChatBotItem(undefined));
      // handleToggleChatbotApp();
      dispatch(resetResponseCreateNewChatBot(undefined));
      chatIdBotBox.current = undefined;
      socketRef.current?.removeAllListeners(`message-${chatIdBotBox.current}`);
      socketRef.current?.disconnect();
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (responseDetailBot) {
      handleToggleChatbotApp();
    }
    addMessageOpenChatBot();
    return (): void => {
      if (responseDetailBot) {
        handleToggleChatbotApp();
      }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseDetailBot]);

  useEffect(() => {
    if (responseCreateNewChatBot) {
      chatIdBotBox.current = responseCreateNewChatBot.id;

      handleSendMessage();

      handleSocketListenIO();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseCreateNewChatBot]);

  useEffect((): any => {
    if (completedTyping && messageList.length > 1 && valueTyping.message.length > 0) {
      const isValid = checkIsJson(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, ''));

      if (isValid) {
        if (
          JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).data !== null &&
          JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).type ===
            KEY_FLIGHT_TICKET_PRODUCTION &&
          JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).data.length !== 0 &&
          JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).data[0].returnFlights
            ?.flightFare.length > 0
        ) {
          setCheckSearchAndChoeseTicket((prev) => ({ ...prev, searchTicket: true }));
          setCheckTypeFlightFare(RoundtripTickets);
        } else {
          setCheckTypeFlightFare(OnewayTickets);
        }
      }

      handleCallBack([
        ...messageList,
        {
          type: UserChatType.BOT,
          id: valueTyping.id,
          source: dataSource.message,
          content: isValid
            ? JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).data === null
              ? JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).type ===
                KEY_FLIGHT_TICKET_PRODUCTION
                ? translation('chat_bot_text_47')
                : JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).type ===
                    KEY_FASHION_PRODUCTION && 'Không có sản phẩm mà bạn cần'
              : JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).type ===
                KEY_FASHION_PRODUCTION
              ? JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).data.length === 0
                ? 'Không có sản phẩm mà bạn cần'
                : JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, ''))
              : JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).type ===
                KEY_FLIGHT_TICKET_PRODUCTION
              ? JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).data[0].departureFlights
                  ?.flightFare.length === 0
                ? translation('chat_bot_text_47')
                : {
                    flightFare: JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).data[0]
                      .departureFlights?.flightFare,
                    type: KEY_FLIGHT_TICKET_PRODUCTION,
                  }
              : JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')).type === KEY_ORDER &&
                JSON.parse(valueTyping.message.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, ''))
            : valueTyping.message,
        },
      ]);
      setIsDisableButtonSendMessage(true);
      handleScrollBottomBoxChat();
      setValueTyping({ message: '', id: 0 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completedTyping]);

  useEffect(() => {
    if (messageList.length > 0) {
      handleScrollBottomBoxChat();
    }
  }, [messageList, valueTyping]);

  useEffect(() => {
    if (
      selectedTab === 'KEY_DETAIL' &&
      ((screenWidth !== 0 && screenWidth <= 576) || (responseGetDetailChatBot && responseGetDetailChatBot.length > 0))
    ) {
      if (screenWidth !== 0 && screenWidth <= 576 && chatbotAppGroupRef.current) {
        chatbotAppGroupRef.current.classList.add(styles['app__group__mobile']);
      }
    }
    dispatch(resetBookTicket());

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTab, responseGetDetailChatBot]);

  return (
    <div className={styles['chatbot-app']}>
      {urlPage.length > 0 && (
        <div className={`${styles['chatbot-app__group']} ${styles['show']}`} style={{ zIndex: 200 }}>
          <div className="h-full flex flex-col">
            <div className="flex items-center justify-between px-2 py-1">
              <FontAwesomeIcon icon={faUpRightFromSquare} size="lg" onClick={() => window.open(urlPage)} />
              <div className="truncate w-1/2 text-center">{urlPage}</div>
              <FontAwesomeIcon icon={faCircleXmark} size="lg" onClick={() => setUrlPage('')} />
            </div>
            <iframe src={urlPage} className="flex-auto w-full" />
          </div>
        </div>
      )}
      <div
        className={styles['chatbot-app__group']}
        style={fullscreen ? { width: '100%' } : {}}
        ref={chatbotAppGroupRef}
      >
        <div
          className={styles['chatbot-app__header']}
          style={{
            backgroundColor: dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f',
          }}
        >
          <div className={styles['header__title']}>
            <IconChatBot />

            <div
              style={{
                color: dataSettingBot && dataSettingBot.codeTextColor ? dataSettingBot.codeTextColor : '#fff',
              }}
            >
              {responseDetailBot?.name}
            </div>
            <div
              className="text-sm"
              style={{
                color: dataSettingBot && dataSettingBot.codeTextColor ? dataSettingBot.codeTextColor : '#fff',
              }}
            >
              {(dataSettingBot && dataSettingBot.description) ?? responseDetailBot?.description}
            </div>
          </div>
          {fullscreen ? (
            <div className={styles['header__button_expand']} onClick={handleCloseFullScreen}>
              <FontAwesomeIcon icon={faDownLeftAndUpRightToCenter} />
            </div>
          ) : (
            <div className={styles['header__button_expand']} onClick={handleShowFullScreen}>
              <FontAwesomeIcon icon={faUpRightAndDownLeftFromCenter} />
            </div>
          )}
          <div className={styles['header__button_close']} onClick={handleToggleChatbotApp}>
            <span>x</span>
          </div>
        </div>
        {choeseClothers ? (
          <div className="flex flex-col h-full overflow-hidden">
            <OrderClothersForm
              choeseClothers={choeseClothers}
              dataSettingBot={undefined}
              handleBackChat={handleBackChat}
            />
          </div>
        ) : (
          <div
            className={styles['chatbot-app__body']}
            style={{
              scrollbarColor: dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f',
            }}
          >
            {isShowChatBot.isShowBoxMessage ? (
              <>
                {(
                  checkTypeFlightFare === OnewayTickets
                    ? choeseTicket
                    : dataFlightFare.departureFlights && dataFlightFare.returnFlights
                ) ? (
                  <>
                    <div className="flex flex-col h-full">
                      <div className="p-2">
                        <FontAwesomeIcon
                          onClick={() => handleBackChat(false)}
                          icon={faArrowLeft}
                          scale={4}
                          fontSize={20}
                          color="#343541"
                          style={{ cursor: 'pointer' }}
                        />
                      </div>
                      <div className="flex-auto overflow-auto ">
                        <BookTicketForm
                          choeseTicket={{
                            departureFlights:
                              checkTypeFlightFare === OnewayTickets ? choeseTicket : dataFlightFare.departureFlights,
                            returnFlights: dataFlightFare.returnFlights,
                          }}
                          dataSettingBot={dataSettingBot}
                          checkTypeFlightFare={checkTypeFlightFare}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-full flex flex-col">
                    <div className="flex flex-col justify-between p-3 flex-1 overflow-hidden">
                      <div className={styles['chatbot-app__box_message']}>
                        <ul className={styles['box_message__list']} ref={chatbotAppMessageListRef}>
                          {messageList.length > 0 &&
                            messageList.map(({ content, type, typeMessageBegins, id, source, imageUrl }, index) => (
                              <li
                                key={index}
                                className={`${styles.box_message__item} ${
                                  type === UserChatType.BOT ? styles['bot-message'] : styles['user-message']
                                }`}
                              >
                                {type === UserChatType.BOT ? (
                                  dataSettingBot && dataSettingBot.imageBot ? (
                                    <div
                                      className={styles['item-message__name']}
                                      style={{
                                        backgroundColor:
                                          dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '',
                                        marginBottom: dataCheckVoice(id) ? 48 : 0,
                                      }}
                                    >
                                      <Image unoptimized src={dataSettingBot.imageBot} alt="" width={36} height={36} />
                                    </div>
                                  ) : (
                                    <div
                                      className={styles['item-message__name']}
                                      style={{
                                        backgroundColor:
                                          dataSettingBot && dataSettingBot.colorCode
                                            ? dataSettingBot.colorCode
                                            : '#10a37f',
                                        marginBottom: dataCheckVoice(id) ? 48 : 0,
                                      }}
                                    >
                                      <IconChatBot />
                                    </div>
                                  )
                                ) : (
                                  fullscreen && (
                                    <div className={styles.image_name}>{authInformation?.name.substring(0, 2)}</div>
                                  )
                                )}

                                <div
                                  className={`flex flex-col gap-2 ${
                                    type === UserChatType.BOT ? 'items-start' : 'items-end'
                                  }`}
                                >
                                  {imageUrl && (
                                    <div className={styles['image-chatbot']}>
                                      <ImageAntd src={imageUrl} alt="" />
                                    </div>
                                  )}
                                  <RenderMessage
                                    content={content}
                                    source={source}
                                    type={type}
                                    id={id}
                                    completedTyping={true}
                                    typeMessageBegins={typeMessageBegins}
                                    {...dataRenderMessage}
                                  />
                                </div>
                              </li>
                            ))}
                          {!completedTyping && (
                            <li
                              className={`${styles['bot-message']} ${styles['box_message__item']} ${styles['loading-dots']}`}
                            >
                              <div
                                className={styles['item-message__name']}
                                style={{
                                  backgroundColor:
                                    dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f',
                                }}
                              >
                                {dataSettingBot && dataSettingBot.imageBot ? (
                                  <Image unoptimized src={dataSettingBot.imageBot} alt="" width={36} height={36} />
                                ) : (
                                  <IconChatBot />
                                )}
                              </div>
                              {valueTyping.message.length === 0 ? (
                                <div
                                  className={styles['item-message__message']}
                                  style={{
                                    backgroundColor:
                                      dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f',
                                    color:
                                      dataSettingBot && dataSettingBot.codeTextColor
                                        ? dataSettingBot.codeTextColor
                                        : '#fff',
                                  }}
                                >
                                  <span>.</span>
                                  <span>.</span>
                                  <span>.</span>
                                </div>
                              ) : (
                                <RenderMessage
                                  content={
                                    valueTyping.message.includes(THE_FIRST_MESSAGE_BELONGS_TO_JSON)
                                      ? translation('chat_bot_text_58')
                                      : valueTyping.message
                                  }
                                  type={UserChatType.BOT}
                                  id={0}
                                  typeMessageBegins={undefined}
                                  {...dataRenderMessage}
                                  completedTyping={false}
                                />
                              )}
                            </li>
                          )}
                          <div></div>
                        </ul>
                      </div>
                      {isShowChatBot.isShowBoxMessage && messageList.length <= 1 && (
                        <div className="text-center w-full px-[70px] mb-4 ali">
                          {dataSettingBot &&
                            dataSettingBot.frequentlyQuestion?.map((item: any, index: number) => (
                              <div
                                key={index}
                                className={`cursor-pointer mb-2 btn btn-neutral group w-full whitespace-nowrap rounded-xl text-center text-gray-700 border shadow-sm p-1 text-sm transition-transform transform md:whitespace-normal hover:bg-gray-100 md:w-50 md:text-sm`}
                                onClick={() => handleClickQuestion(item?.name)}
                                style={{
                                  borderColor:
                                    dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f',
                                }}
                              >
                                {item?.name}
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                    <div className={`${styles['chatbot-app__box_typing']} p-3 mb-[22px]`}>
                      {mediaUrl && (
                        <div className="pt-2 relative w-fit block">
                          <Image src={mediaUrl} width={40} height={40} className="rounded" alt="" />

                          <div
                            className="absolute top-[3px] bg-gray-300 rounded-full -right-1 w-3 h-3 flex justify-center items-center cursor-pointer"
                            onClick={handleDeleteImage}
                          >
                            <FontAwesomeIcon icon={faClose} className="text-[#000] text-[8px]" />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <div className="flex">
                          <label htmlFor="file-upload-chatbot" className="cursor-pointer flex items-center gap-2">
                            <Image src={attachFile} alt="" width={16} height={16} />
                          </label>
                          <input
                            id="file-upload-chatbot"
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={handleImageChange}
                          />
                        </div>
                        <div className={styles['box_typing__input']}>
                          <textarea
                            placeholder={`${
                              dataSettingBot && dataSettingBot.titleBox
                                ? dataSettingBot.titleBox
                                : translation('chat_bot_text_2')
                            }`}
                            required
                            ref={textareaRef}
                            onKeyDown={handleKeyDownTextarea}
                            onKeyUp={handleKeyUpTextarea}
                          ></textarea>
                        </div>
                        <div
                          className={`${styles['box_typing__button']} ${
                            isDisableButtonSendMessage ? styles['disable-typing__button'] : ''
                          }`}
                          onClick={handleSendMessage}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 14 14"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M12.9625 6.12425L2.43124 0.230502C2.25576 0.128175 2.05371 0.0806404 1.85102 0.0940046C1.64833 0.107369 1.45426 0.181021 1.29374 0.305502C1.1298 0.434844 1.01078 0.612541 0.953562 0.813364C0.896344 1.01419 0.903841 1.22793 0.974988 1.42425L2.73124 6.3305C2.74901 6.37942 2.78125 6.42177 2.82367 6.45191C2.8661 6.48206 2.9167 6.49857 2.96874 6.49925H7.48124C7.61098 6.4972 7.73668 6.54444 7.83296 6.63143C7.92924 6.71843 7.98893 6.83871 7.99999 6.968C8.00426 7.03624 7.99449 7.10464 7.97129 7.16895C7.94808 7.23327 7.91193 7.29214 7.86507 7.34194C7.8182 7.39173 7.76163 7.43138 7.69883 7.45844C7.63604 7.4855 7.56836 7.49939 7.49999 7.49925H2.96874C2.9167 7.49993 2.8661 7.51645 2.82367 7.54659C2.78125 7.57674 2.74901 7.61908 2.73124 7.668L0.974988 12.5743C0.922292 12.7254 0.906413 12.8869 0.928671 13.0454C0.950929 13.204 1.01068 13.3549 1.10297 13.4857C1.19525 13.6164 1.3174 13.7233 1.45928 13.7974C1.60116 13.8715 1.75867 13.9107 1.91874 13.9118C2.08907 13.911 2.25656 13.868 2.40624 13.7868L12.9625 7.87425C13.1171 7.78643 13.2458 7.65918 13.3352 7.50548C13.4247 7.35177 13.4718 7.1771 13.4718 6.99925C13.4718 6.8214 13.4247 6.64673 13.3352 6.49303C13.2458 6.33932 13.1171 6.21208 12.9625 6.12425Z"
                              fill={
                                dataSettingBot && dataSettingBot.colorCode
                                  ? `${dataSettingBot.colorCode}`
                                  : 'currentColor'
                              }
                            ></path>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className={`p-[12px] ${styles.scrollBar} overflow-y-auto h-full`}>
                <div className={styles['form-confirm-email']}>
                  <div className={styles['item-message__name']}>
                    <div className="mx-auto mb-4 w-[34px]">
                      <IconChatBot />
                    </div>
                  </div>
                  <div className="text-center font-medium text-sm mt-1 mb-3">{translation('chat_bot_text_3')}</div>
                  <Form form={form} layout="vertical" onFinish={handleSubmitForm}>
                    <Form.Item
                      name="name"
                      label={<div className="whitespace-nowrap">{translation('chat_bot_text_4')}</div>}
                      rules={[
                        {
                          required: true,
                          message: translation('chat_bot_text_5'),
                        },
                        {
                          whitespace: true,
                          message: translation('chat_bot_text_6'),
                        },
                      ]}
                    >
                      <Input placeholder={translation('chat_bot_text_7')} />
                    </Form.Item>
                    <Form.Item
                      name="email"
                      label="Email:"
                      rules={[
                        {
                          required: true,
                          message: translation('chat_bot_text_8'),
                        },
                        {
                          whitespace: true,
                          message: translation('chat_bot_text_6'),
                        },
                        {
                          type: 'email',
                          message: translation('chat_bot_text_9'),
                        },
                      ]}
                    >
                      <Input placeholder={translation('chat_bot_text_10')} />
                    </Form.Item>

                    <div className="text-center">
                      <Button
                        htmlType="submit"
                        style={{
                          backgroundColor:
                            dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f',
                          borderColor:
                            dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f',
                        }}
                        className="text-white"
                      >
                        {translation('chat_bot_text_11')}
                      </Button>
                    </div>
                  </Form>
                </div>
              </div>
            )}
            <div className="text-[#6b7280] Chain Security absolute bottom-[0px] text-center w-full left-[0px] bg-[#f7f8fa]">
              {translation('chat_bot_text_46')}&nbsp;
              <Link href="https://www.cakeai.vn/" target="_blank">
                <span className="font-semibold">cakeai.vn</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      <div
        className={`${styles['chatbot-app__button_open']} 
          // responseGetDetailChatBot && responseGetDetailChatBot.length > 0 ? '' : styles['chatbot-app__disable_btn_open']
        `}
      >
        <div
          className={styles['chatbot-app__button']}
          style={{
            backgroundColor: dataSettingBot && dataSettingBot.colorCode ? `${dataSettingBot.colorCode}` : '#10a37f',
          }}
          onClick={handleToggleChatbotApp}
        >
          {isShowChatBot ? (
            <Image
              src={dataSettingBot && dataSettingBot.urlIcon ? `${dataSettingBot.urlIcon}` : iconBotColor}
              className={styles.color_dark}
              alt=""
              width={24}
              height={24}
              unoptimized
            />
          ) : (
            <IconChatBot />
          )}
        </div>
      </div>
      {/* )} */}
    </div>
  );
};
export default ChatBotBox;
