'use client';

import type { EffectCallback, FC, KeyboardEvent } from 'react';
import type { Socket } from 'socket.io-client';

import type { ChatWithAssistantSocketRes } from '@/types/api';
import type { ChatItemConversationReq } from '@/types/api/chat';
import type { ChatWithAssistantComponentProps } from '@/types/components';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import type { HistoryConversationRef } from '../HistoryConversation/HistoryConversation';

import { faFileAlt, faFileAudio, faPaperPlane, faStop } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Form, Input } from 'antd';
import { clsx } from 'clsx';
import { createHash } from 'crypto';
import dayjs from 'dayjs';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

import {
  addAnswerChatStop,
  addNewChat,
  chatSelector,
  createNewChat,
  createNewConversationV2,
  deleteFileUpload,
  getAllConversations,
  resetAllConversations,
  updateIdForChat,
} from '@/api/chat';
import { configSelector, getConfig } from '@/api/config';
import { getSuggestionPrompt } from '@/api/prompt';
import { KEY_CAKEAI_CHAT, KEY_LOAD_GET_DATA_FIRST, LANGUAGE_VI, NEXT_PUBLIC_BASE_URL_SOCKET } from '@/config/constants';
import { ChatSource, ContentType, PromptType, TypeApi, TypeRoleString } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { checkIsJson, cleanFormData, tripleDESDecryptText, tripleDESEncryptText } from '@/utils';
import { useRouter as useRouterWithNextIntl } from 'nextjs-toploader/app';
import {
  handleToggleDisabledBtnSendMessage,
  handleToggleDisplayHistoryConversation,
  handleToggleDisplaySuggestionPrompt,
  handleToggleDisplayTitleMayIHelpYou,
  MESSAGE_CREATE_IMAGE,
  MESSAGE_DONE,
  MESSAGE_SEARCH_INTERNET,
} from './action';

import { HistoryConversation } from '../HistoryConversation';

import { getImageDetail, removeResponseUploadBackground } from '@/api/create-image';
import { isSupportedFile } from '@/utils/checkShowFile';
import { useBoolean } from 'usehooks-ts';
import cssModuleClasses from './ChatWithAssistant.module.scss';
import { Microphone } from './Microphone';

import { HistoryChatWithAssistant } from '../HistoryChat';
import { ModalAttachFile } from './ModalAttachFile';
import { ModelChatView } from './ModelChat';

import attachFile from '@/assets/icons/attach_file.svg';
import iconCheck from '@/assets/icons/icon-check.svg';
import { VoiceToText } from '@/components/VoiceToText';
import { SuggestionPrompt } from './SuggestionPrompt';

const { INDEX, CHAT_WITH_CHATGPT } = PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT;

const ChatWithAssistant: FC<ChatWithAssistantComponentProps> = () => {
  const t = useTranslations('ChatPage');
  const { resetTranscript, transcript, listening } = useSpeechRecognition();
  const [formChatWithAssistant] = Form.useForm();

  const nextIntlLocale = useLocale();

  const nextSearchParams = useSearchParams();
  const nextRouter = useRouterWithNextIntl();

  const dispatch = useAppDispatch();

  const { responseConfig, isFilterConfig } = useAppSelector(configSelector);
  const { responseUploadImage, responseUploadImageGemini, mediaUrl, responseNewChat } = useAppSelector(chatSelector);

  const socketIORef = useRef<Socket>(null);
  const chatWithAssistantId = useRef<number | undefined | null>(null);
  const chatWithUrlImage = useRef<string | undefined | null>(null);
  const isHoldShiftKey = useRef<boolean>(false);
  const currentPageHistoryConversation = useRef<number>(0);
  const valueAssistantTyping = useRef<string | undefined>(undefined);
  const historyConverstionRef = useRef<HistoryConversationRef>(null);
  const isCompleteAssistantTyping = useRef<boolean>(true);
  const isSourceChatRelation = useRef<number>(undefined);
  const isSourceModelChatRelation = useRef<string>(undefined);
  const isCheckSocketParallel = useRef<number>(0);
  const [sourceChat, setSourceChat] = useState<number>();
  const [modelChat, setModelChat] = useState<string>();
  const [modelTypeChat, setModelTypeChat] = useState<number>();
  const [sourceTypeChat, setSourceTypeChat] = useState<number>();

  const isShowAttachFile = useBoolean(false);
  const isShowHideButtonSend = useBoolean(false);
  const isShowScreenSpeech = useBoolean(false);
  const isPendingLoadText = useBoolean(false);

  const handleSetTimeOutToggleDisabledBtn = () => {
    setTimeout(() => {
      handleToggleDisabledBtnSendMessage(false);
    }, 100);
  };

  const handleStart = () => {
    resetTranscript();
    SpeechRecognition.startListening({ continuous: true, language: 'vi-VN' });
  };

  const handleStop = () => {
    SpeechRecognition.stopListening();

    if (formChatWithAssistant.getFieldValue('content')?.trim()) {
      handleSetTimeOutToggleDisabledBtn();
    }
  };

  const handleSaveTextMicro = () => {
    handleStop();
    const currentValue = formChatWithAssistant.getFieldValue('content') || '';
    const newValue = (currentValue + ' ' + transcript).trim();
    formChatWithAssistant.setFieldsValue({ content: newValue });
    resetTranscript();

    handleSetTimeOutToggleDisabledBtn();
  };

  const handleSelectSourceModelChat = (source: number, modelName: string) => {
    setSourceChat(source);
    setModelChat(modelName);
  };

  const handleSocketDisconnect = () => {
    if (socketIORef.current) {
      socketIORef.current.disconnect();
    }
  };

  const handleSocketConnect = () => {
    socketIORef.current?.connect();
  };

  const getSuffixMessageByConfig = (): string | undefined => {
    if (responseConfig && isFilterConfig) {
      const { language, tone, style, detail } = formChatWithAssistant.getFieldsValue();

      const getLanguageConfig = language?.trim()
        ? (nextIntlLocale === LANGUAGE_VI ? 'Vui lòng phản hồi bằng ngôn ngữ ' : 'Please respond in language ') +
          language?.trim()
        : '';
      const getToneConfig = tone?.trim()
        ? (nextIntlLocale === LANGUAGE_VI ? ',giọng điệu ' : ',tone ') + tone?.trim()
        : '';
      const getStyleConfig = style?.trim()
        ? (nextIntlLocale === LANGUAGE_VI ? ',phong cách ' : ',style ') + style?.trim()
        : '';
      const getDetailConfig = detail?.trim()
        ? (nextIntlLocale === LANGUAGE_VI ? '. Trả lời ' : '. Reply ') + detail?.trim()
        : '';

      return getLanguageConfig + getToneConfig + getStyleConfig + getDetailConfig;
    }

    return undefined;
  };

  const handleShowAttachFile = () => {
    isShowAttachFile.setTrue();
  };

  const handleCloseModal = () => {
    isShowAttachFile.setFalse();
  };

  const handleDeleteFile = () => {
    dispatch(deleteFileUpload(undefined));
  };

  const handleGetHistoryConversation = (): void => {
    if (typeof chatWithAssistantId.current === 'number') {
      const hash = createHash('sha256')
        .update(chatWithAssistantId.current + KEY_CAKEAI_CHAT)
        .digest('hex');

      dispatch(
        getAllConversations({
          hash,
          page: currentPageHistoryConversation.current,
          chatId: chatWithAssistantId.current,
          typeApi: TypeApi.GET_NEW,
        }),
      );
    }
  };

  const handleGetAndSetDefaultConfig = (): void => {
    dispatch(getConfig())
      .unwrap()
      .then((res) => {
        if (res) {
          if (res.language && res.language.length > 0) {
            formChatWithAssistant.setFieldValue('language', res.language[0].en);
          }

          if (res.detail && res.detail.length > 0) {
            formChatWithAssistant.setFieldValue('detail', res.detail[1]?.en);
          }

          if (res.style && res.style.length > 0) {
            formChatWithAssistant.setFieldValue('style', res.style[0]?.en);
          }

          if (res.tone && res.tone.length > 0) {
            formChatWithAssistant.setFieldValue('tone', res.tone[0]?.en);
          }
        }
      });
  };

  // const handleSelectSuggestionPrompt = ( id: number): void => {
  //   const { INDEX, SMART_ASSISTANT } = PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT;

  //   const encryptPromptId = window.encodeURIComponent(tripleDESEncryptText(id.toString())!);
  //   nextRouter.push(INDEX + SMART_ASSISTANT + '/' + encryptPromptId);
  // };

  const handleStopAnswer = () => {
    socketIORef.current?.disconnect();

    if (valueAssistantTyping.current?.trim()) {
      const content = Buffer.from(valueAssistantTyping.current, 'utf8').toString('base64').replaceAll(' ', '+');
      const hash = createHash('sha256')
        .update(content + chatWithAssistantId.current + KEY_CAKEAI_CHAT)
        .digest('hex');

      const payload: ChatItemConversationReq = {
        content,
        title: valueAssistantTyping.current,
        chatId: chatWithAssistantId.current!,
        hash,
        model: isSourceModelChatRelation.current ? isSourceModelChatRelation.current : modelChat,
        chatSource: typeof isSourceChatRelation.current !== 'number' ? sourceChat : isSourceChatRelation.current,
      };

      dispatch(addAnswerChatStop(payload))
        .unwrap()
        .then(() => {})
        .catch(() => {})
        .finally(() => {
          isCheckSocketParallel.current = isCheckSocketParallel.current + 1;
          isPendingLoadText.setFalse();
        });
    }

    valueAssistantTyping.current = undefined;

    if (historyConverstionRef.current) {
      historyConverstionRef.current.handleSetValueAssistantTyping(undefined);
      historyConverstionRef.current.handleSearchInternetLoading(false);
      historyConverstionRef.current.handleSetFunctionName(undefined);
    }

    isCompleteAssistantTyping.current = true;
    isSourceChatRelation.current = undefined;
    isSourceModelChatRelation.current = undefined;
  };

  const handleSourceChatRelation = (value: number, model: string, modelType: number) => {
    isSourceChatRelation.current = value;
    isSourceModelChatRelation.current = model;
    setModelTypeChat(modelType);
    setSourceTypeChat(value);
  };

  const handleConnectSocketIO = (): Promise<void> => {
    return new Promise((resolve) => {
      if (!socketIORef.current) {
        socketIORef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);
      }

      if (socketIORef.current.connected) {
        resolve();
      } else {
        socketIORef.current.on('connect', () => {
          resolve();
        });
        socketIORef.current.connect();
      }
    });
  };

  const handleListenSocketIO = async (): Promise<void> => {
    if (typeof chatWithAssistantId.current === 'number') {
      await handleConnectSocketIO();

      if (socketIORef.current) {
        const eventName = `message-${chatWithAssistantId.current}`;
        socketIORef.current.removeAllListeners(eventName);
        if (socketIORef.current.listeners(eventName).length <= 0) {
          socketIORef.current.on(eventName, (res: ChatWithAssistantSocketRes) => {
            if (res.data) {
              const newSocketId = res.data.id;

              if (!isCheckSocketParallel.current || newSocketId >= isCheckSocketParallel.current) {
                isCheckSocketParallel.current = newSocketId;

                if (
                  res.data.functionName === MESSAGE_SEARCH_INTERNET ||
                  res.data.functionName === MESSAGE_CREATE_IMAGE
                ) {
                  historyConverstionRef.current?.handleSetFunctionName(res.data.functionName);
                  historyConverstionRef.current?.handleSearchInternetLoading(true);
                }

                if (historyConverstionRef.current) {
                  historyConverstionRef.current.handleToggleBotThinking(false);
                  // historyConverstionRef.current.handleScrollBottomListMessage();
                }

                if (res.data.message !== MESSAGE_DONE) {
                  if (typeof valueAssistantTyping.current !== 'undefined') {
                    historyConverstionRef.current?.handleSearchInternetLoading(false);
                    historyConverstionRef.current?.handleSetFunctionName(undefined);
                    valueAssistantTyping.current += res.data.message;
                  } else {
                    valueAssistantTyping.current = res.data.message;
                  }

                  if (historyConverstionRef.current) {
                    historyConverstionRef.current.handleSetValueAssistantTyping(valueAssistantTyping.current);
                  }
                } else {
                  if (valueAssistantTyping.current?.trim()) {
                    const content = Buffer.from(valueAssistantTyping.current, 'utf8')
                      .toString('base64')
                      .replaceAll(' ', '+');
                    const hash = createHash('sha256')
                      .update(content + chatWithAssistantId.current + KEY_CAKEAI_CHAT)
                      .digest('hex');

                    const payload: ChatItemConversationReq = {
                      content,
                      title: valueAssistantTyping.current,
                      chatId: chatWithAssistantId.current!,
                      hash,
                      model: isSourceModelChatRelation.current ? isSourceModelChatRelation.current : modelChat,
                      chatSource:
                        typeof isSourceChatRelation.current !== 'number' ? sourceChat : isSourceChatRelation.current,
                    };

                    dispatch(addAnswerChatStop(payload))
                      .unwrap()
                      .then(() => {})
                      .catch(() => {})
                      .finally(() => {
                        isCheckSocketParallel.current = isCheckSocketParallel.current + 1;
                        isPendingLoadText.setFalse();
                      });

                    dispatch(updateIdForChat({ idChat: res.data.id }));

                    valueAssistantTyping.current = undefined;

                    if (historyConverstionRef.current) {
                      historyConverstionRef.current.handleSetValueAssistantTyping(undefined);
                      historyConverstionRef.current.handleSearchInternetLoading(false);
                      historyConverstionRef.current.handleSetFunctionName(undefined);
                    }

                    isCompleteAssistantTyping.current = true;
                    isSourceChatRelation.current = undefined;
                    isSourceModelChatRelation.current = undefined;
                  }
                }
              }
            }
          });
        }
      }
    }
  };

  const handleCreateNewConversationV2 = (title: string, content: string, promptId?: number): void => {
    // handleSocketConnect();
    if (typeof chatWithAssistantId.current === 'number') {
      if (!isPendingLoadText.value) {
        isPendingLoadText.setTrue();
      }

      const contentBase64 = Buffer.from(content.trim(), 'utf8').toString('base64').replaceAll(' ', '+');

      const payload: ChatItemConversationReq = {
        content: contentBase64,
        promptId,
        title,
        chatId: chatWithAssistantId.current,
        hash: createHash('sha256')
          .update(contentBase64 + chatWithAssistantId.current + KEY_CAKEAI_CHAT)
          .digest('hex'),
        mediaId: responseUploadImageGemini ? [responseUploadImageGemini.id] : null,
        type:
          chatWithUrlImage.current || responseUploadImage
            ? ContentType.IMAGES
            : responseUploadImageGemini
            ? ContentType.FILE
            : ContentType.TEXT,
        chatSource: sourceChat,
      };

      payload['model'] = modelChat;

      dispatch(createNewConversationV2(cleanFormData(payload)))
        .unwrap()
        .then(() => {})
        .catch(() => {
          if (historyConverstionRef.current) {
            historyConverstionRef.current.handleToggleBotThinking(false);
          }
          isPendingLoadText.setFalse();
        });
      handleDeleteFile();
    }
  };

  const handleSendMessage = async (): Promise<void> => {
    if (formChatWithAssistant.getFieldValue('content')?.trim()) {
      isPendingLoadText.setTrue();
      handleToggleDisplayTitleMayIHelpYou(false);
      handleToggleDisplayHistoryConversation(true);
      handleToggleDisplaySuggestionPrompt(false);

      const payload = {
        title: formChatWithAssistant.getFieldValue('content')?.trim(),
        source: sourceChat,
      };

      formChatWithAssistant.setFieldsValue({ content: undefined });
      isShowHideButtonSend.setFalse();

      // handleToggleDisabledBtnSendMessage(true);

      isCompleteAssistantTyping.current = false;

      dispatch(
        addNewChat({
          chatId: Number(chatWithAssistantId.current || 0),
          content: payload.title,
          title: payload.title,
          type: responseUploadImage
            ? ContentType.IMAGES
            : responseUploadImageGemini
            ? ContentType.FILE
            : ContentType.TEXT,
          createdAt: dayjs().format(),
          deleted: false,
          id: Number(responseNewChat?.data?.userId || 0),
          role: TypeRoleString.USER,
          updatedAt: dayjs().format(),
          userId: 0,
          files: responseUploadImageGemini && [responseUploadImageGemini],
          boolean: 'false',
        }),
      );

      if (historyConverstionRef.current) {
        historyConverstionRef.current.handleToggleBotThinking(true);
        historyConverstionRef.current.handleSetChatSource(sourceChat!);
        historyConverstionRef.current.handleSetScrollOnTop(true);
      }

      if (typeof chatWithAssistantId.current !== 'number') {
        try {
          const res = await dispatch(createNewChat(payload)).unwrap();

          if (res.data && res.data.data && typeof res.data.data.id === 'number') {
            chatWithAssistantId.current = res.data.data.id;

            await handleListenSocketIO();

            await new Promise((resolve) => setTimeout(resolve, 100));

            handleCreateNewConversationV2(payload.title, payload.title + getSuffixMessageByConfig());

            const encryptChatId = window.encodeURIComponent(
              tripleDESEncryptText(Number(chatWithAssistantId.current).toString()) as string,
            );
            nextRouter.replace(`${INDEX}${CHAT_WITH_CHATGPT}?q=${encryptChatId}`);
          }
        } catch (error) {
          console.log(error);
          if (historyConverstionRef.current) {
            historyConverstionRef.current.handleToggleBotThinking(false);
          }
          isPendingLoadText.setFalse();
        }
      } else {
        await handleListenSocketIO();
        await new Promise((resolve) => setTimeout(resolve, 50));

        handleCreateNewConversationV2(payload.title, payload.title + getSuffixMessageByConfig());
      }

      // if (typeof chatWithAssistantId.current !== 'number') {
      //   dispatch(createNewChat({ payload }))
      //     .unwrap()
      //     .then((res) => {
      //       if (res.data && typeof res.data.id === 'number') {
      //         chatWithAssistantId.current = res.data.id;
      //         handleCreateNewConversationV2(payload.title, payload.title + getSuffixMessageByConfig());

      //         const encryptChatId = window.encodeURIComponent(
      //           tripleDESEncryptText(Number(chatWithAssistantId.current).toString()) as string,
      //         );

      //         nextRouter.replace(`${INDEX}${CHAT_WITH_CHATGPT}?q=${encryptChatId}`);
      //       }
      //     })
      //     .catch(() => {
      //       if (historyConverstionRef.current) {
      //         historyConverstionRef.current.handleToggleBotThinking(false);
      //       }
      //       isPendingLoadText.setFalse();
      //     });
      // } else {
      //   handleCreateNewConversationV2(payload.title, payload.title + getSuffixMessageByConfig());
      //   handleListenSocketIO();
      // }
    }
  };

  const handleComposerSpeech = (): void => {
    if (typeof chatWithAssistantId.current !== 'number') {
      const payload = {
        title: '',
        source: sourceChat,
      };

      dispatch(createNewChat(payload))
        .unwrap()
        .then((res) => {
          if (res.data && res.data.data && typeof res.data.data.id === 'number') {
            chatWithAssistantId.current = res.data.data.id;
            isShowScreenSpeech.setTrue();
          }
        });
    } else {
      isShowScreenSpeech.setTrue();
    }
  };

  const handleCloseSpeech = () => {
    isShowScreenSpeech.setFalse();
  };

  const classIconSend = (() => {
    if (sourceChat === ChatSource.GPT) {
      return cssModuleClasses['input-typing__icon-send--active'];
    }

    if (!isShowHideButtonSend.value) {
      return isPendingLoadText.value
        ? cssModuleClasses['input-typing__icon-send--active']
        : cssModuleClasses['input-typing__icon-send--disabled'];
    }

    return cssModuleClasses['input-typing__icon-send--active'];
  })();

  const handleKeyUpInputTyping = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    const inputTypingElement = e.target as HTMLTextAreaElement;

    if (e.key === 'Shift' && isHoldShiftKey.current) {
      isHoldShiftKey.current = false;
    }

    if (inputTypingElement) {
      if (inputTypingElement.value?.trim()) {
        if (sourceChat === ChatSource.GPT) {
          isShowHideButtonSend.setTrue();
        }

        handleToggleDisabledBtnSendMessage(false);
      } else {
        if (sourceChat === ChatSource.GPT) {
          isShowHideButtonSend.setFalse();
        } else {
          handleToggleDisabledBtnSendMessage(true);
        }
      }
    }
  };

  const handleKeyDownInputTyping = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    const inputTypingElement = e.target as HTMLTextAreaElement;

    if (e.key === 'Shift') {
      isHoldShiftKey.current = true;
    } else if (e.key === 'Enter') {
      if (inputTypingElement?.value?.trim()) {
        if (!isHoldShiftKey.current && isCompleteAssistantTyping.current) {
          e.preventDefault();
          e.stopPropagation();

          handleToggleDisplayTitleMayIHelpYou(false);

          handleSendMessage();
        }
      } else {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  // gửi tin nhắn có hình ảnh -> hình ảnh lấy từ phần tạo hình ảnh
  useEffect(() => {
    if (nextSearchParams.has('i') && nextSearchParams.get('i')) {
      dispatch(
        getImageDetail({
          id: Number(window.decodeURIComponent(tripleDESDecryptText(nextSearchParams.get('i')!) as string)),
        }),
      )
        .unwrap()
        .then(({ data }) => {
          if (data && data.pathFile && checkIsJson(data.pathFile)) {
            const mediaUrl = JSON.parse(data.pathFile).generated_images[0].url;

            const payload = {
              title: t('text_content_articles'),
              source: sourceChat,
            };

            if (historyConverstionRef.current) {
              historyConverstionRef.current.handleToggleBotThinking(true);
            }

            dispatch(
              addNewChat({
                chatId: Number(chatWithAssistantId.current || 0),
                content: payload.title,
                title: payload.title,
                type: ContentType.IMAGES,
                createdAt: dayjs().format(),
                deleted: false,
                id: Number(responseNewChat?.data?.userId || 0),
                role: TypeRoleString.USER,
                updatedAt: dayjs().format(),
                userId: 0,
                mediaUrl,
                boolean: 'false',
              }),
            );

            dispatch(createNewChat(payload))
              .unwrap()
              .then((res) => {
                if (res.data && res.data.data && typeof res.data.data.id === 'number') {
                  chatWithAssistantId.current = res.data.data.id;
                  chatWithUrlImage.current = mediaUrl;
                  handleCreateNewConversationV2(payload.title, payload.title + getSuffixMessageByConfig());

                  nextRouter.replace(
                    `${INDEX}${CHAT_WITH_CHATGPT}?q=${window.encodeURIComponent(
                      tripleDESEncryptText(Number(chatWithAssistantId.current).toString()) as string,
                    )}`,
                  );
                }
              });
          }
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextSearchParams.get('i')]);

  useEffect((): void => {
    // handleToggleDisplayTitleMayIHelpYou(!nextSearchParams.has('q'));
    handleToggleDisplayHistoryConversation(nextSearchParams.has('q'));
    // handleToggleDisplaySuggestionPrompt(!nextSearchParams.has('q'));

    if (nextSearchParams.has('q') && nextSearchParams.get('q')) {
      if (socketIORef.current && !socketIORef.current.connected) {
        handleSocketConnect();
      }

      chatWithAssistantId.current = Number(
        window.decodeURIComponent(tripleDESDecryptText(nextSearchParams.get('q')!) as string),
      );

      handleToggleDisplaySuggestionPrompt(false);
      handleToggleDisplayTitleMayIHelpYou(false);
      dispatch(removeResponseUploadBackground(undefined));

      handleListenSocketIO();
    } else {
      chatWithUrlImage.current = undefined;
      chatWithAssistantId.current = undefined;
      handleSocketDisconnect();
      dispatch(getSuggestionPrompt({ types: [PromptType.GPT, PromptType.DEFAULT] }));
      dispatch(resetAllConversations(undefined));
      handleToggleDisplaySuggestionPrompt(true);
      handleToggleDisplayTitleMayIHelpYou(true);
      if (historyConverstionRef.current) {
        historyConverstionRef.current.handleSetScrollOnTop(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextSearchParams.get('q')]);

  useEffectOnce((): ReturnType<EffectCallback> => {
    handleGetAndSetDefaultConfig();

    const nextSearchParams = new URLSearchParams(window.location.search);

    if (nextSearchParams.has('q')) {
      chatWithAssistantId.current = Number(
        window.decodeURIComponent(tripleDESDecryptText(nextSearchParams.get('q')!) as string),
      );
      handleGetHistoryConversation();
    }

    return () => {
      if (window.localStorage.getItem(KEY_LOAD_GET_DATA_FIRST)) {
        window.localStorage.removeItem(KEY_LOAD_GET_DATA_FIRST);
      }
      if (historyConverstionRef.current) {
        historyConverstionRef.current.handleSetScrollOnTop(false);
      }

      handleSocketDisconnect();
      handleDeleteFile();
    };
  });

  useEffect(() => {
    return () => {
      if (socketIORef.current) {
        socketIORef.current.removeAllListeners();
        socketIORef.current.disconnect();
      }
    };
  }, []);

  // const getUIDescriptionPrompt = (promptRes: PromptRes): string | null => {
  //   if (promptRes.descriptionVi) {
  //     const parseDes = JSON.parse(promptRes.descriptionVi);

  //     return parseDes.description;
  //   }

  //   return null;
  // };

  return (
    <>
      <div className="block md:hidden fixed top-0 w-full h-10 bg-[#029697]"></div>
      <div className={clsx('w-full h-full overflow-hidden', cssModuleClasses['chat-with-assistant__wrap'])}>
        <div
          className={clsx(
            `h-full flex-row overflow-hidden`,
            !isShowScreenSpeech.value ? 'flex' : 'hidden',
            cssModuleClasses['chat-with-assistant__container'],
          )}
        >
          <HistoryChatWithAssistant />
          {/* <ModelChatWithAI /> */}
          {/* <ModelChatWithAssistant chatSoucre={chatSource} historyConverstionRef={historyConverstionRef} /> */}

          <div className={clsx('p-3 lg:p-4 mt-4 md:mt-0', cssModuleClasses['chat-with-assistant__chat-body'])}>
            <div className={clsx('h-full', cssModuleClasses['chat-body__wrap'])}>
              <div
                className={clsx(
                  'flex flex-col justify-between h-full w-full',
                  cssModuleClasses['chat-body__container'],
                )}
              >
                <div
                  className={clsx(
                    'text-center mb-3 mx-auto w-full flex flex-col gap-4',
                    cssModuleClasses['chat-body__title-may-i-help-you'],
                    // cssModuleClasses['chat-body__title-may-i-help-you--hidden'],
                  )}
                >
                  <div className={cssModuleClasses['title-welcome']}>
                    <span>&quot;{t('text_title_1')}&quot;</span>
                  </div>

                  <div className="flex justify-center gap-2.5 items-center">
                    <div className="bg-[#FFFEDA] rounded-[5px] text-[#047CC0] px-2">{t('text_title_2')}</div>
                    <div className="bg-[#F4F4F6] rounded-[5px] px-2">
                      <span className="text-[#1A1A1A] font-bold">41.80 M</span>
                      <span className="text-[#1A1A1A] ml-1">{t('text_title_3')}</span>
                    </div>
                  </div>

                  <div className="text-[#1A1A1A] font-semibold text-base max-w-52 mx-auto lg:max-w-full">
                    {t('text_title_4')}
                  </div>

                  <SuggestionPrompt />
                </div>

                <div
                  className={clsx(
                    'flex-1 overflow-hidden mx-auto w-full md:w-4/5',
                    cssModuleClasses['chat-body__history-conversation'],
                    cssModuleClasses['chat-body__history-conversation--hidden'],
                  )}
                >
                  <HistoryConversation
                    ref={historyConverstionRef}
                    chatAssistantId={chatWithAssistantId.current}
                    chatSource={sourceChat}
                    handleListenSocket={handleListenSocketIO}
                    socketRef={socketIORef}
                    handleSourceChatRelation={handleSourceChatRelation}
                    handleSetPending={() => isPendingLoadText.setTrue()}
                    handleSetPause={() => isPendingLoadText.setFalse()}
                    handleSocketConnect={handleSocketConnect}
                  />
                </div>

                <div className="mx-auto w-full md:w-4/5 ">
                  <Form
                    form={formChatWithAssistant}
                    autoComplete="off"
                    className={clsx(cssModuleClasses['chat-body__form'])}
                  >
                    <div className={clsx(cssModuleClasses['chat-body-form__wrap'])}>
                      <div className={clsx(cssModuleClasses['chat-body__input-group'])}>
                        <div className={clsx('flex items-center gap-x-3', cssModuleClasses['input-group__wrap'])}>
                          <div className={clsx('relative flex-1', cssModuleClasses['input-group__input-box'])}>
                            {mediaUrl && (
                              <div className="pt-2 pl-4">
                                {isSupportedFile(mediaUrl) ? (
                                  <div className="bg-[#f1f1f1] px-2 py-[5px] relative rounded-md flex w-[300px] gap-3 items-center">
                                    <div className="bg-[#10a37f] w-9 h-9 rounded-lg flex justify-center items-center">
                                      <FontAwesomeIcon
                                        icon={mediaUrl.toLowerCase().endsWith('.ogg') ? faFileAudio : faFileAlt}
                                        className="text-lg text-white"
                                      />
                                    </div>
                                    <div className="flex-1 w-[200px]">
                                      <div className="whitespace-nowrap overflow-hidden text-ellipsis">
                                        {responseUploadImageGemini?.nameFile}
                                      </div>
                                      <div className="uppercase">
                                        {responseUploadImageGemini?.nameFile.split('.').pop()}
                                      </div>
                                    </div>
                                    <div
                                      onClick={handleDeleteFile}
                                      className="cursor-pointer absolute top-[-4px] right-[-8px] w-4 h-4 flex justify-center items-center rounded-full bg-[#bdbcbc] text-white"
                                    >
                                      x
                                    </div>
                                  </div>
                                ) : (
                                  <div className="relative w-fit">
                                    <Image
                                      src={mediaUrl}
                                      alt="images"
                                      width={40}
                                      height={40}
                                      className="rounded-[4px]"
                                    />
                                    <div
                                      onClick={handleDeleteFile}
                                      className="cursor-pointer absolute top-[-4px] right-[-8px] w-4 h-4 flex justify-center items-center rounded-full bg-[#bdbcbc] text-white"
                                    >
                                      x
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                            <div className={clsx(cssModuleClasses['input-typing__wrap'])}>
                              {listening ? (
                                <div className="py-[17.5px]">
                                  <div className={cssModuleClasses['audio-wave']}>
                                    {[...Array(20)].map((_, i) => (
                                      <span
                                        key={i}
                                        className={`w-1 bg-indigo-600 animate-wave`}
                                        style={{ animationDelay: `${i * 0.15}s` }}
                                      ></span>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <Form.Item name="content" className={cssModuleClasses['input-typing__input']}>
                                  <Input.TextArea
                                    autoSize={{ minRows: 1, maxRows: 3 }}
                                    onKeyDown={handleKeyDownInputTyping}
                                    onKeyUp={handleKeyUpInputTyping}
                                    placeholder={t('text_ask_message')}
                                  />
                                </Form.Item>
                              )}

                              <div className="flex items-center gap-2 pb-2 justify-between">
                                {sourceChat === ChatSource.GPT || sourceChat === ChatSource.GEMINI ? (
                                  <div
                                    className={clsx(
                                      'flex items-center left-2 top-1/2 w-6 h-6',
                                      cssModuleClasses['input-group__attach-file'],
                                    )}
                                  >
                                    <div className="flex">
                                      <Image
                                        src={attachFile}
                                        alt=""
                                        onClick={handleShowAttachFile}
                                        className="cursor-pointer"
                                      />

                                      {isShowAttachFile.value && (
                                        <ModalAttachFile keyChatBot={sourceChat} onClose={handleCloseModal} />
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div></div>
                                )}

                                <div className="flex items-center gap-1.5">
                                  <VoiceToText handleStart={handleStart} handleStop={handleStop} />

                                  {listening && (
                                    <div className="w-8 h-8 flex items-center justify-center hover:cursor-pointer hover:bg-gray-200 rounded-full">
                                      <Image src={iconCheck} alt="" onClick={handleSaveTextMicro} />
                                    </div>
                                  )}

                                  <div
                                    className={clsx(
                                      listening ? 'hidden' : 'flex',
                                      'w-8 h-8',
                                      cssModuleClasses['input-typing__icon-send'],
                                      classIconSend,
                                    )}
                                  >
                                    <button
                                      className={clsx(
                                        'flex justify-center items-center w-full h-full',
                                        cssModuleClasses['icon-send__wrap'],
                                      )}
                                      onClick={
                                        isPendingLoadText.value
                                          ? handleStopAnswer
                                          : sourceChat === ChatSource.GPT
                                          ? isShowHideButtonSend.value
                                            ? handleSendMessage
                                            : handleComposerSpeech
                                          : handleSendMessage
                                      }
                                    >
                                      {isPendingLoadText.value ? (
                                        <FontAwesomeIcon icon={faStop} />
                                      ) : sourceChat === ChatSource.GPT ? (
                                        isShowHideButtonSend.value ? (
                                          <FontAwesomeIcon icon={faPaperPlane} className="text-white" />
                                        ) : (
                                          <svg
                                            width="24"
                                            height="24"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                          >
                                            <path
                                              d="M9.5 4C8.67157 4 8 4.67157 8 5.5V18.5C8 19.3284 8.67157 20 9.5 20C10.3284 20 11 19.3284 11 18.5V5.5C11 4.67157 10.3284 4 9.5 4Z"
                                              fill="currentColor"
                                            ></path>
                                            <path
                                              d="M13 8.5C13 7.67157 13.6716 7 14.5 7C15.3284 7 16 7.67157 16 8.5V15.5C16 16.3284 15.3284 17 14.5 17C13.6716 17 13 16.3284 13 15.5V8.5Z"
                                              fill="currentColor"
                                            ></path>
                                            <path
                                              d="M4.5 9C3.67157 9 3 9.67157 3 10.5V13.5C3 14.3284 3.67157 15 4.5 15C5.32843 15 6 14.3284 6 13.5V10.5C6 9.67157 5.32843 9 4.5 9Z"
                                              fill="currentColor"
                                            ></path>
                                            <path
                                              d="M19.5 9C18.6716 9 18 9.67157 18 10.5V13.5C18 14.3284 18.6716 15 19.5 15C20.3284 15 21 14.3284 21 13.5V10.5C21 9.67157 20.3284 9 19.5 9Z"
                                              fill="currentColor"
                                            ></path>
                                          </svg>
                                        )
                                      ) : (
                                        <FontAwesomeIcon icon={faPaperPlane} className="text-white" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                            {/* {nextSearchParams.has('q') && nextSearchParams.get('q') ? null : ( */}
                            <ModelChatView
                              isModelChat={modelTypeChat}
                              isSourceChat={sourceTypeChat}
                              handleSelect={handleSelectSourceModelChat}
                            />
                            {/* )} */}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Form>
                </div>
              </div>
            </div>
          </div>
          {/* </div> */}
        </div>

        {isShowScreenSpeech.value && (
          <Microphone handleCloseSpeech={handleCloseSpeech} chatIdWithAssistant={chatWithAssistantId.current} />
        )}
      </div>
    </>
  );
};

export default ChatWithAssistant;
