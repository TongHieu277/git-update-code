'use client';

import type { ChangeEvent, EffectCallback, FC, KeyboardEvent, MouseEvent } from 'react';

import type { ChatWithAssistantSocketRes } from '@/types/api';
import type { ChatItemConversationReq } from '@/types/api/chat';
import type { AttributeObjId, DetailDescriptionRes } from '@/types/api/prompt';

import { clsx } from 'clsx';
import { createHash } from 'crypto';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useBoolean } from 'usehooks-ts';

import { faFileAlt, faFileAudio, faPaperPlane, faPlay, faStop, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input, message, notification, Select, Spin, Switch } from 'antd';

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
import {
  GOOGLE_API_KEY,
  GOOGLE_CLIENT_ID,
  KEY_CAKEAI_CHAT,
  KEY_LOAD_GET_HISTORY_CHAT,
  NEXT_PUBLIC_BASE_URL_SOCKET,
} from '@/config/constants';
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
import { cleanFormData, tripleDESDecryptText, tripleDESEncryptText } from '@/utils';
import { MESSAGE_DONE } from '../../components/ChatWithAssistant/action';

import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

import { VoiceToText } from '@/components/VoiceToText';
import cssModuleClasses from './SmartAssistantAnswered.module.scss';

import attachFile from '@/assets/icons/attach_file.svg';
import iconCheck from '@/assets/icons/icon-check.svg';
import iconUploadFile from '@/assets/icons/icon-upload-file.svg';
import { isSupportedFile } from '@/utils/checkShowFile';
import { BoxListMessageAssistant } from '../components/BoxListMessageAssistant';
import { HistoryConversationRef } from '../components/BoxListMessageAssistant/BoxListMessageAssistant';
import { HistoryChatAssistantByAI } from '../components/HistoryChat';
import { handleToggleDisplayHistoryAssistant } from './action';

const SmartAssistantAnswered: FC<{ assistantIdRent?: number; randomId?: number }> = ({ assistantIdRent, randomId }) => {
  const t = useTranslations('ChatPage');

  const [messageApi, contextMessage] = message.useMessage();
  const { resetTranscript, transcript, listening } = useSpeechRecognition();

  const dispatch = useAppDispatch();
  const {
    responseGetAllConversations,
    pendingUploadImage,
    mediaUrl,
    responseUploadImageGemini,
    resMediaAssistant,
    responseUploadImage,
  } = useAppSelector(chatSelector);
  const { resDetailPrompt, pendingGetDetailPrompt, resCreatePrompt, resUpdatePrompt } = useAppSelector(promptSelector);

  const [formChatAiva] = Form.useForm();
  const [formSendMessage] = Form.useForm();
  const nextRouter = useRouter();
  const nextParams = useParams();
  const searchParams = useSearchParams();
  const pathName = usePathname();

  const valueTitleAssistant = useRef<string | undefined>(undefined);
  const valueAssistantTyping = useRef<string | undefined>(undefined);
  const socketIORef = useRef<Socket>(null);
  const chatWithAssistantId = useRef<number | undefined | null>(null);
  const isHoldShiftKey = useRef<boolean>(false);
  const historyConverstionRef = useRef<HistoryConversationRef>(null);
  const timerId = useRef<ReturnType<typeof setTimeout>>(null);
  const isPendingChat = useBoolean(false);
  const isDisableButton = useBoolean(true);
  const isComposing = useBoolean(false);
  const isPendingStopText = useBoolean(false);
  // const isDrawerInfoPrompt = useBoolean(false);

  // const tokenClient = useRef<google.accounts.oauth2.TokenClient>(null);

  const [dataDetailsPrompt, setDataDetailsPrompt] = useState<DetailDescriptionRes>();
  const [fileName, setFileName] = useState<{ file: string; index: number }[] | undefined>([]);
  const loadingUploadIndex = useRef<number | undefined>(undefined);

  // const handleSelect = () => {};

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
              code: 'file dữ liệu trên',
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
        code: undefined,
      };

      setFileName(fileName?.filter((item) => item.index !== index));

      formChatAiva.setFieldsValue({ attributeObjIds: dataAttributes });
      dispatch(deleteFileUpload(undefined));
    }
  };

  const handleConnectSocketIO = (): void => {
    if (!socketIORef.current) {
      socketIORef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);
    }
  };

  const handleListenSocketIO = (callback: () => void) => {
    if (typeof chatWithAssistantId.current === 'number') {
      handleConnectSocketIO();

      if (socketIORef.current) {
        if (socketIORef.current.listeners(`message-${chatWithAssistantId.current}`).length <= 0) {
          socketIORef.current.on(`message-${chatWithAssistantId.current}`, (res: ChatWithAssistantSocketRes) => {
            if (res.data) {
              if (historyConverstionRef.current) {
                historyConverstionRef.current.handleToggleBotThinking(false);
              }

              // handleScrollBottomListMessage();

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
                if (callback) callback();
              }
            }
          });
        }
      }
    }
  };

  const handleAddNewChat = (title: string, indexChildren?: number) => {
    dispatch(
      addNewChat({
        chatId: Number(chatWithAssistantId.current || 0),
        content: '',
        title,
        createdAt: dayjs().format(),
        role: TypeRoleString.USER,
        deleted: false,
        id: 0,
        updatedAt: dayjs().format(),
        files:
          indexChildren === 0 && mediaUrl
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

  const handleCreateNewConversationV2 = (title: string, content: string, indexChildren?: number) => {
    if (typeof chatWithAssistantId.current === 'number') {
      socketIORef.current?.connect();
      if (!isPendingStopText.value) {
        isPendingStopText.setTrue();
      }
      const contentBase64 = Buffer.from(content.trim(), 'utf8').toString('base64').replaceAll(' ', '+');

      const payload: ChatItemConversationReq = {
        content: contentBase64,
        title,
        chatId: chatWithAssistantId.current,
        hash: createHash('sha256')
          .update(contentBase64 + chatWithAssistantId.current + KEY_CAKEAI_CHAT)
          .digest('hex'),
        chatSource: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? ChatSource.GEMINI : ChatSource.GPT,
        mediaId:
          responseUploadImageGemini && indexChildren === 0
            ? [responseUploadImageGemini.id]
            : resMediaAssistant && resMediaAssistant.length > 0
            ? resMediaAssistant.map((item) => item.id)
            : null,
        type: responseUploadImage
          ? ContentType.IMAGES
          : (responseUploadImageGemini && indexChildren === 0) || (resMediaAssistant && resMediaAssistant.length > 0)
          ? ContentType.FILE
          : ContentType.TEXT,
        allowSearch: formSendMessage.getFieldValue('allowSearch') || false,
      };

      payload['model'] = resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? 'gemini-2.5-pro' : 'gpt-4.1';

      dispatch(createNewConversationV2(cleanFormData(payload)))
        .unwrap()
        .then(() => {})
        .catch(() => {
          isPendingStopText.setFalse();
        });

      dispatch(deleteFileUploadAssistant(undefined));
      dispatch(deleteFileUpload(undefined));
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleProcess = (updatedData: any) => {
    let i = 0;

    const processIndex = () => {
      if (i < updatedData.children.length) {
        if (historyConverstionRef.current) {
          historyConverstionRef.current.handleToggleBotThinking(true);
        }

        const child = updatedData.children[i];
        valueTitleAssistant.current = child.name!;

        handleAddNewChat(valueTitleAssistant.current!, i);

        handleCreateNewConversationV2(
          child.name!,
          child.name! + `${child.promptObjId?.content}.Vui lòng phản hồi bằng ngôn ngữ Tiếng Việt`,
          i,
        );

        handleListenSocketIO(() => {
          const content = Buffer.from(valueAssistantTyping.current!, 'utf8').toString('base64').replaceAll(' ', '+');
          const hash = createHash('sha256')
            .update(content + chatWithAssistantId.current + KEY_CAKEAI_CHAT)
            .digest('hex');

          const payload: ChatItemConversationReq = {
            content,
            title: valueAssistantTyping.current!,
            chatId: chatWithAssistantId.current!,
            hash,
            model: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? 'gemini-2.5-pro' : 'gpt-4.1',
            chatSource: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? ChatSource.GEMINI : ChatSource.GPT,
          };

          dispatch(addAnswerChatStop(payload))
            .unwrap()
            .then(() => {
              i++;
              processIndex();
            })
            .catch((err) => {
              isPendingStopText.setFalse();
              isPendingChat.setFalse();
              console.error(`Lỗi xử lý index ${i}:`, err);
            });

          valueAssistantTyping.current = undefined;
          valueTitleAssistant.current = undefined;
          if (historyConverstionRef.current) {
            historyConverstionRef.current.handleSetValueAssistantTyping(undefined);
          }
        });
      } else {
        isPendingStopText.setFalse();
        isPendingChat.setFalse();
      }
    };

    processIndex();
  };

  const handleSendMessage = (): void => {
    formChatAiva
      .validateFields()
      .then(() => {
        if (dataDetailsPrompt) {
          handleToggleDisplayHistoryAssistant(true);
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
                      ? child.promptObjId.content +
                        `\n. Dưới đây là nội dung đầu vào tôi cung cấp:\n` +
                        child.promptObjId.attributeObjIds
                          .map((attr, index) => `- {${attr.code}} là "${data[index]?.code || ''}"`)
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

          if (typeof chatWithAssistantId.current !== 'number') {
            dispatch(createNewChat(payload))
              .unwrap()
              .then((res) => {
                isPendingChat.setTrue();
                if (res.data && res.data.data && typeof res.data.data.id === 'number') {
                  chatWithAssistantId.current = res.data.data.id;

                  const encryptChatId = window.encodeURIComponent(
                    tripleDESEncryptText(Number(chatWithAssistantId.current).toString()) as string,
                  );

                  const queryString = searchParams.toString();
                  const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;
                  nextRouter.replace(`${fullPath}${queryString ? '&' : '?'}q=${encryptChatId}`);

                  handleProcess(updatedData);
                }
              })
              .catch(() => {
                isPendingChat.setFalse();
                isPendingStopText.setFalse();
              });
          } else {
            isPendingChat.setTrue();
            handleProcess(updatedData);
          }
        }
      })
      .catch(() => {});
  };

  const handleSendMess = () => {
    if (formSendMessage.getFieldValue('content')?.trim()) {
      isDisableButton.setTrue();
      isPendingChat.setTrue();
      isPendingStopText.setTrue();
      valueTitleAssistant.current = formSendMessage.getFieldValue('content');

      if (historyConverstionRef.current) {
        historyConverstionRef.current.handleToggleBotThinking(true);
        // handleScrollBottomListMessage();
      }

      formSendMessage.setFieldsValue({ content: undefined });

      handleAddNewChat(valueTitleAssistant.current!);

      handleCreateNewConversationV2(
        valueTitleAssistant.current!,
        valueTitleAssistant.current! + '.Vui lòng phản hồi bằng ngôn ngữ Tiếng Việt',
        1,
      );

      handleListenSocketIO(() => {
        const content = Buffer.from(valueAssistantTyping.current!, 'utf8').toString('base64').replaceAll(' ', '+');
        const hash = createHash('sha256')
          .update(content + chatWithAssistantId.current + KEY_CAKEAI_CHAT)
          .digest('hex');

        const payload: ChatItemConversationReq = {
          content,
          title: valueAssistantTyping.current!,
          chatId: chatWithAssistantId.current!,
          hash,
          allowSearch: true,
          model: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? 'gemini-2.5-pro' : 'gpt-4.1',
          chatSource: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? ChatSource.GEMINI : ChatSource.GPT,
        };

        dispatch(addAnswerChatStop(payload))
          .unwrap()
          .finally(() => {
            isPendingChat.setFalse();
            isPendingStopText.setFalse();
          });

        valueTitleAssistant.current = undefined;
        valueAssistantTyping.current = undefined;
        if (historyConverstionRef.current) {
          historyConverstionRef.current.handleSetValueAssistantTyping(undefined);
        }
      });
    } else {
      messageApi.error(t('text_placeholder_error'));
    }
  };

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
        model: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? 'gemini-2.5-pro' : 'gpt-4.1',
        chatSource: resDetailPrompt?.data?.type === PromptWorkflowType.VIDEO ? ChatSource.GEMINI : ChatSource.GPT,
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
      if (inputTypingElement.value?.trim() && responseGetAllConversations) {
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

  // const handleClickDrawer = (value: boolean) => {
  //   isDrawerInfoPrompt.setValue(value);
  // };

  const initializeGapiClient = async (): Promise<void> => {
    await gapi.client.init({
      apiKey: GOOGLE_API_KEY,
      discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
      clientId: GOOGLE_CLIENT_ID,
    });
  };

  // const handleClickOpenGoogleDrive = async (): Promise<void> => {
  //   tokenClient.current = google.accounts.oauth2.initTokenClient({
  //     client_id: GOOGLE_CLIENT_ID as string,
  //     scope: 'https://www.googleapis.com/auth/drive.readonly',
  //     callback: async (res) => {
  //       if (res && !res.error) {
  //         const view = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
  //           .setIncludeFolders(true)
  //           .setSelectFolderEnabled(true);

  //         const picker = new google.picker.PickerBuilder()
  //           .addView(view)
  //           .setOAuthToken(res.access_token)
  //           // .setDeveloperKey(GOOGLE_API_KEY!)
  //           .setCallback((data) => {
  //             if (data.action === google.picker.Action.PICKED) {
  //               const folderId = data.docs![0].id;
  //               // onSelect(folderId);
  //               console.log('🚀 ~ .setCallback ~ folderId:', folderId);

  //               messageApi.success(t('text_connect_google_drive_successfully'));
  //             }
  //           })
  //           .build();

  //         picker.setVisible(true);
  //       } else {
  //         throw new Error(String(res));
  //       }
  //     },
  //   });

  //   if (tokenClient.current) {
  //     if (gapi.client?.getToken()) {
  //       // Skip display of account chooser and consent dialog for an existing session.
  //       tokenClient.current.requestAccessToken({ prompt: '' });
  //     } else {
  //       // Prompt the user to select a Google Account and ask for consent to share their data
  //       // when establishing a new session.
  //       tokenClient.current.requestAccessToken({ prompt: 'consent' });
  //     }
  //   }
  // };

  useEffectOnce((): void => {
    gapi.load('client:picker', initializeGapiClient);
  });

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
                  ? dataJson.children[0].promptObjId.attributeObjIds.map(() => ({ code: undefined }))
                  : [];

              formChatAiva.setFieldValue('attributeObjIds', formValues);

              setDataDetailsPrompt(dataJson);
            }
          }
        });
    }
  }, [assistantIdRent, randomId, resCreatePrompt, resUpdatePrompt]);

  useEffect((): void => {
    if (searchParams.has('q') && searchParams.get('q')) {
      handleToggleDisplayHistoryAssistant(true);
      chatWithAssistantId.current = Number(
        window.decodeURIComponent(tripleDESDecryptText(searchParams.get('q')!) as string),
      );
    } else {
      handleToggleDisplayHistoryAssistant(false);
      socketIORef.current?.disconnect();
      chatWithAssistantId.current = undefined;
      formChatAiva.setFieldsValue({
        attributeObjIds: dataDetailsPrompt?.children[0].promptObjId?.attributeObjIds.map(() => ({ code: undefined })),
      });
      setFileName([]);
      dispatch(deleteFileUploadAssistant(undefined));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get('q')]);

  useEffectOnce((): ReturnType<EffectCallback> => {
    const nextSearchParams = new URLSearchParams(window.location.search);
    formSendMessage.setFieldsValue({ allowSearch: true });

    if (nextSearchParams.has('q')) {
      chatWithAssistantId.current = Number(
        window.decodeURIComponent(tripleDESDecryptText(nextSearchParams.get('q')!) as string),
      );

      const hash = createHash('sha256')
        .update(chatWithAssistantId.current + KEY_CAKEAI_CHAT)
        .digest('hex');

      dispatch(
        getAllConversations({
          hash,
          page: 0,
          chatId: chatWithAssistantId.current,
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

  function convertToInternationalCurrencySystem(labelValue: number): string {
    // Giá trị nhỏ hơn 1k, trả về nguyên dạng
    if (Math.abs(labelValue) < 1000) return labelValue.toString();

    const units = ['', 'K', 'M', 'B', 'T'];
    const order = Math.floor(Math.log10(Math.abs(labelValue)) / 3);
    const unitname = units[order];
    const num = parseFloat((labelValue / Math.pow(1000, order)).toFixed(1));

    return `${num}${unitname}`;
  }

  return (
    <>
      {contextMessage}

      <div className="flex flex-1 overflow-hidden">
        {!assistantIdRent && <HistoryChatAssistantByAI />}

        <div className="lg:h-full flex flex-col flex-1 overflow-hidden lg:overflow-auto">
          {/* {!assistantIdRent && <HeaderPrompt handleClickDrawer={handleClickDrawer} />} */}
          <div className="flex-1 flex overflow-hidden">
            <div className={clsx('h-full overflow-auto flex-1', !assistantIdRent ? 'p-3 lg:p-5' : '')}>
              {pendingGetDetailPrompt && !dataDetailsPrompt ? (
                <div className="h-full flex justify-center items-center">
                  <Spin />
                </div>
              ) : (
                dataDetailsPrompt && (
                  <div className={clsx(cssModuleClasses['main-chat-aiva'], 'w-full max-w-screen-xl mx-auto px-4')}>
                    <div className={cssModuleClasses['main-chat-aiva__scrollable']}>
                      <div className="flex flex-col items-center gap-3 mb-6">
                        <h2 className=" mt-5 text-lg font-semibold text-black">{resDetailPrompt?.data?.titleVi}</h2>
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

                      <Form layout="vertical" form={formChatAiva} className="w-full">
                        <Form.List name="attributeObjIds">
                          {(fields) => (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                              {fields.map(({ key, name, ...restField }, index) => (
                                <Form.Item
                                  key={key}
                                  {...restField}
                                  name={[name, 'code']}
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
                                    PromptAttributeType.Checkbox ? (
                                    <Select
                                      placeholder="Chọn dữ liệu"
                                      options={
                                        dataDetailsPrompt.children[0].promptObjId?.attributeObjIds[index].options
                                      }
                                      showSearch
                                      mode="multiple"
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
                            <Button
                              onClick={handleSendMessage}
                              disabled={pendingUploadImage}
                              icon={<FontAwesomeIcon icon={faPlay} />}
                              style={{
                                background: 'linear-gradient(to right, #029597, #067AC6)',
                                border: 'none',
                                color: 'white',
                                padding: '0.5rem 2rem',
                                borderRadius: '8px',
                                fontWeight: 600,
                              }}
                            >
                              {t('text_execution') || 'Bắt đầu'}
                            </Button>
                          </div>
                        )}
                      </Form>

                      <div
                        className={clsx(
                          cssModuleClasses['result-chat-aiva'],
                          cssModuleClasses['result-chat-aiva--hidden'],
                          'w-full mx-auto',
                          // responseGetAllConversations &&
                          //   responseGetAllConversations.items &&
                          //   responseGetAllConversations.items.length > 0
                          //   ? 'opacity-100'
                          //   : 'opacity-0',
                        )}
                      >
                        <BoxListMessageAssistant ref={historyConverstionRef} />
                      </div>
                    </div>

                    {/* Giữ nguyên toàn bộ logic của formSendMessage */}
                    {/* Đã được đồng bộ UI theo phần trên */}
                    {searchParams.has('q') && searchParams.get('q') && (
                      <div className={clsx(cssModuleClasses['main-chat-aiva__input-sticky'])}>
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
                                              item.originUrl.toLowerCase().endsWith('.ogg') ? faFileAudio : faFileAlt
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
                            <div className="flex flex-col">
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
                                    onCompositionStart={() => isComposing.setTrue()}
                                    onCompositionEnd={() => isComposing.setFalse()}
                                    placeholder={t('text_input_type_a_message')}
                                  />
                                </Form.Item>
                              )}

                              <div className="flex items-center pb-2 justify-between w-full">
                                {!listening ? (
                                  <>
                                    <label
                                      htmlFor="file-input-advanced-form"
                                      className="h-8 flex items-center justify-center hover:cursor-pointer"
                                    >
                                      <Image src={attachFile} alt="" />
                                    </label>
                                    <input
                                      id="file-input-advanced-form"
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
                            <div className="flex gap-3">
                              {/* <ModelChatAssistant
                                handleSelect={handleSelect}
                                assistantType={AssistantPageType.BASIC_ASSISTANT}
                              /> */}
                              {/* <div className="flex items-center gap-2">
                                <span className="font-medium">Nâng cao</span>
                                <Form.Item name="advanced" valuePropName="checked">
                                  <Switch />
                                </Form.Item>
                              </div> */}

                              <div className="flex items-center gap-2">
                                <span className="font-medium">Web</span>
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
    </>
  );
};

export default SmartAssistantAnswered;
