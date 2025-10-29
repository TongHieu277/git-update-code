import { FC, KeyboardEvent, useEffect, useRef } from 'react';

// import { checkShowModalPackage } from '@/api/auth';
import {
  addAnswerChatCoverAssistantStop,
  addNewChatCoverAssistant,
  chatCoverCreateAssistant,
  createNewChat,
  getAllConversationAssistants,
  resetGetChatCoverAssistant,
} from '@/api/chat';
import { promptSelector } from '@/api/prompt';
import { KEY_CAKEAI_CHAT, NEXT_PUBLIC_BASE_URL_SOCKET } from '@/config/constants';
import {
  ChatSource,
  ContentType,
  convertTypeModelGPTToName,
  TypeApi,
  TypeModelGPT,
  TypeRoleString,
} from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { usePathname } from '@/i18n/routing';
import { ChatWithAssistantSocketRes } from '@/types/api';
import { ChatItemConversationReq } from '@/types/api/chat';
import { cleanFormData, tripleDESDecryptText, tripleDESEncryptText } from '@/utils';
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Form, Input } from 'antd';
import clsx from 'clsx';
import { createHash } from 'crypto';
import dayjs from 'dayjs';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';
import { io, Socket } from 'socket.io-client';
import { handleToggleDisabledBtnSendMessage, MESSAGE_DONE } from './action';
import cssModuleClasses from './CreateAssistantByChat.module.scss';
import { HistoryConversationAssistant } from './HistoryConversation';
import { HistoryConversationRef } from './HistoryConversation/HistoryConversation';

const CreateAssistantByChat: FC<{
  handleSetPromptId: (id: number) => void;
  handleCallBack: (id: number) => void;
  keyTab: string;
}> = ({ handleSetPromptId, handleCallBack, keyTab }) => {
  const dispatch = useAppDispatch();
  const { resDetailPrompt } = useAppSelector(promptSelector);
  const [formChatWithAssistant] = Form.useForm();
  const nextRouter = useRouter();
  const pathName = usePathname();

  const socketIORef = useRef<Socket>(null);
  const chatWithAssistantId = useRef<number | undefined | null>(null);
  const isCompleteAssistantTyping = useRef<boolean>(true);
  const valueAssistantTyping = useRef<string | undefined>(undefined);
  const isHoldShiftKey = useRef<boolean>(false);
  const historyConverstionRef = useRef<HistoryConversationRef>(null);
  const isFirstCallOnly = useRef<boolean>(true);
  const searchParams = useSearchParams();
  // const isShowAttachFile = useBoolean(false);

  // const handleShowAttachFile = () => {
  //   isShowAttachFile.setTrue();
  // };

  // const handleCloseModal = () => {
  //   isShowAttachFile.setFalse();
  // };

  const handleConnectSocketIO = (): void => {
    if (!socketIORef.current) {
      socketIORef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);
    }
  };

  const handleListenSocketIO = (): void => {
    if (typeof chatWithAssistantId.current === 'number') {
      handleConnectSocketIO();

      if (socketIORef.current) {
        if (socketIORef.current.listeners(`message-${chatWithAssistantId.current}`).length <= 0) {
          socketIORef.current.on(`message-${chatWithAssistantId.current}`, (res: ChatWithAssistantSocketRes) => {
            if (res.data) {
              if (historyConverstionRef.current) {
                historyConverstionRef.current.handleToggleBotThinking(false);
                historyConverstionRef.current.handleScrollBottomListMessage();
              }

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
                    .update(content + chatWithAssistantId.current + KEY_CAKEAI_CHAT)
                    .digest('hex');

                  const payload: ChatItemConversationReq = {
                    content,
                    title: valueAssistantTyping.current,
                    chatId: chatWithAssistantId.current!,
                    hash,
                    model: convertTypeModelGPTToName(TypeModelGPT.CHAT_GPT_4O_MINI),
                    chatSource: ChatSource.GPT,
                  };

                  dispatch(addAnswerChatCoverAssistantStop(payload));

                  // dispatch(updateIdForChat({ idChat: res.data.id }));

                  valueAssistantTyping.current = undefined;

                  if (historyConverstionRef.current) {
                    historyConverstionRef.current.handleSetValueAssistantTyping(undefined);
                  }
                }

                // handleSetPromptId(9676);

                isCompleteAssistantTyping.current = true;
              }
            }
          });
        }

        // if (searchParams.has('assistant-id') && searchParams.get('assistant-id')) {
        if (socketIORef.current.listeners(`function-${chatWithAssistantId.current}`).length <= 0) {
          socketIORef.current.on(`function-${chatWithAssistantId.current}`, (res: ChatWithAssistantSocketRes) => {
            if (res.data.functionName === 'generate_virtual_assistant') {
              if (!searchParams.has('assistant-id')) {
                const queryString = searchParams.toString();

                const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;

                nextRouter.replace(`${fullPath}${queryString ? '&' : '?'}assistant-id=${res.data.assistantId}`);
              }

              handleSetPromptId(res.data.assistantId);
              handleCallBack(Math.random());
            }
          });
        }
        // }
      }
    }
  };

  const handleChatCoverCreateAssistant = (title: string, content: string, promptId?: number): void => {
    if (typeof chatWithAssistantId.current === 'number') {
      const contentBase64 = Buffer.from(content.trim(), 'utf8').toString('base64').replaceAll(' ', '+');

      const payload: ChatItemConversationReq = {
        content: contentBase64,
        promptId,
        title,
        chatId: chatWithAssistantId.current,
        hash: createHash('sha256')
          .update(contentBase64 + chatWithAssistantId.current + KEY_CAKEAI_CHAT)
          .digest('hex'),
        mediaUrl: null,
        mediaId: null,
        type: ContentType.TEXT,
        chatSource: ChatSource.GPT,
        assistantId: searchParams.get('assistant-id')
          ? Number(searchParams.get('assistant-id'))
          : resDetailPrompt
          ? Number(resDetailPrompt.data?.id)
          : null,
      };

      payload['model'] = convertTypeModelGPTToName(TypeModelGPT.CHAT_GPT_4O_MINI);

      dispatch(chatCoverCreateAssistant(cleanFormData(payload)))
        .unwrap()
        .then(() => {})
        .catch(() => {
          // dispatch(checkShowModalPackage(true));
        });
    }
  };

  const handleSendMessage = (): void => {
    if (formChatWithAssistant.getFieldValue('content')?.trim()) {
      // if (historyConverstionRef.current) {
      //   historyConverstionRef.current.handleToggleBotThinking(true);
      // }

      const payload = {
        title: formChatWithAssistant.getFieldValue('content')?.trim(),
        source: ChatSource.PROMPT_WORKFLOW,
      };

      formChatWithAssistant.setFieldsValue({ content: undefined });
      handleToggleDisabledBtnSendMessage(true);

      isCompleteAssistantTyping.current = false;

      dispatch(
        addNewChatCoverAssistant({
          chatId: Number(chatWithAssistantId.current || 0),
          content: payload.title,
          title: payload.title,
          type: ContentType.TEXT,
          createdAt: dayjs().format(),
          deleted: false,
          id: 0,
          role: TypeRoleString.USER,
          updatedAt: dayjs().format(),
          userId: 0,
          boolean: 'false',
        }),
      );

      if (typeof chatWithAssistantId.current !== 'number') {
        dispatch(createNewChat(payload))
          .unwrap()
          .then((res) => {
            if (res.data && res.data.data && typeof res.data.data.id === 'number') {
              chatWithAssistantId.current = res.data.data.id;
              handleChatCoverCreateAssistant(payload.title, payload.title);

              handleListenSocketIO();

              const encryptChatId = window.encodeURIComponent(
                tripleDESEncryptText(Number(chatWithAssistantId.current).toString()) as string,
              );

              const queryString = searchParams.toString();
              const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;
              nextRouter.replace(`${fullPath}${queryString ? '&' : '?'}assistant-chat=${encryptChatId}`);
            }
          })
          .catch(() => {
            // dispatch(checkShowModalPackage(true));
          });
      } else {
        handleChatCoverCreateAssistant(payload.title, payload.title);
        handleListenSocketIO();
      }
    }
  };

  const handleKeyUpInputTyping = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    const inputTypingElement = e.target as HTMLTextAreaElement;

    if (e.key === 'Shift' && isHoldShiftKey.current) {
      isHoldShiftKey.current = false;
    }

    if (inputTypingElement) {
      if (inputTypingElement.value?.trim()) {
        handleToggleDisabledBtnSendMessage(false);
      } else {
        handleToggleDisabledBtnSendMessage(true);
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

          handleSendMessage();
        }
      } else {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  useEffectOnce(() => {
    dispatch(
      addNewChatCoverAssistant({
        chatId: Number(chatWithAssistantId.current || 0),
        content:
          'Xin chào! Tôi sẽ giúp bạn xây dựng một trợ lý mới.Bạn có thể nói điều gì đó như,"hãy tạo trợ lý chăm sóc khách hàng". <br>Bạn muốn làm gì?',
        title:
          'Xin chào! Tôi sẽ giúp bạn xây dựng một trợ lý mới.Bạn có thể nói điều gì đó như,"hãy tạo trợ lý chăm sóc khách hàng". <br>Bạn muốn làm gì?',
        type: ContentType.TEXT,
        createdAt: dayjs().format(),
        deleted: false,
        id: 0,
        role: TypeRoleString.ASSISTANT,
        updatedAt: dayjs().format(),
        userId: 0,
        boolean: 'false',
      }),
    );
    return () => {
      chatWithAssistantId.current = undefined;
      dispatch(resetGetChatCoverAssistant(undefined));
      if (socketIORef.current) {
        socketIORef.current.disconnect();
      }
    };
  });

  useEffect(() => {
    if (
      keyTab === 'KEY_CREATE_AUTO' &&
      isFirstCallOnly.current &&
      searchParams.has('assistant-id') &&
      !searchParams.has('assistant-chat') &&
      resDetailPrompt &&
      resDetailPrompt.data &&
      resDetailPrompt.data.chatId
    ) {
      isFirstCallOnly.current = false;
      chatWithAssistantId.current = Number(resDetailPrompt.data.chatId);

      const hash = createHash('sha256')
        .update(chatWithAssistantId.current + KEY_CAKEAI_CHAT)
        .digest('hex');

      dispatch(
        getAllConversationAssistants({
          hash,
          page: 0,
          chatId: chatWithAssistantId.current,
          typeApi: TypeApi.GET_NEW,
        }),
      );
    }
  }, [keyTab, resDetailPrompt]);

  useEffectOnce(() => {
    if (searchParams.has('assistant-chat')) {
      chatWithAssistantId.current = Number(
        window.decodeURIComponent(tripleDESDecryptText(searchParams.get('assistant-chat')!) as string),
      );

      const hash = createHash('sha256')
        .update(chatWithAssistantId.current + KEY_CAKEAI_CHAT)
        .digest('hex');

      dispatch(
        getAllConversationAssistants({
          hash,
          page: 0,
          chatId: chatWithAssistantId.current,
          typeApi: TypeApi.GET_NEW,
        }),
      );
    }
  });

  return (
    <div className={cssModuleClasses['main-chat-create-assistant']}>
      <div className={clsx('flex-1 overflow-hidden')}>
        <HistoryConversationAssistant ref={historyConverstionRef} />
      </div>

      <Form form={formChatWithAssistant} autoComplete="off">
        <div className={clsx('flex')}>
          <div className={clsx('relative flex-1', cssModuleClasses['input-group__input-box'])}>
            <div className={clsx(cssModuleClasses['input-typing__wrap'])}>
              <Form.Item name="content" className={cssModuleClasses['input-typing__input']}>
                <Input.TextArea
                  autoSize={{ minRows: 1, maxRows: 3 }}
                  onKeyDown={handleKeyDownInputTyping}
                  onKeyUp={handleKeyUpInputTyping}
                  placeholder="Nhập yêu cầu tạo trợ lý tự động"
                />
              </Form.Item>

              <div
                className={clsx(
                  'w-7 h-7 mb-2 ml-auto',
                  cssModuleClasses['input-typing__icon-send'],
                  cssModuleClasses['input-typing__icon-send--disabled'],
                )}
              >
                <button
                  className={clsx('flex justify-center items-center w-7 h-full', cssModuleClasses['icon-send__wrap'])}
                  onClick={handleSendMessage}
                >
                  <FontAwesomeIcon icon={faPaperPlane} className="text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Form>
    </div>
  );
};

export default CreateAssistantByChat;
