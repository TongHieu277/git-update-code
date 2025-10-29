'use client';

import type { FC, ReactNode } from 'react';

import type { ChatBotDetails } from '@/types/api/chat';
import type { ModelChatWithAssistantProps } from '@/types/components';

import { faCaretDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Drawer, Popover } from 'antd';
import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useBoolean } from 'usehooks-ts';

import { changeModelChatGPT } from '@/api/chat';
import {
  PACKAGE_TYPE,
  TYPE_MODEL_CLAUDE,
  TYPE_MODEL_DEEPSEEK,
  TYPE_MODEL_GEMINI,
  TYPE_MODEL_GROK,
} from '@/config/constants';
import {
  ChatSource,
  convertTypeModelClaudeAIToName,
  convertTypeModelClaudeAIToSubTitle,
  convertTypeModelClaudeAIToText,
  convertTypeModelDeepSeekFromValueToName,
  convertTypeModelDeepSeekFromValueToSubTitle,
  convertTypeModelDeepSeekFromValueToText,
  convertTypeModelGeminiToName,
  convertTypeModelGeminiToSubTitle,
  convertTypeModelGeminiToText,
  convertTypeModelGPTToName,
  convertTypeModelGPTToSubTitle,
  convertTypeModelGPTToText,
  convertTypeModelGrokFromValueToName,
  convertTypeModelGrokFromValueToSubTitle,
  convertTypeModelGrokFromValueToText,
  TypeModelClaudeAI,
  TypeModelDeepSeek,
  TypeModelGemini,
  TypeModelGPT,
  TypeModelGrok,
} from '@/config/enum';
import { useAppDispatch } from '@/hooks';

// import { HistoryChat } from '../HistoryChat';

import iconBotBard from '@/assets/icons/BardWebapp.png';
import iconBotClaude from '@/assets/icons/ClaudeAi.png';
import iconBotGrok from '@/assets/icons/grok.svg';
import iconBotImage from '@/assets/icons/logo-gpt.svg';
import imageDeepSeek from '@/assets/images/image-deepspeek.png';

import cssModuleClasses from './ModelChatWithAssistant.module.scss';

const ModelChatWithAssistant: FC<ModelChatWithAssistantProps> = ({ chatSoucre, historyConverstionRef }) => {
  const t = useTranslations('ChatPage');

  const dispatch = useAppDispatch();

  // const searchParams = useSearchParams();

  const [keyPackage, setKeyPackage] = useState<number>();
  const [openPopover, setOpenPopover] = useState<boolean>(false);
  const isModalHistory = useBoolean(false);

  const handleOpenChange = (newOpen: boolean): void => {
    setOpenPopover(newOpen);
  };

  const handleCloseModal = () => {
    isModalHistory.setFalse();

    if (historyConverstionRef.current) {
      historyConverstionRef.current.handleToggleBotThinking(false);
    }
  };

  const handleChangeModel = (value: number): void => {
    switch (chatSoucre) {
      case ChatSource.GPT:
        dispatch(changeModelChatGPT({ value: convertTypeModelGPTToName(value) }));
        window.localStorage.setItem(PACKAGE_TYPE, value.toString());
        break;

      case ChatSource.GEMINI:
        dispatch(changeModelChatGPT({ value: convertTypeModelGeminiToName(value) }));
        window.localStorage.setItem(TYPE_MODEL_GEMINI, value.toString());
        break;

      case ChatSource.CLAUDE:
        dispatch(changeModelChatGPT({ value: convertTypeModelClaudeAIToName(value) }));
        window.localStorage.setItem(TYPE_MODEL_CLAUDE, value.toString());
        break;

      case ChatSource.GROK:
        dispatch(changeModelChatGPT({ value: convertTypeModelGrokFromValueToName(value) }));
        window.localStorage.setItem(TYPE_MODEL_GROK, value.toString());
        break;

      case ChatSource.DEEPSEEK:
        dispatch(changeModelChatGPT({ value: convertTypeModelDeepSeekFromValueToName(value) }));
        window.localStorage.setItem(TYPE_MODEL_DEEPSEEK, value.toString());
        break;

      default:
        break;
    }

    setKeyPackage(value);
    setOpenPopover(false);
  };

  const renderLogoChatBot = (): ReactNode => {
    const isVisible = [
      ChatSource.GPT,
      ChatSource.GEMINI,
      ChatSource.CLAUDE,
      ChatSource.GROK,
      ChatSource.DEEPSEEK,
    ].includes(Number(chatSoucre));

    const chatBotDetails: Partial<ChatBotDetails> = {
      [ChatSource.GPT]: {
        image: iconBotImage,
        name: convertTypeModelGPTToText(keyPackage),
        typeModel: TypeModelGPT,
        convertText: convertTypeModelGPTToText,
        convertSubTitle: convertTypeModelGPTToSubTitle,
      },
      [ChatSource.CLAUDE]: {
        image: iconBotClaude,
        name: convertTypeModelClaudeAIToText(keyPackage),
        typeModel: TypeModelClaudeAI,
        convertText: convertTypeModelClaudeAIToText,
        convertSubTitle: convertTypeModelClaudeAIToSubTitle,
      },
      [ChatSource.GEMINI]: {
        image: iconBotBard,
        name: convertTypeModelGeminiToText(keyPackage),
        typeModel: TypeModelGemini,
        convertText: convertTypeModelGeminiToText,
        convertSubTitle: convertTypeModelGeminiToSubTitle,
      },
      [ChatSource.GROK]: {
        image: iconBotGrok,
        name: convertTypeModelGrokFromValueToText(keyPackage),
        typeModel: TypeModelGrok,
        convertText: convertTypeModelGrokFromValueToText,
        convertSubTitle: convertTypeModelGrokFromValueToSubTitle,
      },
      [ChatSource.DEEPSEEK]: {
        image: imageDeepSeek,
        name: convertTypeModelDeepSeekFromValueToText(keyPackage),
        typeModel: TypeModelDeepSeek,
        convertText: convertTypeModelDeepSeekFromValueToText,
        convertSubTitle: convertTypeModelDeepSeekFromValueToSubTitle,
      },
    };

    const {
      image: ImageChatBot,
      name: nameChatBot,
      typeModel,
      convertText,
      convertSubTitle,
    } = chatBotDetails[chatSoucre as ChatSource] || {};

    return (
      <Popover
        open={openPopover}
        onOpenChange={handleOpenChange}
        trigger="click"
        placement="bottom"
        overlayClassName={`popover_package ${isVisible ? '' : 'hidden'}`}
        content={
          isVisible && (
            <div className="flex-col">
              {Object.values(typeModel).map(
                (value, index) =>
                  typeof value === 'number' && (
                    <div
                      key={index}
                      className="flex py-2 gap-3 items-center cursor-pointer hover:bg-[]"
                      onClick={() => handleChangeModel(value)}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" width="16" height="16">
                        <path
                          d="M9.586 1.526A.6.6 0 0 0 8.553 1l-6.8 7.6a.6.6 0 0 0 .447 1h5.258l-1.044 4.874A.6.6 0 0 0 7.447 15l6.8-7.6a.6.6 0 0 0-.447-1H8.542l1.044-4.874Z"
                          fill={keyPackage === value ? '#00A480' : 'currentColor'}
                        ></path>
                      </svg>
                      <div>
                        <div className="text-sm">{convertText && convertText(value)}</div>
                        <div className="text-xs text-[#5d5d5d] w-[200px]">
                          {convertSubTitle && convertSubTitle(value)}
                        </div>
                      </div>
                    </div>
                  ),
              )}
            </div>
          )
        }
      >
        <div className="flex cursor-pointer items-center gap-2">
          <div className="flex items-center">
            <div className="mr-2 flex">
              <Image src={ImageChatBot} alt="" width={24} height={24} />
            </div>
            <div className="text-sm lg:text-base text-[#000000]">
              {nameChatBot || (convertText && convertText(keyPackage))}
            </div>
          </div>
          {isVisible && (
            <div>
              <FontAwesomeIcon icon={faCaretDown} className="text-[#000000]" />
            </div>
          )}
        </div>
      </Popover>
    );
  };

  // const handleClickNewChat = () => {
  //   if (searchParams.has('q')) {
  //     const url = new URL(window.location.href);
  //     url.searchParams.delete('q');
  //     history.replaceState(null, '', url);
  //   }
  //   dispatch(resetAllConversations());
  //   handleCloseModal();
  // };

  useEffect((): void => {
    switch (chatSoucre) {
      case ChatSource.GPT:
        setKeyPackage(
          window.localStorage.getItem(PACKAGE_TYPE)
            ? Number(window.localStorage.getItem(PACKAGE_TYPE))
            : TypeModelGPT.CHAT_GPT_4O_MINI,
        );
        break;

      case ChatSource.CLAUDE:
        setKeyPackage(
          window.localStorage.getItem(TYPE_MODEL_CLAUDE)
            ? Number(window.localStorage.getItem(TYPE_MODEL_CLAUDE))
            : TypeModelClaudeAI.CLAUDE_3_HAIKU,
        );
        break;

      case ChatSource.GEMINI:
        setKeyPackage(
          window.localStorage.getItem(TYPE_MODEL_GEMINI)
            ? Number(window.localStorage.getItem(TYPE_MODEL_GEMINI))
            : TypeModelGemini.GEMINI_2_0_FLASH,
        );
        break;

      case ChatSource.GROK:
        setKeyPackage(
          window.localStorage.getItem(TYPE_MODEL_GROK)
            ? Number(window.localStorage.getItem(TYPE_MODEL_GROK))
            : TypeModelGrok.GROK_2,
        );
        break;

      case ChatSource.DEEPSEEK:
        setKeyPackage(
          window.localStorage.getItem(TYPE_MODEL_DEEPSEEK)
            ? Number(window.localStorage.getItem(TYPE_MODEL_DEEPSEEK))
            : TypeModelDeepSeek.DEEPSEEK_CHAT,
        );
        break;

      default:
        break;
    }
  }, [chatSoucre]);

  return (
    <div
      className={clsx('flex justify-between items-center px-3 py-2', cssModuleClasses['chat-model-assistant__wrap'])}
    >
      {renderLogoChatBot()}
      {/* <div className="flex gap-3 items-center">
        <Button
          type="primary"
          onClick={handleClickNewChat}
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2.5" y="2" width="12" height="12" rx="6" stroke="#fff" strokeWidth="1.25"></rect>
              <path d="M8.5 6V10" stroke="#fff" strokeWidth="1.25" strokeLinecap="round"></path>
              <path d="M10.5 8L6.5 8" stroke="#fff" strokeWidth="1.25" strokeLinecap="round"></path>
            </svg>
          }
        >
          <span className="hidden lg:block">{t('text_new_chat')}</span>
        </Button>
        <Button type="primary" onClick={isModalHistory.setTrue}>
          <FontAwesomeIcon icon={faClockRotateLeft} />
        </Button>
      </div> */}

      <Drawer
        title={t('text_history')}
        placement="right"
        onClose={handleCloseModal}
        open={isModalHistory.value}
        maskClosable
      >
        <div></div>
        {/* <HistoryChat keyChatBot={chatSoucre} closeModalDrawer={handleCloseModal} /> */}
      </Drawer>
    </div>
  );
};

export default ModelChatWithAssistant;
