'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { EffectCallback, MouseEvent, ReactNode, Ref } from 'react';

import { Form, Input, message } from 'antd';
import { clsx } from 'clsx';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useBoolean } from 'usehooks-ts';

import { addFeedback, addNewChat, chatSelector, createNewConversationV2 } from '@/api/chat';
import {
  ChatSource,
  ContentType,
  convertRoleChatConversationFromValueToName,
  convertTypeModelClaudeAIToName,
  convertTypeModelDeepSeekFromValueToName,
  convertTypeModelGeminiToName,
  convertTypeModelGPTToName,
  convertTypeModelGrokFromValueToName,
  FeedBackType,
  RoleChatConversation,
  TypeModelClaudeAI,
  TypeModelDeepSeek,
  TypeModelGemini,
  TypeModelGPT,
  TypeModelGrok,
  TypeRoleString,
} from '@/config/enum';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { copyToClipboard, generateString } from '@/utils';

import { MarkdownMessage } from '@/components/MarkdownMessage';
import { KEY_CAKEAI_CHAT } from '@/config/constants';
import { isSupportedFile } from '@/utils/checkShowFile';
import { faFileAlt, faFileAudio } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { createHash } from 'crypto';
import dayjs from 'dayjs';
import { getModelChatWithAssistant } from '../ChatWithAssistant/action';

import iconGrok from '@/assets/icons/grok.svg';
import imageDeepSeek from '@/assets/images/image-deepspeek.png';
import iconClaudeAI from '@/assets/images/img_claudeai.png';
import iconGemini from '@/assets/images/img_gemini.png';
import iconChatGPT from '@/assets/images/logoGpt.gif';
import { BaseRes } from '@/types/api';
import { ConversationItem } from '@/types/api/chat';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import cssModuleClasses from './HistoryConversation.module.scss';

export interface HistoryConversationRef {
  handleScrollBottomListMessage: () => void;
  handleToggleBotThinking: (isThinking: boolean) => void;
  handleSetValueAssistantTyping: (value: string | undefined) => void;
  handleSearchInternetLoading: (isLoadingSearch: boolean) => void;
  handleSetFunctionName: (value: string | undefined) => void;
  handleSetChatSource: (value: number) => void;
  handleSetScrollOnTop: (isScrollTop: boolean) => void;
}

const HistoryConversation = ({ ...props }, ref: Ref<unknown>) => {
  const t = useTranslations('ChatPage');
  const dispatch = useAppDispatch();
  const [formEdit] = Form.useForm();

  const [messageApi, contextHolder] = message.useMessage();

  const { responseGetAllConversations } = useAppSelector(chatSelector);

  const timerId = useRef<ReturnType<typeof setTimeout>>(null);
  const showHideRelatedChat = useRef<boolean>(false);
  const lastUserMessageRef = useRef<HTMLLIElement | null>(null);
  const indexChatIsLoading = useRef<number | null | undefined>(null);

  const [valueAssistantTyping, setValueAssistantTyping] = useState<string | undefined>(undefined);
  const isShowEditText = useBoolean(false);
  const [indexEditText, setIndexEditText] = useState<number>();
  const divSendMessageRef = useRef<HTMLDivElement>(null);
  const isLoadingSearch = useRef<boolean>(false);
  const isLoadFirstHistory = useBoolean(true);
  const isLoadScrollOntop = useRef<boolean>(false);
  const [indexes] = useState<Record<string, number>>({});
  const [functionName, setFunctionName] = useState<string | undefined>(undefined);
  const isSourceChat = useRef<number>(undefined);

  const handleDisableDivSendMessage = (): void => {
    if (
      divSendMessageRef.current &&
      !divSendMessageRef.current.classList.contains(cssModuleClasses['disabled-div-send-message'])
    ) {
      divSendMessageRef.current.classList.add(cssModuleClasses['disabled-div-send-message']);
    }
  };

  const handleScrollBottomListMessage = (): void => {
    const listMessageElementWrap: HTMLDivElement | null = document.querySelector(
      `div.${cssModuleClasses['history-conversation__container']}`,
    );

    if (listMessageElementWrap) {
      listMessageElementWrap.scrollTop = listMessageElementWrap.scrollHeight;
    }
  };

  const handleSetChatSource = (value: number) => {
    isSourceChat.current = value;
  };

  const handleToggleBotThinking = (isThinking: boolean): void => {
    const botThinkingElement: HTMLLIElement | null = document.querySelector(
      `li.${cssModuleClasses['history-conversation__bot-thinking']}`,
    );

    if (botThinkingElement) {
      if (isThinking) {
        if (botThinkingElement.classList.contains(cssModuleClasses['history-conversation__bot-thinking--hidden'])) {
          botThinkingElement.classList.remove(cssModuleClasses['history-conversation__bot-thinking--hidden']);
        }
      } else {
        if (!botThinkingElement.classList.contains(cssModuleClasses['history-conversation__bot-thinking--hidden'])) {
          botThinkingElement.classList.add(cssModuleClasses['history-conversation__bot-thinking--hidden']);
        }
      }
    }
  };

  const handleSetValueAssistantTyping = (value: string | undefined): void => {
    setValueAssistantTyping(value);
    if (value === undefined) {
      isSourceChat.current = undefined;
    }
  };

  const handleSearchInternetLoading = (isLoading: boolean): void => {
    isLoadingSearch.current = isLoading;
  };

  const handleSetScrollOnTop = (isScroll: boolean): void => {
    isLoadScrollOntop.current = isScroll;
  };

  const handleSetFunctionName = (value: string | undefined): void => {
    setFunctionName(value);
  };

  const handleGetTextContentOfBotMessage = (e: React.MouseEvent<HTMLDivElement>): string => {
    let parentElement: HTMLElement | null = e.currentTarget?.parentElement;

    while (parentElement) {
      if (parentElement) {
        if (parentElement.classList.contains(cssModuleClasses['item-message__wrap'])) {
          break;
        }

        parentElement = parentElement.parentElement;
      } else {
        break;
      }
    }
    return parentElement
      ? (parentElement as HTMLElement).querySelector(`div.${cssModuleClasses['item-message__content']}`)?.textContent ||
          ''
      : '';
  };

  const handleCopyAssistantMessage = (e: MouseEvent<HTMLDivElement>): void => {
    if (e.currentTarget) {
      copyToClipboard(handleGetTextContentOfBotMessage(e));

      messageApi.success(t('text_copied'));
    }
  };

  const handleSendModel = (
    chatSource: number,
    modelChat: string,
    modelType: number,
    index: number,
    responseGetAllConversations?: BaseRes<ConversationItem[]>,
  ) => {
    props.handleSocketConnect();
    props.handleSetPending();
    handleToggleBotThinking(true);
    isSourceChat.current = chatSource;
    props.handleSourceChatRelation(chatSource, modelChat, modelType);
    if (typeof props.chatAssistantId === 'number' && responseGetAllConversations && responseGetAllConversations.items) {
      const contentBase64 = Buffer.from(String(responseGetAllConversations.items[index - 1].title), 'utf8')
        .toString('base64')
        .replaceAll(' ', '+');
      const hash = createHash('sha256')
        .update(contentBase64 + props.chatAssistantId + KEY_CAKEAI_CHAT)
        .digest('hex');

      dispatch(
        addNewChat({
          chatId: Number(props.chatAssistantId),
          content: responseGetAllConversations.items[index - 1].title,
          title: responseGetAllConversations.items[index - 1].title,
          type: undefined,
          createdAt: dayjs().format(),
          deleted: false,
          id: Math.floor(Math.random() * 100) + 1,
          role: TypeRoleString.USER,
          updatedAt: dayjs().format(),
          userId: 0,
          source: chatSource,
        }),
      );

      handleSetScrollOnTop(true);

      props.handleListenSocket();

      dispatch(
        createNewConversationV2({
          content: contentBase64,
          title: responseGetAllConversations.items[index - 1].title,
          chatId: props.chatAssistantId,
          hash: hash,
          model: modelChat,
          type: ContentType.TEXT,
          chatSource,
        }),
      )
        .unwrap()
        .then()
        .catch(() => {
          props.handleSetPause();
        });
    }
  };

  const handleFeedBack = (chatItemId: number, likeType: number) => {
    dispatch(addFeedback({ chatItemId, likeType }));
  };

  const renderIconAction = (
    id: number,
    index: number,
    title: string,
    roleConversation?: string,
    like?: number | null,
    // relatedContents?: IRelatedContentsItem[],
    // responseGetAllConversations?: BaseRes<ConversationItem[]>,
  ): ReactNode => {
    // const indexAnswer = indexes[id] || 0;
    return (
      <>
        {roleConversation === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT) ? (
          <div className={cssModuleClasses['item-icon__assistant']}>
            <div className={cssModuleClasses['item-icon__action_assistant']}>
              <div onClick={handleCopyAssistantMessage} className={cssModuleClasses['item-icon_copy']}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="icon-sm"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7 5C7 3.34315 8.34315 2 10 2H19C20.6569 2 22 3.34315 22 5V14C22 15.6569 20.6569 17 19 17H17V19C17 20.6569 15.6569 22 14 22H5C3.34315 22 2 20.6569 2 19V10C2 8.34315 3.34315 7 5 7H7V5ZM9 7H14C15.6569 7 17 8.34315 17 10V15H19C19.5523 15 20 14.5523 20 14V5C20 4.44772 19.5523 4 19 4H10C9.44772 4 9 4.44772 9 5V7ZM5 9C4.44772 9 4 9.44772 4 10V19C4 19.5523 4.44772 20 5 20H14C14.5523 20 15 19.5523 15 19V10C15 9.44772 14.5523 9 14 9H5Z"
                    fill="#5d5d5d"
                  ></path>
                </svg>
              </div>

              {(like === FeedBackType.LIKE || !like) && (
                <div className={cssModuleClasses['item-icon_copy']}>
                  {like === FeedBackType.LIKE ? (
                    <div className="w-full h-full flex justify-center items-center">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="#5d5d5d" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10.4933 2.24145C10.6705 1.93631 11.0263 1.77698 11.3766 1.84591C12.9688 2.15921 13.9371 3.75763 13.4595 5.28453L12.7524 7.66797H14.0805C16.2694 7.66797 17.8591 9.71567 17.2831 11.7933L16.1515 15.7534C15.7576 17.1743 14.4458 18.16 12.9488 18.16L7.97157 18.16C7.0564 18.1583 6.31505 17.4278 6.31505 16.527V7.66797H6.93102C7.22884 7.66797 7.50382 7.38853 7.65157 7.13413L10.4933 2.24145Z"></path>
                        <path d="M4.98959 7.66797C3.61457 7.66797 2.66748 8.80749 2.66748 10.1603V15.7534C2.66748 17.1062 3.61457 18.16 4.98959 18.16H5.4337C5.15125 17.6796 4.98959 17.1219 4.98959 16.527V7.66797Z"></path>
                      </svg>
                    </div>
                  ) : (
                    <div
                      className="w-full h-full flex justify-center items-center"
                      onClick={() => handleFeedBack(id, FeedBackType.LIKE)}
                    >
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="#5d5d5d" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10.9153 1.83987L11.2942 1.88772L11.4749 1.91507C13.2633 2.24201 14.4107 4.01717 13.9749 5.78225L13.9261 5.95901L13.3987 7.6719C13.7708 7.67575 14.0961 7.68389 14.3792 7.70608C14.8737 7.74486 15.3109 7.82759 15.7015 8.03323L15.8528 8.11819C16.5966 8.56353 17.1278 9.29625 17.3167 10.1475L17.347 10.3096C17.403 10.69 17.3647 11.0832 17.2835 11.5098C17.2375 11.7517 17.1735 12.0212 17.096 12.3233L16.8255 13.3321L16.4456 14.7276C16.2076 15.6001 16.0438 16.2356 15.7366 16.7305L15.595 16.9346C15.2989 17.318 14.9197 17.628 14.4866 17.8408L14.2982 17.9258C13.6885 18.1774 12.9785 18.1651 11.9446 18.1651H7.33331C6.64422 18.1651 6.08726 18.1657 5.63702 18.1289C5.23638 18.0962 4.87565 18.031 4.53936 17.8867L4.39679 17.8203C3.87576 17.5549 3.43916 17.151 3.13507 16.6553L3.013 16.4366C2.82119 16.0599 2.74182 15.6541 2.7044 15.1963C2.66762 14.7461 2.66827 14.1891 2.66827 13.5V11.667C2.66827 10.9349 2.66214 10.4375 2.77569 10.0137L2.83722 9.81253C3.17599 8.81768 3.99001 8.05084 5.01397 7.77639L5.17706 7.73928C5.56592 7.66435 6.02595 7.66799 6.66632 7.66799C6.9429 7.66799 7.19894 7.52038 7.33624 7.2803L10.2562 2.16995L10.3118 2.08792C10.4544 1.90739 10.6824 1.81092 10.9153 1.83987ZM7.33136 14.167C7.33136 14.9841 7.33714 15.2627 7.39386 15.4746L7.42999 15.5918C7.62644 16.1686 8.09802 16.6134 8.69171 16.7725L8.87042 16.8067C9.07652 16.8323 9.38687 16.835 10.0003 16.835H11.9446C13.099 16.835 13.4838 16.8228 13.7903 16.6963L13.8997 16.6465C14.1508 16.5231 14.3716 16.3444 14.5433 16.1221L14.6155 16.0166C14.7769 15.7552 14.8968 15.3517 15.1624 14.378L15.5433 12.9824L15.8079 11.9922C15.8804 11.7102 15.9368 11.4711 15.9769 11.2608C16.0364 10.948 16.0517 10.7375 16.0394 10.5791L16.0179 10.4356C15.9156 9.97497 15.641 9.57381 15.2542 9.31253L15.0814 9.20999C14.9253 9.12785 14.6982 9.06544 14.2747 9.03225C13.8477 8.99881 13.2923 8.99807 12.5003 8.99807C12.2893 8.99807 12.0905 8.89822 11.9651 8.72854C11.8398 8.55879 11.8025 8.33942 11.8646 8.13772L12.6556 5.56741L12.7054 5.36331C12.8941 4.35953 12.216 3.37956 11.1878 3.2178L8.49054 7.93948C8.23033 8.39484 7.81431 8.72848 7.33136 8.88967V14.167ZM3.99835 13.5C3.99835 14.2111 3.99924 14.7044 4.03058 15.0879C4.06128 15.4636 4.11804 15.675 4.19854 15.833L4.26886 15.959C4.44517 16.2466 4.69805 16.4808 5.0003 16.6348L5.13019 16.6905C5.27397 16.7419 5.46337 16.7797 5.74542 16.8028C5.97772 16.8217 6.25037 16.828 6.58722 16.8311C6.41249 16.585 6.27075 16.3136 6.1712 16.0215L6.10968 15.8194C5.99614 15.3956 6.00128 14.899 6.00128 14.167V9.00296C5.79386 9.0067 5.65011 9.01339 5.53741 9.02737L5.3587 9.06057C4.76502 9.21965 4.29247 9.66448 4.09601 10.2412L4.06085 10.3584C4.00404 10.5705 3.99835 10.8493 3.99835 11.667V13.5Z"></path>
                      </svg>
                    </div>
                  )}
                </div>
              )}

              {(like === FeedBackType.DISLIKE || !like) && (
                <div className={cssModuleClasses['item-icon_copy']}>
                  {like === FeedBackType.DISLIKE ? (
                    <div className="w-full h-full flex justify-center items-center">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="#5d5d5d" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9.50881 17.7486C9.33158 18.0537 8.97577 18.213 8.6255 18.1441C7.03327 17.8308 6.06502 16.2324 6.54255 14.7055L7.24966 12.322H5.92157C3.73272 12.322 2.14302 10.2743 2.71895 8.1967L3.85063 4.23665C4.2445 2.81575 5.55627 1.83 7.05325 1.83L12.0305 1.83C12.9457 1.83174 13.687 2.56219 13.687 3.463V12.322H13.0711C12.7732 12.322 12.4983 12.6015 12.3505 12.8559L9.50881 17.7486Z"></path>
                        <path d="M15.0125 12.322C16.3875 12.322 17.3346 11.1825 17.3346 9.8297V4.23665C17.3346 2.88384 16.3875 1.83 15.0125 1.83H14.5684C14.8508 2.31039 15.0125 2.86812 15.0125 3.463V12.322Z"></path>
                      </svg>
                    </div>
                  ) : (
                    <div
                      className="w-full h-full flex justify-center items-center"
                      onClick={() => handleFeedBack(id, FeedBackType.DISLIKE)}
                    >
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="#5d5d5d" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12.6687 5.83304C12.6687 5.22006 12.6649 4.91019 12.6394 4.70413L12.6062 4.52542C12.4471 3.93179 12.0022 3.45922 11.4255 3.26272L11.3083 3.22757C11.0963 3.17075 10.8175 3.16507 9.99974 3.16507H8.0554C7.04558 3.16507 6.62456 3.17475 6.32982 3.26175L6.2097 3.30374C5.95005 3.41089 5.71908 3.57635 5.53392 3.78616L5.45677 3.87796C5.30475 4.0748 5.20336 4.33135 5.03392 4.91702L4.83763 5.6221L4.45677 7.01761C4.24829 7.78204 4.10326 8.31846 4.02318 8.73929C3.94374 9.15672 3.94298 9.39229 3.98119 9.56448L4.03587 9.75784C4.18618 10.1996 4.50043 10.5702 4.91771 10.7901L5.05052 10.8477C5.20009 10.9014 5.40751 10.9429 5.72533 10.9678C6.15231 11.0012 6.70771 11.002 7.49974 11.002C7.71076 11.002 7.90952 11.1018 8.0349 11.2715C8.14465 11.4201 8.18683 11.6067 8.15404 11.7862L8.13548 11.8623L7.34447 14.4326C7.01523 15.5033 7.71404 16.6081 8.81126 16.7813L11.5095 12.0606L11.5827 11.9405C11.8445 11.5461 12.2289 11.2561 12.6687 11.1094V5.83304ZM17.3318 8.33304C17.3318 8.97366 17.3364 9.43432 17.2615 9.82327L17.2234 9.98538C16.949 11.0094 16.1821 11.8233 15.1872 12.1621L14.9861 12.2237C14.5624 12.3372 14.0656 12.3321 13.3337 12.3321C13.0915 12.3321 12.8651 12.4453 12.7204 12.6348L12.6638 12.7198L9.74388 17.8301C9.61066 18.0631 9.35005 18.1935 9.08372 18.1602L8.70579 18.1123C6.75379 17.8682 5.49542 15.9213 6.07396 14.041L6.60033 12.3272C6.22861 12.3233 5.90377 12.3161 5.62083 12.294C5.18804 12.26 4.79914 12.1931 4.44701 12.0391L4.29857 11.9668C3.52688 11.5605 2.95919 10.8555 2.72533 10.0205L2.68333 9.85257C2.58769 9.42154 2.62379 8.97768 2.71654 8.49026C2.80865 8.00634 2.97082 7.41139 3.17357 6.668L3.55443 5.27249L3.74583 4.58011C3.9286 3.94171 4.10186 3.45682 4.40404 3.06546L4.53685 2.9053C4.85609 2.54372 5.25433 2.25896 5.70189 2.07425L5.93626 1.99222C6.49455 1.82612 7.15095 1.83499 8.0554 1.83499H12.6667C13.3558 1.83499 13.9128 1.83434 14.363 1.87112C14.8208 1.90854 15.2266 1.98789 15.6033 2.17972L15.821 2.30179C16.317 2.6059 16.7215 3.04226 16.987 3.56351L17.0535 3.70608C17.1977 4.04236 17.2629 4.40311 17.2956 4.80374C17.3324 5.25398 17.3318 5.81094 17.3318 6.50003V8.33304ZM13.9978 10.9961C14.3321 10.9901 14.5013 10.977 14.6413 10.9395L14.7585 10.9033C15.3353 10.7069 15.7801 10.2353 15.9392 9.64163L15.9724 9.46292C15.998 9.25682 16.0017 8.94657 16.0017 8.33304V6.50003C16.0017 5.78899 16.0008 5.29566 15.9695 4.91214C15.9464 4.6301 15.9086 4.44069 15.8572 4.2969L15.8015 4.16702C15.6475 3.86478 15.4133 3.6119 15.1257 3.43558L14.9997 3.36526C14.8418 3.28477 14.6302 3.228 14.2546 3.19729C14.0221 3.1783 13.7491 3.17109 13.4118 3.168C13.6267 3.47028 13.7914 3.81126 13.8904 4.18069L13.9275 4.34378C13.981 4.62163 13.9947 4.93582 13.9978 5.3262V10.9961Z"></path>
                      </svg>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className={`flex flex-col gap-1 ${cssModuleClasses['gen-item-icon']}`}>
              {[
                {
                  key: ChatSource.GPT,
                  label: 'GPT',
                  chatSource: ChatSource.GPT,
                  model: convertTypeModelGPTToName(TypeModelGPT.CHAT_GPT_4O_MINI),
                  modelType: TypeModelGPT.CHAT_GPT_4O_MINI as number,
                  icon: iconChatGPT,
                },
                {
                  key: ChatSource.GEMINI,
                  label: 'Gemini',
                  chatSource: ChatSource.GEMINI,
                  model: convertTypeModelGeminiToName(TypeModelGemini.GEMINI_2_0_FLASH),
                  modelType: TypeModelGemini.GEMINI_2_0_FLASH as number,
                  icon: iconGemini,
                },
                {
                  key: ChatSource.CLAUDE,
                  label: 'Claude AI',
                  chatSource: ChatSource.CLAUDE,
                  model: convertTypeModelClaudeAIToName(TypeModelClaudeAI.CLAUDE_3_HAIKU),
                  modelType: TypeModelClaudeAI.CLAUDE_3_HAIKU as number,
                  icon: iconClaudeAI,
                },
                {
                  key: ChatSource.GROK,
                  label: 'Grok',
                  chatSource: ChatSource.GROK,
                  model: convertTypeModelGrokFromValueToName(TypeModelGrok.GROK_2),
                  modelType: TypeModelGrok.GROK_2 as number,
                  icon: iconGrok,
                },
                {
                  key: ChatSource.DEEPSEEK,
                  label: 'DeepSeek',
                  chatSource: ChatSource.DEEPSEEK,
                  model: convertTypeModelDeepSeekFromValueToName(TypeModelDeepSeek.DEEPSEEK_CHAT),
                  modelType: TypeModelDeepSeek.DEEPSEEK_CHAT as number,
                  icon: imageDeepSeek,
                },
              ]
                .filter((item: any) => item.key !== props.chatSource)
                .map(({ key, chatSource, label, model, icon, modelType }) => (
                  <div
                    key={key}
                    onClick={() => handleSendModel(chatSource, model, modelType, index, responseGetAllConversations)}
                  >
                    <div className="flex border border-solid border-[#52649a21] rounded-2xl">
                      <div className={clsx('rounded-s-2xl py-1 px-3 text-white', cssModuleClasses['compare-text'])}>
                        So sánh
                      </div>

                      <div className="py-1 px-3 flex gap-2">
                        <Image src={icon} alt="" width={20} height={20} className="rounded-md" />
                        <span className="">{label}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          typeof title === 'string' &&
          title.trim() !== '' && (
            <div onClick={() => handleEditText(index, title)} className="flex">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="icon-md"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M13.2929 4.29291C15.0641 2.52167 17.9359 2.52167 19.7071 4.2929C21.4784 6.06414 21.4784 8.93588 19.7071 10.7071L18.7073 11.7069L11.6135 18.8007C10.8766 19.5376 9.92793 20.0258 8.89999 20.1971L4.16441 20.9864C3.84585 21.0395 3.52127 20.9355 3.29291 20.7071C3.06454 20.4788 2.96053 20.1542 3.01362 19.8356L3.80288 15.1C3.9742 14.0721 4.46243 13.1234 5.19932 12.3865L13.2929 4.29291ZM13 7.41422L6.61353 13.8007C6.1714 14.2428 5.87846 14.8121 5.77567 15.4288L5.21656 18.7835L8.57119 18.2244C9.18795 18.1216 9.75719 17.8286 10.1993 17.3865L16.5858 11L13 7.41422ZM18 9.5858L14.4142 6.00001L14.7071 5.70712C15.6973 4.71693 17.3027 4.71693 18.2929 5.70712C19.2831 6.69731 19.2831 8.30272 18.2929 9.29291L18 9.5858Z"
                  fill="#5d5d5d"
                ></path>
              </svg>
            </div>
          )
        )}
      </>
    );
  };

  const handleEditText = (indexNumber: number, title: string) => {
    isShowEditText.setTrue();
    setIndexEditText(indexNumber);
    formEdit.setFieldValue('content', title);
    // refTextArea.current = title;
  };

  const handleCancel = () => {
    isShowEditText.setFalse();
    setIndexEditText(undefined);
  };

  const handleValuesChange = (_: any, values: any) => {
    if (values['content'] === '') {
      handleDisableDivSendMessage();
    } else if (divSendMessageRef.current) {
      if (divSendMessageRef.current.classList.contains(cssModuleClasses['disabled-div-send-message'])) {
        divSendMessageRef.current.classList.remove(cssModuleClasses['disabled-div-send-message']);
      }
    }
  };

  const handleSendChat = () => {
    handleToggleBotThinking(true);
    isShowEditText.setFalse();
    setIndexEditText(undefined);

    const contentBase64 = Buffer.from(formEdit.getFieldValue('content').trim(), 'utf8')
      .toString('base64')
      .replaceAll(' ', '+');
    const dataString = contentBase64 + props.chatAssistantId + KEY_CAKEAI_CHAT;
    const hash = createHash('sha256').update(dataString).digest('hex');

    dispatch(
      addNewChat({
        chatId: Number(props.chatAssistantId),
        content: formEdit.getFieldValue('content'),
        title: formEdit.getFieldValue('content'),
        type: undefined,
        createdAt: dayjs().format(),
        deleted: false,
        id: Math.floor(Math.random() * 100) + 1,
        role: TypeRoleString.USER,
        updatedAt: dayjs().format(),
        userId: 0,
      }),
    );

    handleSetScrollOnTop(true);

    dispatch(
      createNewConversationV2({
        content: contentBase64,
        title: formEdit.getFieldValue('content'),
        chatId: props.chatAssistantId,
        hash: hash,
        model: getModelChatWithAssistant(props.chatSource),
        type: ContentType.TEXT,
      }),
    );

    props.handleListenSocket();
  };

  const renderIconSource = (source?: number) => {
    switch (source) {
      case ChatSource.CLAUDE:
        return iconClaudeAI;

      case ChatSource.DEEPSEEK:
        return imageDeepSeek;

      case ChatSource.GPT:
        return iconChatGPT;

      case ChatSource.GROK:
        return iconGrok;

      case ChatSource.GEMINI:
        return iconGemini;

      default:
        return iconChatGPT;
    }
  };

  useImperativeHandle(ref, () => ({
    handleScrollBottomListMessage,
    handleSetScrollOnTop,
    handleToggleBotThinking,
    handleSetValueAssistantTyping,
    handleSearchInternetLoading,
    handleSetFunctionName,
    handleSetChatSource,
  }));

  useEffect((): void => {
    if (
      responseGetAllConversations &&
      responseGetAllConversations.items &&
      responseGetAllConversations.items.length > 0
    ) {
      const latest = responseGetAllConversations?.items?.at(-1);
      const isLatestUser = latest?.role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_USER);

      if (isLatestUser && lastUserMessageRef.current) {
        lastUserMessageRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      } else {
        if (isLoadFirstHistory.value) {
          timerId.current = setTimeout(() => {
            handleScrollBottomListMessage();
          }, 500);

          isLoadFirstHistory.setFalse();
        }
      }
    }
  }, [responseGetAllConversations]);

  useEffect((): ReturnType<EffectCallback> => {
    return () => {
      if (typeof timerId.current === 'number') {
        clearTimeout(timerId.current);
      }
    };
  }, []);

  return (
    <>
      {contextHolder}

      <div className={clsx('h-full overflow-hidden', cssModuleClasses['history-conversation__wrap'])}>
        <div
          className={clsx(
            'h-full overflow-x-hidden overflow-y-auto',
            cssModuleClasses['history-conversation__container'],
          )}
        >
          <ul className={clsx('h-fit flex flex-col gap-y-6', cssModuleClasses['history-conversation__list'])}>
            {responseGetAllConversations?.items?.map(
              ({ id, title, role, relatedContents, source, like, type, files }, index) => (
                <li
                  key={id + generateString()}
                  style={{
                    scrollMarginTop:
                      role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_USER) &&
                      index === Number(responseGetAllConversations?.items?.length) - 1
                        ? '20px'
                        : '',
                    minHeight:
                      isLoadScrollOntop.current &&
                      role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT) &&
                      index === Number(responseGetAllConversations?.items?.length) - 1
                        ? 'calc(100dvh - 248px)'
                        : '',
                  }}
                  ref={
                    role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_USER) &&
                    index === Number(responseGetAllConversations?.items?.length) - 1
                      ? lastUserMessageRef
                      : null
                  }
                  className={clsx(
                    'flex gap-x-3',
                    `${
                      role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
                        ? clsx(cssModuleClasses['history-conversation__item--assitant'])
                        : clsx(cssModuleClasses['history-conversation__item--user'])
                    }`,
                    cssModuleClasses['history-conversation__item'],
                  )}
                >
                  {role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT) && (
                    <div className={clsx(cssModuleClasses['item__avatar'])}>
                      <div
                        className={
                          role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
                            ? cssModuleClasses['item__avatar--guru']
                            : ''
                          // 'h-9 w-9 bg-primary flex justify-center items-center rounded overflow-hidden'
                        }
                      >
                        {role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT) && (
                          <Image src={renderIconSource(source)} alt="" className="w-8 h-8 rounded-full" />
                        )}
                      </div>
                    </div>
                  )}

                  <div className={clsx('flex-1 flex items-start gap-x-3', cssModuleClasses['item-message__wrap'])}>
                    <div
                      className={clsx(
                        `${
                          role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
                            ? `w-full ${
                                showHideRelatedChat.current && index === indexChatIsLoading.current ? 'hidden' : 'block'
                              }`
                            : isShowEditText.value && indexEditText === index
                            ? 'w-full flex flex-col items-end'
                            : 'max-w-[70%] flex flex-col items-end gap-2'
                        }`,
                        cssModuleClasses['item-message__content'],
                      )}
                    >
                      {type === ContentType.FILE &&
                        files &&
                        files.length > 0 &&
                        files.map((item, index) => (
                          <div key={index}>
                            {isSupportedFile(item.nameFile) ? (
                              <div className="bg-[#f1f1f1] py-[5px] relative px-2 rounded-md flex w-[300px] gap-3 items-center">
                                <div className="bg-[#10a37f] w-9 h-9 rounded-lg flex justify-center items-center">
                                  <FontAwesomeIcon
                                    icon={item.nameFile.toLowerCase().endsWith('.ogg') ? faFileAudio : faFileAlt}
                                    className="text-lg text-white"
                                  />
                                </div>
                                <div className="flex-1 w-[200px]">
                                  <div className="whitespace-nowrap overflow-hidden text-ellipsis">{item.nameFile}</div>
                                  <div className="uppercase">{item.nameFile?.split('.').pop()}</div>
                                </div>
                              </div>
                            ) : (
                              <Image
                                unoptimized
                                src={item.originUrl}
                                width={200}
                                height={200}
                                className="rounded-md object-cover"
                                alt=""
                              />
                            )}
                          </div>
                        ))}

                      {role !== convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT) &&
                      isShowEditText &&
                      indexEditText === index ? (
                        <div className="bg-[#9f9f9f] bg-opacity-10 rounded-[5px] border border-solid border-[#e3e3e3] p-3 w-full">
                          <div className="max-h-[25dvh] overflow-auto">
                            <Form form={formEdit} onValuesChange={handleValuesChange}>
                              <Form.Item name="content" style={{ marginBottom: 12 }}>
                                <Input.TextArea
                                  autoSize={{ minRows: 1, maxRows: 3 }}
                                  className={cssModuleClasses['input_textaera']}
                                />
                              </Form.Item>
                            </Form>
                          </div>

                          <div className="flex justify-end gap-2">
                            <div
                              className="bg-[#9d9c9c] px-3 rounded-3xl cursor-pointer text-white"
                              onClick={handleCancel}
                            >
                              {t('text_cancel')}
                            </div>
                            <div
                              ref={divSendMessageRef}
                              onClick={handleSendChat}
                              className={`bg-[#10a37f] text-white px-3 rounded-3xl cursor-pointer `}
                            >
                              {t('text_send')}
                            </div>
                          </div>
                        </div>
                      ) : relatedContents && relatedContents.length > 0 ? (
                        relatedContents.map((item, index) => {
                          return (
                            index === (indexes[id] || 0) && (
                              <MarkdownMessage key={index} content={item.content} role={'assistant'} />
                            )
                          );
                        })
                      ) : (
                        <MarkdownMessage content={title} role={role} />
                      )}
                    </div>

                    {(!showHideRelatedChat.current || index !== indexChatIsLoading.current) && (
                      <div className={cssModuleClasses['item-message__action']}>
                        {isShowEditText && indexEditText !== index && (
                          <div
                            className={clsx(
                              `${
                                role !== convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
                                  ? typeof title === 'string' &&
                                    title.trim() !== '' &&
                                    cssModuleClasses['action-icon__user']
                                  : cssModuleClasses['action-icon__bot']
                              }`,
                              'cursor-pointer overflow-hidden',
                              cssModuleClasses['action-icon__wrap'],
                            )}
                          >
                            {renderIconAction(id, index, title, role, like)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              ),
            )}

            {(isLoadingSearch.current || valueAssistantTyping || valueAssistantTyping === '') && (
              <li
                style={{ minHeight: 'calc(100dvh - 248px)' }}
                className={clsx('flex gap-x-3', cssModuleClasses['history-conversation__item'])}
              >
                <div className={clsx(cssModuleClasses['item__avatar'])}>
                  <div className={cssModuleClasses['item__avatar--guru']}>
                    <Image src={renderIconSource(isSourceChat.current)} alt="" className="w-8 h-8 rounded-full" />
                  </div>
                </div>

                <div className={clsx('flex-1 w-full flex items-start', cssModuleClasses['item-message__wrap'])}>
                  {!isLoadingSearch.current ? (
                    <div className={clsx('flex-1 w-full', cssModuleClasses['item-message__content'])}>
                      <MarkdownMessage
                        content={valueAssistantTyping!}
                        role={convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)}
                      />
                    </div>
                  ) : (
                    <div className={clsx('flex-1 w-full', cssModuleClasses['animate-search'])}>
                      <p>{functionName}</p>
                    </div>
                  )}
                </div>
              </li>
            )}

            <li
              style={{ minHeight: 'calc(100dvh - 248px)' }}
              className={clsx(
                'flex gap-x-3',
                cssModuleClasses['history-conversation__item'],
                cssModuleClasses['history-conversation__bot-thinking'],
                cssModuleClasses['history-conversation__bot-thinking--hidden'],
              )}
            >
              <div className={clsx(cssModuleClasses['item__avatar'])}>
                <div className={cssModuleClasses['item__avatar--guru']}>
                  <Image src={renderIconSource(isSourceChat.current)} alt="" className="w-8 h-8 rounded-full" />
                </div>
              </div>

              <div className={clsx('flex-1', cssModuleClasses['item-message__wrap'])}>
                <div className={clsx('flex', cssModuleClasses['message-bot-thinking'])}>
                  <div className={cssModuleClasses['item__thinking']}>
                    <span>.</span>
                  </div>
                  <div className={cssModuleClasses['item__thinking']}>
                    <span>.</span>
                  </div>
                  <div className={cssModuleClasses['item__thinking']}>
                    <span>.</span>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
};

export default forwardRef<HistoryConversationRef, any>(HistoryConversation);
