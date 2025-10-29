'use client';

import type { ChangeEvent, EffectCallback, FC, KeyboardEvent, MouseEvent } from 'react';

import type { ChatWithAssistantSocketRes } from '@/types/api';
import type { ChatItemConversationReq } from '@/types/api/chat';
import type { AttributeObjId, DetailDescriptionRes } from '@/types/api/prompt';

import { clsx } from 'clsx';
import { createHash } from 'crypto';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

import {
  faFileAlt,
  faFileAudio,
  faFileVideo,
  faPaperPlane,
  faPlay,
  faStop,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Form, Input, message, notification, Select, Spin, Switch } from 'antd';

import Image from 'next/image';

import {
  addAnswerChatStop,
  addNewChat,
  chatSelector,
  createNewChat,
  createNewConversationV2,
  deleteFileUpload,
  deleteFileUploadAssistant,
  getAllConversations,
  resetAllConversations,
  uploadFileByChat,
  uploadFilesAssistant,
} from '@/api/chat';
import { getDetailPrompt, promptSelector, resetResponseDetail } from '@/api/prompt';
import { KEY_CAKEAI_CHAT, KEY_LOAD_GET_HISTORY_CHAT, NEXT_PUBLIC_BASE_URL_SOCKET } from '@/config/constants';
import {
  ChatSource,
  ContentType,
  PromptAttributeType,
  PromptWorkflowType,
  TypeApi,
  TypeRoleString,
} from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { usePathname, useRouter } from '@/i18n/routing';
import {
  cleanFormData,
  convertToInternationalCurrencySystem,
  tripleDESDecryptText,
  tripleDESEncryptText,
} from '@/utils';
import { getModelChatWithAssistant, MESSAGE_DONE } from '../../components/ChatWithAssistant/action';

import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { useBoolean } from 'usehooks-ts';

import { VoiceToText } from '@/components/VoiceToText';

import attachFile from '@/assets/icons/attach_file.svg';
import iconCheck from '@/assets/icons/icon-check.svg';
import iconUploadFile from '@/assets/icons/icon-upload-file.svg';
import { ButtonCustom } from '@/components/CustomButton';
import { isSupportedFile } from '@/utils/checkShowFile';
import { BoxListMessageAssistant } from '../components/BoxListMessageAssistant';
import { HistoryConversationRef } from '../components/BoxListMessageAssistant/BoxListMessageAssistant';
import { HistoryChatAssistantByAI } from '../components/HistoryChat';
import cssModuleClasses from './SmartAssistantByAI.module.scss';

const videoExtensions = ['.mp4', '.mpeg', '.mov', '.avi', '.x-flv', '.mpg', '.webm', '.wmv', '.3gpp'];

const SmartAssistantAnswered: FC<{ assistantIdRent?: number; randomId?: number }> = ({ assistantIdRent, randomId }) => {
  const t = useTranslations('ChatPage');
  const { resetTranscript, transcript, listening } = useSpeechRecognition();

  const dispatch = useAppDispatch();
  const {
    responseGetAllConversations,
    resMediaAssistant,
    responseUploadImage,
    pendingUploadImage,
    mediaUrl,
    responseUploadImageGemini,
  } = useAppSelector(chatSelector);
  const { resDetailPrompt, pendingGetDetailPrompt, resCreatePrompt, resUpdatePrompt } = useAppSelector(promptSelector);

  const [formChatAiva] = Form.useForm();
  const [formSendMessage] = Form.useForm();
  const nextRouter = useRouter();
  const nextParams = useParams();
  const searchParams = useSearchParams();
  const pathName = usePathname();

  const valueAssistantTyping = useRef<string | undefined>(undefined);
  const socketIORef = useRef<Socket>(null);
  const chatWithAssistantAnsweredId = useRef<number | undefined | null>(null);
  const isHoldShiftKey = useRef<boolean>(false);
  const historyConverstionRef = useRef<HistoryConversationRef>(null);
  const timerId = useRef<ReturnType<typeof setTimeout>>(null);
  const isPendingChat = useBoolean(false);
  const isDisableButton = useBoolean(true);
  const isComposing = useBoolean(false);
  const isPendingStopText = useBoolean(false);
  // const isDrawerInfoPrompt = useBoolean(false);
  const [fileName, setFileName] = useState<{ file: string; index: number }[] | undefined>([]);
  const loadingUploadIndex = useRef<number | undefined>(undefined);
  const [dataDetailsPrompt, setDataDetailsPrompt] = useState<DetailDescriptionRes>();
  // const [sourceChat, setSourceChat] = useState<number>();
  // const [modelChat, setModelChat] = useState<string>();

  // const handleSelect = () => {
  //   // setSourceChat(sourceChat);
  //   // setModelChat(modelChat);
  // };

  const handleUploadFileAssistant = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    if (files.length > 10) {
      notification.error({ message: '', description: 'Bạn chỉ được chọn tối đa 10 file!', duration: 5 });
      e.target.value = '';
      return;
    }

    const fileList = Array.from(files);

    dispatch(
      uploadFilesAssistant({
        file: fileList,
        source: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? ChatSource.GEMINI : ChatSource.GPT,
      }),
    );
  };

  const handleDeleteFile = (id?: number) => {
    dispatch(deleteFileUploadAssistant({ id: id }));
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = event.target.files?.[0];
    loadingUploadIndex.current = index;
    if (file) {
      const dataAttributes = [...formChatAiva.getFieldValue('attributeObjIds')];

      dispatch(
        uploadFileByChat({
          file,
          source: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? ChatSource.GEMINI : ChatSource.GPT,
        }),
      )
        .unwrap()
        .then(({ data }) => {
          loadingUploadIndex.current = undefined;
          if (data && dataAttributes[index]) {
            dataAttributes[index] = {
              ...dataAttributes[index],
              name: 'file dữ liệu trên',
            };

            setFileName((prev) => [...(prev || []), { file: file.name, index }]);

            formChatAiva.setFieldsValue({ attributeObjIds: dataAttributes });
          }
        })
        .catch(() => {
          loadingUploadIndex.current = undefined;
        });
    } else {
      loadingUploadIndex.current = undefined;
    }
  };

  const handleRemoveFile = (index: number) => {
    const dataAttributes = [...formChatAiva.getFieldValue('attributeObjIds')];

    if (dataAttributes[index]) {
      dataAttributes[index] = {
        ...dataAttributes[index],
        name: undefined,
      };

      setFileName(fileName?.filter((item) => item.index !== index));

      formChatAiva.setFieldsValue({ attributeObjIds: dataAttributes });
      dispatch(deleteFileUpload(undefined));
    }
  };

  const handleStart = () => {
    resetTranscript();
    SpeechRecognition.startListening({ continuous: true, language: 'vi-VN' });
  };

  const handleStop = () => {
    SpeechRecognition.stopListening();

    if (formSendMessage.getFieldValue('content')?.trim() && responseGetAllConversations) {
      isDisableButton.setFalse();
    }
  };

  const handleSaveTextMicro = () => {
    handleStop();
    const currentValue = formSendMessage.getFieldValue('content') || '';
    const newValue = (currentValue + ' ' + transcript).trim();
    formSendMessage.setFieldsValue({ content: newValue });
    resetTranscript();

    if (responseGetAllConversations) {
      isDisableButton.setFalse();
    }
  };

  const handleConnectSocketIO = (): void => {
    if (!socketIORef.current) {
      socketIORef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);
    }
  };

  const handleListenSocketIO = () => {
    if (typeof chatWithAssistantAnsweredId.current === 'number') {
      handleConnectSocketIO();

      if (socketIORef.current) {
        if (socketIORef.current.listeners(`message-${chatWithAssistantAnsweredId.current}`).length <= 0) {
          socketIORef.current.on(
            `message-${chatWithAssistantAnsweredId.current}`,
            (res: ChatWithAssistantSocketRes) => {
              if (res.data) {
                if (historyConverstionRef.current) {
                  historyConverstionRef.current.handleToggleBotThinking(false);
                }

                handleScrollBottomListMessage();

                if (res.data.message !== MESSAGE_DONE) {
                  if (typeof valueAssistantTyping.current !== 'undefined') {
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
                      .update(content + chatWithAssistantAnsweredId.current + KEY_CAKEAI_CHAT)
                      .digest('hex');

                    const payload: ChatItemConversationReq = {
                      content,
                      title: valueAssistantTyping.current,
                      chatId: chatWithAssistantAnsweredId.current!,
                      hash,
                      model: resDetailPrompt?.data
                        ? getModelChatWithAssistant(resDetailPrompt?.data?.sourceChat)
                        : getModelChatWithAssistant(ChatSource.GPT),
                      chatSource: ChatSource.GPT,
                    };

                    dispatch(addAnswerChatStop(payload))
                      .unwrap()
                      .finally(() => {
                        isPendingStopText.setFalse();
                      });

                    valueAssistantTyping.current = undefined;
                    isPendingChat.setFalse();

                    if (historyConverstionRef.current) {
                      historyConverstionRef.current.handleSetValueAssistantTyping(undefined);
                    }
                  }
                }
              }
            },
          );
        }
      }
    }
  };

  const handleAddNewChat = (title: string, type?: string) => {
    dispatch(
      addNewChat({
        chatId: Number(chatWithAssistantAnsweredId.current || 0),
        content: '',
        title,
        createdAt: dayjs().format(),
        role: TypeRoleString.USER,
        deleted: false,
        id: 0,
        updatedAt: dayjs().format(),
        files:
          type && mediaUrl
            ? [responseUploadImageGemini]
            : resMediaAssistant && resMediaAssistant.length > 0
            ? resMediaAssistant
            : undefined,
        type: responseUploadImage
          ? ContentType.IMAGES
          : responseUploadImageGemini || (resMediaAssistant && resMediaAssistant.length > 0)
          ? ContentType.FILE
          : ContentType.TEXT,
      }),
    );
  };

  const handleCreateNewConversationV2 = (title: string, content: string, type?: string) => {
    if (typeof chatWithAssistantAnsweredId.current === 'number') {
      if (!isPendingStopText.value) {
        isPendingStopText.setTrue();
      }
      socketIORef.current?.connect();
      const contentBase64 = Buffer.from(content.trim(), 'utf8').toString('base64').replaceAll(' ', '+');

      const payload: ChatItemConversationReq = {
        content: contentBase64,
        title,
        chatId: chatWithAssistantAnsweredId.current,
        hash: createHash('sha256')
          .update(contentBase64 + chatWithAssistantAnsweredId.current + KEY_CAKEAI_CHAT)
          .digest('hex'),
        chatSource: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? ChatSource.GEMINI : ChatSource.GPT,
        mediaId:
          responseUploadImageGemini && type
            ? [responseUploadImageGemini.id]
            : resMediaAssistant && resMediaAssistant.length > 0
            ? resMediaAssistant.map((item) => item.id)
            : null,
        type: responseUploadImage
          ? ContentType.IMAGES
          : responseUploadImageGemini || (resMediaAssistant && resMediaAssistant.length > 0)
          ? ContentType.FILE
          : ContentType.TEXT,
        allowSearch: formSendMessage.getFieldValue('allowSearch') || false,
      };

      payload['model'] = resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? 'gemini-2.5-flash' : 'gpt-4.1';

      dispatch(createNewConversationV2(cleanFormData(payload)))
        .unwrap()
        .then(() => {})
        .catch(() => {
          if (historyConverstionRef.current) {
            historyConverstionRef.current.handleToggleBotThinking(false);
          }
          isPendingStopText.setFalse();
          // dispatch(checkShowModalPackage(true));
        });

      dispatch(deleteFileUploadAssistant(undefined));
      dispatch(deleteFileUpload(undefined));
    }
  };

  const handleSendForm = () => {
    formChatAiva
      .validateFields()
      .then(() => {
        if (dataDetailsPrompt) {
          isPendingStopText.setTrue();
          const { attributeObjIds } = formChatAiva.getFieldsValue();

          const data: AttributeObjId[] = attributeObjIds;

          const updatedData = {
            ...dataDetailsPrompt,
            children: dataDetailsPrompt.children.map((child) => {
              return {
                ...child,
                promptObjId: {
                  ...child.promptObjId,
                  content:
                    child.promptObjId &&
                    child.promptObjId.attributeObjIds &&
                    child.promptObjId.attributeObjIds.length > 0
                      ? child.promptObjId.attributeObjIds
                          .map((item, index) => `${item.name}:${data[index]?.name || ''}`)
                          .join('\n')
                      : child.content,
                },
              };
            }),
          };

          const payload = {
            title: dataDetailsPrompt.name,
            source: ChatSource.PROMPT_WORKFLOW,
            promptId: resDetailPrompt?.data?.id,
            categoryId: resDetailPrompt?.data?.categoryId,
          };

          if (typeof chatWithAssistantAnsweredId.current !== 'number') {
            dispatch(createNewChat(payload))
              .unwrap()
              .then((res) => {
                isPendingChat.setTrue();
                if (res.data && res.data.data && typeof res.data.data.id === 'number') {
                  chatWithAssistantAnsweredId.current = res.data.data.id;
                  const content = updatedData.children[0].promptObjId.content!;

                  const encryptChatId = window.encodeURIComponent(
                    tripleDESEncryptText(Number(chatWithAssistantAnsweredId.current).toString()) as string,
                  );

                  const queryString = searchParams.toString();
                  const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;
                  nextRouter.replace(`${fullPath}${queryString ? '&' : '?'}q=${encryptChatId}`);

                  handleAddNewChat(content, 'CHAT_FORM');

                  handleCreateNewConversationV2(
                    content,
                    content + '.Vui lòng phản hồi bằng ngôn ngữ Tiếng Việt',
                    'CHAT_FORM',
                  );

                  handleListenSocketIO();
                }
              })
              .catch(() => {
                isPendingStopText.setFalse();
                isPendingChat.setFalse();
              });
          }
        }
      })
      .catch(() => {});
  };

  const handleSuggestChat = (item: string) => {
    isPendingStopText.setTrue();
    handleAddNewChat(item);
    if (historyConverstionRef.current) {
      historyConverstionRef.current.handleToggleBotThinking(true);
    }
    const payload = {
      title: item,
      source: ChatSource.PROMPT_WORKFLOW,
      promptId: resDetailPrompt?.data?.id,
      categoryId: resDetailPrompt?.data?.categoryId,
    };

    if (typeof chatWithAssistantAnsweredId.current !== 'number') {
      dispatch(createNewChat(payload))
        .unwrap()
        .then((res) => {
          isPendingChat.setTrue();
          isDisableButton.setTrue();
          if (res.data && res.data.data && typeof res.data.data.id === 'number') {
            chatWithAssistantAnsweredId.current = res.data.data.id;

            const encryptChatId = window.encodeURIComponent(
              tripleDESEncryptText(Number(chatWithAssistantAnsweredId.current).toString()) as string,
            );

            const queryString = searchParams.toString();
            const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;
            nextRouter.replace(`${fullPath}${queryString ? '&' : '?'}q=${encryptChatId}`);

            handleCreateNewConversationV2(item, item + '.Vui lòng phản hồi bằng ngôn ngữ Tiếng Việt');

            handleListenSocketIO();
          }
        })
        .catch(() => {
          // dispatch(checkShowModalPackage(true));
          isPendingStopText.setFalse();
          isPendingChat.setFalse();
        });
    }
  };

  const handleSendMess = () => {
    if (formSendMessage.getFieldValue('content')?.trim()) {
      isDisableButton.setTrue();
      isPendingChat.setTrue();
      isPendingStopText.setTrue();
      if (historyConverstionRef.current) {
        historyConverstionRef.current.handleToggleBotThinking(true);
      }

      const payload = {
        title: formSendMessage.getFieldValue('content')?.trim(),
        source: ChatSource.PROMPT_WORKFLOW,
        promptId: resDetailPrompt?.data?.id,
        categoryId: resDetailPrompt?.data?.categoryId,
      };

      formSendMessage.setFieldsValue({ content: undefined });

      handleAddNewChat(payload.title);

      if (typeof chatWithAssistantAnsweredId.current !== 'number') {
        dispatch(createNewChat(payload))
          .unwrap()
          .then((res) => {
            if (res.data && res.data.data && typeof res.data.data.id === 'number') {
              chatWithAssistantAnsweredId.current = res.data.data.id;

              const encryptChatId = window.encodeURIComponent(
                tripleDESEncryptText(Number(chatWithAssistantAnsweredId.current).toString()) as string,
              );

              const queryString = searchParams.toString();
              const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;
              nextRouter.replace(`${fullPath}${queryString ? '&' : '?'}q=${encryptChatId}`);

              handleCreateNewConversationV2(
                payload.title,
                payload.title + '.Vui lòng phản hồi bằng ngôn ngữ Tiếng Việt',
              );
              handleListenSocketIO();
            }
          })
          .catch(() => {
            isPendingStopText.setFalse();
            // dispatch(checkShowModalPackage(true));
          });
      } else {
        handleCreateNewConversationV2(payload.title, payload.title + '.Vui lòng phản hồi bằng ngôn ngữ Tiếng Việt');
        handleListenSocketIO();
      }
    } else {
      message.error(t('text_placeholder_error'));
    }
  };

  const handleStopAnswer = () => {
    socketIORef.current?.disconnect();

    if (valueAssistantTyping.current?.trim()) {
      const content = Buffer.from(valueAssistantTyping.current, 'utf8').toString('base64').replaceAll(' ', '+');
      const hash = createHash('sha256')
        .update(content + chatWithAssistantAnsweredId.current + KEY_CAKEAI_CHAT)
        .digest('hex');

      const payload: ChatItemConversationReq = {
        content,
        title: valueAssistantTyping.current,
        chatId: chatWithAssistantAnsweredId.current!,
        hash,
        model: getModelChatWithAssistant(ChatSource.GPT),
        chatSource: ChatSource.GPT,
      };

      dispatch(addAnswerChatStop(payload))
        .unwrap()
        .finally(() => {
          isPendingStopText.setFalse();
        });
    }

    valueAssistantTyping.current = undefined;

    if (historyConverstionRef.current) {
      historyConverstionRef.current.handleSetValueAssistantTyping(undefined);
    }
  };

  const handleKeyUpInputTyping = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    const inputTypingElement = e.target as HTMLTextAreaElement;

    if (e.key === 'Shift' && isHoldShiftKey.current) {
      isHoldShiftKey.current = false;
    }

    if (inputTypingElement) {
      if (inputTypingElement.value?.trim()) {
        isDisableButton.setFalse();
      } else {
        isDisableButton.setTrue();
      }
    }
  };

  const handleKeyDownInputTyping = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    const inputTypingElement = e.target as HTMLTextAreaElement;

    if (e.key === 'Shift') {
      isHoldShiftKey.current = true;
    } else if (e.key === 'Enter' && !isComposing.value) {
      if (inputTypingElement?.value?.trim()) {
        if (!isHoldShiftKey.current) {
          e.preventDefault();
          e.stopPropagation();

          handleSendMess();
        }
      } else {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  const handleScrollBottomListMessage = (): void => {
    const listMessageElementParent: HTMLDivElement | null = document.querySelector(
      `div.${cssModuleClasses['history-conversation__prompt']}`,
    );

    const listMessageElement: HTMLDivElement | null = document.querySelector(
      `div.${cssModuleClasses['result-chat-aiva']}`,
    );

    if (listMessageElementParent && listMessageElement) {
      listMessageElementParent.scrollTop = listMessageElement.scrollHeight;
    }
  };

  useEffect((): void => {
    if (
      responseGetAllConversations &&
      responseGetAllConversations.items &&
      responseGetAllConversations.items.length > 0
    ) {
      timerId.current = setTimeout(() => {
        handleScrollBottomListMessage();
      }, 500);
    }
  }, [responseGetAllConversations]);

  // const handleClickDrawer = (value: boolean) => {
  //   isDrawerInfoPrompt.setValue(value);
  // };

  useEffect((): void => {
    const promptId = nextParams['prompt-id'];

    if (promptId || assistantIdRent) {
      dispatch(
        getDetailPrompt({
          id: promptId
            ? Number(tripleDESDecryptText(window.decodeURIComponent(promptId as string)))
            : Number(assistantIdRent),
        }),
      )
        .unwrap()
        .then(({ data }) => {
          if (data) {
            if (data.descriptionVi) {
              const dataJson: DetailDescriptionRes = JSON.parse(data.descriptionVi);

              const formValues =
                dataJson.children &&
                dataJson.children.length > 0 &&
                dataJson.children[0].promptObjId &&
                Array.isArray(dataJson.children[0].promptObjId.attributeObjIds)
                  ? dataJson.children[0].promptObjId.attributeObjIds.map(() => ({ name: undefined }))
                  : [];

              formChatAiva.setFieldValue('attributeObjIds', formValues);

              setDataDetailsPrompt(dataJson);
            }
          }
        });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assistantIdRent, randomId, resCreatePrompt, resUpdatePrompt]);

  useEffect((): void => {
    if (searchParams.has('q') && searchParams.get('q')) {
      chatWithAssistantAnsweredId.current = Number(
        window.decodeURIComponent(tripleDESDecryptText(searchParams.get('q')!) as string),
      );
    } else {
      if (
        dataDetailsPrompt &&
        dataDetailsPrompt.children &&
        dataDetailsPrompt.children.length > 0 &&
        dataDetailsPrompt.children[0].promptObjId &&
        dataDetailsPrompt.children[0].promptObjId.attributeObjIds &&
        dataDetailsPrompt.children[0].promptObjId.attributeObjIds.length > 0
      ) {
        formChatAiva.setFieldsValue({
          attributeObjIds: dataDetailsPrompt.children[0].promptObjId.attributeObjIds.map(() => ({ name: undefined })),
        });
      }

      setFileName([]);
      socketIORef.current?.disconnect();
      chatWithAssistantAnsweredId.current = undefined;
      dispatch(deleteFileUploadAssistant(undefined));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get('q')]);

  useEffectOnce((): ReturnType<EffectCallback> => {
    const nextSearchParams = new URLSearchParams(window.location.search);

    if (nextSearchParams.has('q')) {
      chatWithAssistantAnsweredId.current = Number(
        window.decodeURIComponent(tripleDESDecryptText(nextSearchParams.get('q')!) as string),
      );

      const hash = createHash('sha256')
        .update(chatWithAssistantAnsweredId.current + KEY_CAKEAI_CHAT)
        .digest('hex');

      dispatch(
        getAllConversations({
          hash,
          page: 0,
          chatId: chatWithAssistantAnsweredId.current,
          typeApi: TypeApi.GET_NEW,
        }),
      );
    }

    return () => {
      if (window.localStorage.getItem(KEY_LOAD_GET_HISTORY_CHAT)) {
        window.localStorage.removeItem(KEY_LOAD_GET_HISTORY_CHAT);
      }
      if (socketIORef.current) {
        socketIORef.current.disconnect();
      }

      if (typeof timerId.current === 'number') {
        clearTimeout(timerId.current);
      }

      dispatch(resetAllConversations(undefined));
      dispatch(deleteFileUpload(undefined));
      dispatch(deleteFileUploadAssistant(undefined));
      dispatch(resetResponseDetail(undefined));
    };
  });

  return (
    <div className="flex flex-1 overflow-hidden">
      {!assistantIdRent && <HistoryChatAssistantByAI />}
      <div className={clsx(`lg:h-full flex flex-col flex-1 overflow-hidden lg:overflow-auto`)}>
        {/* {!assistantIdRent && <HeaderPrompt handleClickDrawer={handleClickDrawer} />} */}
        <div className="flex-1 flex overflow-hidden">
          <div className={clsx('h-full overflow-auto flex-1', !assistantIdRent ? 'p-3 lg:p-5' : '')}>
            {pendingGetDetailPrompt ? (
              <div className="h-full flex justify-center items-center">
                <Spin />
              </div>
            ) : (
              dataDetailsPrompt && (
                <div className={clsx(cssModuleClasses['main-chat-aiva'])}>
                  <div className="flex-1 flex flex-col overflow-hidden w-full lg:w-4/5 mx-auto">
                    <div
                      className={clsx(
                        'flex-1 overflow-y-auto flex flex-col',
                        cssModuleClasses['history-conversation__prompt'],
                      )}
                    >
                      <div className="flex flex-col items-center gap-3 mb-6">
                        <h2 className=" mt-2 text-lg font-semibold text-black">{resDetailPrompt?.data?.titleVi}</h2>
                        {resDetailPrompt?.data?.descriptionVi?.trim() && (
                          <div
                            className="mt-2 py-3 px-4  rounded-lg text-center text-black max-w-4xl"
                            dangerouslySetInnerHTML={{
                              __html: JSON.parse(resDetailPrompt.data.descriptionVi)
                                ?.description?.trim()
                                .replaceAll('\n', '<br />'),
                            }}
                          />
                        )}
                        <div className=" grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-6 text-sm text-gray-700 max-w-lg mx-auto">
                          <div className="flex justify-center items-center gap-1">
                            <Image
                              src={'/icons/icon_like.svg'}
                              alt="icon like"
                              width={16}
                              height={16}
                              className="inline-block"
                            />
                            Thích: {convertToInternationalCurrencySystem(Number(resDetailPrompt?.data?.numSaved) || 0)}
                          </div>
                          <div className="flex justify-center items-center gap-1">
                            <Image
                              src="/icons/icon_user1.svg"
                              alt="icon like"
                              width={16}
                              height={16}
                              className="inline-block"
                            />
                            <span className="whitespace-nowrap">
                              Người dùng:{' '}
                              {convertToInternationalCurrencySystem(Number(resDetailPrompt?.data?.numberUser) || 0)}
                            </span>
                          </div>
                          <div className="flex justify-center items-center gap-1">
                            <Image
                              src="/icons/icon_message.svg"
                              alt="icon like"
                              width={16}
                              height={16}
                              className="inline-block"
                            />
                            <span className="whitespace-nowrap">
                              Trò chuyện:{' '}
                              {convertToInternationalCurrencySystem(Number(resDetailPrompt?.data?.numberUse) || 0)}
                            </span>
                          </div>
                          {/* <div className="flex justify-center items-center gap-1">
                            <Image
                              src="/icons/icon_share.svg"
                              alt="icon like"
                              width={16}
                              height={16}
                              className="inline-block"
                            />
                            <span className="whitespace-nowrap">
                              Chia sẻ: 0
                              {convertToInternationalCurrencySystem(Number(resDetailPrompt?.data?.numberShare) || 0)}
                            </span>
                          </div> */}
                        </div>
                      </div>

                      {dataDetailsPrompt &&
                      dataDetailsPrompt.children &&
                      dataDetailsPrompt.children.length > 0 &&
                      dataDetailsPrompt.children[0].promptObjId &&
                      dataDetailsPrompt.children[0].promptObjId.attributeObjIds &&
                      dataDetailsPrompt.children[0].promptObjId.attributeObjIds.length > 0 ? (
                        <Form layout="vertical" form={formChatAiva} className="w-full">
                          <Form.List name="attributeObjIds">
                            {(fields) => (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                {fields.map(({ key, name, ...restField }, index) => (
                                  <Form.Item
                                    key={key}
                                    {...restField}
                                    name={[name, 'name']}
                                    label={
                                      <span className="text-black font-medium">
                                        {dataDetailsPrompt.children[0].promptObjId?.attributeObjIds[index].name}
                                      </span>
                                    }
                                    rules={[{ required: true, message: t('text_placeholder_error') }]}
                                  >
                                    {dataDetailsPrompt.children[0].promptObjId?.attributeObjIds[index].type ===
                                    PromptAttributeType.Select ? (
                                      <Select
                                        placeholder="Chọn dữ liệu"
                                        options={
                                          dataDetailsPrompt.children[0].promptObjId?.attributeObjIds[index].options
                                        }
                                        showSearch
                                      />
                                    ) : dataDetailsPrompt.children[0].promptObjId?.attributeObjIds[index].type ===
                                      PromptAttributeType.File ? (
                                      <div className="border border-dashed border-[#303030] rounded-lg h-8 px-3">
                                        {loadingUploadIndex.current === index && pendingUploadImage ? (
                                          <div className="h-full flex justify-center items-center">
                                            <Spin />
                                          </div>
                                        ) : fileName && fileName.find((item) => item.index === index) ? (
                                          <div className="flex justify-between items-center h-full">
                                            <div className="overflow-hidden text-ellipsis">
                                              {fileName.find((item) => item.index === index)?.file}
                                            </div>
                                            <FontAwesomeIcon
                                              icon={faXmark}
                                              className="text-lg cursor-pointer"
                                              onClick={() => handleRemoveFile(index)}
                                            />
                                          </div>
                                        ) : (
                                          <>
                                            <label
                                              htmlFor={`file-input-${index}`}
                                              className="cursor-pointer flex items-center gap-2 h-full justify-center"
                                            >
                                              <div className="flex justify-center gap-2 items-center h-full">
                                                <Image src={iconUploadFile} alt="" className="w-6 h-6" />
                                                <span>Tải tập tin lên</span>
                                              </div>
                                            </label>
                                            <input
                                              id={`file-input-${index}`}
                                              type="file"
                                              accept={
                                                resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO
                                                  ? 'video/mp4, video/mpeg, video/mov, video/avi, video/x-flv, video/mpg, video/webm, video/wmv, video/3gpp'
                                                  : '.pdf, .jpg, .jpeg, .png'
                                              }
                                              style={{ display: 'none' }}
                                              onChange={(e) => handleImageChange(e, index)}
                                            />
                                          </>
                                        )}
                                      </div>
                                    ) : (
                                      <Input
                                        placeholder="Nhập nội dung"
                                        // rows={1}
                                        className="px-3 py-2 rounded-lg border border-gray-300 w-full resize-none"
                                      />
                                    )}
                                  </Form.Item>
                                ))}
                              </div>
                            )}
                          </Form.List>

                          {!searchParams.has('q') && !searchParams.get('q') && (
                            <div className="flex justify-center mt-6">
                              <ButtonCustom onClick={handleSendForm} icon={<FontAwesomeIcon icon={faPlay} />}>
                                Bắt đầu
                              </ButtonCustom>
                            </div>
                          )}
                        </Form>
                      ) : (
                        !responseGetAllConversations &&
                        dataDetailsPrompt.quickMessages &&
                        dataDetailsPrompt.quickMessages.length > 0 && (
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4 ">
                            {dataDetailsPrompt.quickMessages.map(
                              (item, index) =>
                                index < 4 && (
                                  <div
                                    key={index}
                                    onClick={() => handleSuggestChat(item)}
                                    className="border border-solid border-[#3B3C3E4D] rounded-xl p-3 cursor-pointer"
                                  >
                                    <span className="text-[#686D72] text-xs">{item}</span>
                                  </div>
                                ),
                            )}
                          </div>
                        )
                      )}

                      <div
                        className={clsx(
                          cssModuleClasses['result-chat-aiva'],
                          responseGetAllConversations &&
                            responseGetAllConversations.items &&
                            responseGetAllConversations.items.length > 0
                            ? 'opacity-100'
                            : 'opacity-0',
                        )}
                      >
                        <BoxListMessageAssistant ref={historyConverstionRef} />
                      </div>
                    </div>
                  </div>

                  {((dataDetailsPrompt &&
                    (!dataDetailsPrompt.children ||
                      (dataDetailsPrompt.children &&
                        dataDetailsPrompt.children.length > 0 &&
                        dataDetailsPrompt.children[0].promptObjId &&
                        dataDetailsPrompt.children[0].promptObjId.attributeObjIds &&
                        dataDetailsPrompt.children[0].promptObjId.attributeObjIds.length <= 0))) ||
                    (searchParams.has('q') && searchParams.get('q'))) && (
                    <div className={clsx('pt-6', `w-full lg:w-4/5 mx-auto `)}>
                      <Form form={formSendMessage}>
                        <div className={clsx(cssModuleClasses['input-typing__wrap'])}>
                          {resMediaAssistant && resMediaAssistant.length > 0 && (
                            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2">
                              {resMediaAssistant.map((item) => (
                                <div key={item.id}>
                                  {isSupportedFile(item.originUrl) ? (
                                    <div className="bg-[#f1f1f1] px-2 py-[5px] relative rounded-md flex w-[300px] gap-3 items-center">
                                      <div className="bg-[#10a37f] w-9 h-9 rounded-lg flex justify-center items-center">
                                        <FontAwesomeIcon
                                          icon={
                                            item.originUrl.toLowerCase().endsWith('.ogg')
                                              ? faFileAudio
                                              : videoExtensions.some((ext) => item.nameFile.toLowerCase().endsWith(ext))
                                              ? faFileVideo
                                              : faFileAlt
                                          }
                                          className="text-lg text-white"
                                        />
                                      </div>
                                      <div className="flex-1 w-[200px]">
                                        <div className="whitespace-nowrap overflow-hidden text-ellipsis">
                                          {item.nameFile}
                                        </div>
                                        <div className="uppercase">{item.nameFile.split('.').pop()}</div>
                                      </div>
                                      <div
                                        onClick={() => handleDeleteFile(item.id)}
                                        className="cursor-pointer absolute top-[-4px] right-[-8px] w-4 h-4 flex justify-center items-center rounded-full bg-[#bdbcbc] text-white"
                                      >
                                        x
                                      </div>
                                    </div>
                                  ) : (
                                    <Image
                                      src={item.originUrl}
                                      alt="images"
                                      width={40}
                                      height={40}
                                      className="rounded-[4px]"
                                    />
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="flex flex-col ">
                            {listening ? (
                              <div className="py-[11.5px]">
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
                                  placeholder={t('text_input_type_a_message')}
                                  onCompositionStart={() => isComposing.setTrue()}
                                  onCompositionEnd={() => isComposing.setFalse()}
                                  // readOnly={isPendingChat.value ? true : false}
                                />
                              </Form.Item>
                            )}

                            <div className="flex items-center pb-2 justify-between w-full">
                              {!listening ? (
                                <>
                                  <label
                                    htmlFor="file-input-basic-form"
                                    className="h-8 flex items-center justify-center hover:cursor-pointer"
                                  >
                                    <Image src={attachFile} alt="" />
                                  </label>
                                  <input
                                    id="file-input-basic-form"
                                    type="file"
                                    accept={
                                      resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO
                                        ? 'video/mp4, video/mpeg, video/mov, video/avi, video/x-flv, video/mpg, video/webm, video/wmv, video/3gpp'
                                        : '.pdf, .jpg, .jpeg, .png'
                                    }
                                    style={{ display: 'none' }}
                                    onChange={handleUploadFileAssistant}
                                    onClick={(e: MouseEvent<HTMLInputElement>) => {
                                      e.currentTarget.value = '';
                                    }}
                                    multiple
                                  />
                                </>
                              ) : (
                                <div></div>
                              )}

                              <div className="flex items-center gap-1.5">
                                {nextParams['prompt-id'] && (
                                  <div className="flex items-center gap-1.5">
                                    <VoiceToText handleStart={handleStart} handleStop={handleStop} />
                                    {listening && (
                                      <div className="w-8 h-8 flex items-center justify-center hover:cursor-pointer hover:bg-gray-200 rounded-full">
                                        <Image src={iconCheck} alt="" onClick={handleSaveTextMicro} />
                                      </div>
                                    )}
                                  </div>
                                )}
                                {!listening && (
                                  <div
                                    className={clsx(
                                      'w-8 h-8',
                                      cssModuleClasses['input-typing__icon-send'],
                                      cssModuleClasses[
                                        `input-typing__icon-send--${
                                          isDisableButton.value
                                            ? isPendingStopText.value
                                              ? 'active'
                                              : 'disabled'
                                            : 'active'
                                        }`
                                      ],
                                    )}
                                  >
                                    <button
                                      className={clsx(
                                        'flex justify-center items-center w-8 h-full',
                                        cssModuleClasses['icon-send__wrap'],
                                      )}
                                      onClick={isPendingStopText.value ? handleStopAnswer : handleSendMess}
                                    >
                                      <FontAwesomeIcon
                                        icon={isPendingStopText.value ? faStop : faPaperPlane}
                                        className="text-white"
                                      />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className={cssModuleClasses['switch-form']}>
                          <div className="flex gap-2">
                            {/* <ModelChatAssistant
                              handleSelect={handleSelect}
                              assistantType={AssistantPageType.BASIC_ASSISTANT}
                            /> */}
                            {/* <div className="flex items-center gap-2">
                              <span className=" font-medium">Nâng cao</span>
                              <Form.Item name="advanced" valuePropName="checked">
                                <Switch />
                              </Form.Item>
                            </div> */}

                            <div className="flex items-center gap-2">
                              <span className=" font-medium">Web</span>
                              <Form.Item name="allowSearch" valuePropName="checked">
                                <Switch />
                              </Form.Item>
                            </div>
                          </div>
                        </div>
                      </Form>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartAssistantAnswered;
