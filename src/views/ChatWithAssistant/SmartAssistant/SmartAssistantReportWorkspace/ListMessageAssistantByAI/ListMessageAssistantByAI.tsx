'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { EffectCallback, MouseEvent, ReactNode, Ref } from 'react';

import { message } from 'antd';
import { clsx } from 'clsx';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

import { chatSelector } from '@/api/chat';
import { ContentType, convertRoleChatConversationFromValueToName, RoleChatConversation } from '@/config/enum';
import { useAppSelector } from '@/hooks';
import { copyToClipboard, generateString } from '@/utils';

import { MarkdownMessage } from '@/components/MarkdownMessage';
import { isSupportedFile } from '@/utils/checkShowFile';
import { faFileAlt, faFileAudio } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useTranslations } from 'next-intl';
import cssModuleClasses from './ListMessageAssistantByAI.module.scss';
import IconAIBot from './icons/icon-ai-bot';

export interface HistoryConversationRef {
  handleToggleBotThinking: (isThinking: boolean) => void;
  handleSetValueAssistantTyping: (value: string | undefined) => void;
}

const HistoryConversation = ({}, ref: Ref<unknown>) => {
  const t = useTranslations('ChatPage');
  const { responseGetAllConversations } = useAppSelector(chatSelector);

  const timerId = useRef<ReturnType<typeof setTimeout>>(null);

  const [valueAssistantTyping, setValueAssistantTyping] = useState<string | undefined>(undefined);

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

      message.success(t('text_copied'));
    }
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
  };

  const renderIconAction = (roleConversation?: string): ReactNode => {
    return (
      <>
        {roleConversation === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT) && (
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
            </div>
          </div>
        )}
      </>
    );
  };

  useImperativeHandle(ref, () => ({
    handleToggleBotThinking,
    handleSetValueAssistantTyping,
  }));

  useEffect((): ReturnType<EffectCallback> => {
    return () => {
      if (typeof timerId.current === 'number') {
        clearTimeout(timerId.current);
      }
    };
  }, []);

  return (
    <>
      {responseGetAllConversations &&
        responseGetAllConversations.items &&
        responseGetAllConversations.items.length > 0 && (
          <div className={clsx('h-full overflow-hidden', cssModuleClasses['history-conversation__wrap'])}>
            <div
              className={clsx(
                'h-full overflow-x-hidden overflow-y-auto',
                cssModuleClasses['history-conversation__container'],
              )}
            >
              <ul className={clsx('h-fit flex flex-col gap-y-6', cssModuleClasses['history-conversation__list'])}>
                {responseGetAllConversations?.items?.map(({ id, title, role, files, type }) => (
                  <li
                    key={id + generateString()}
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
                        <div className={cssModuleClasses['item__avatar--guru']}>
                          <IconAIBot />
                        </div>
                      </div>
                    )}

                    <div className={clsx('flex-1 flex items-start gap-x-3', cssModuleClasses['item-message__wrap'])}>
                      <div
                        className={clsx(
                          `${
                            role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
                              ? `flex-1 w-full `
                              : 'max-w-full lg:max-w-[70%] flex flex-col items-end gap-1'
                          }`,

                          cssModuleClasses['item-message__content'],
                        )}
                      >
                        {type === ContentType.FILE &&
                          files &&
                          files.length > 0 &&
                          files.map((item, index) => (
                            <div key={index}>
                              {isSupportedFile(item.nameFile) && (
                                <div className="bg-[#f1f1f1] py-[5px] relative px-2 rounded-md flex w-[300px] gap-3 items-center">
                                  <div className="bg-[#10a37f] w-9 h-9 rounded-lg flex justify-center items-center">
                                    <FontAwesomeIcon
                                      icon={item.nameFile.toLowerCase().endsWith('.ogg') ? faFileAudio : faFileAlt}
                                      className="text-lg text-white"
                                    />
                                  </div>
                                  <div className="flex-1 w-[200px]">
                                    <div className="whitespace-nowrap overflow-hidden text-ellipsis">
                                      {item.nameFile}
                                    </div>
                                    <div className="uppercase">{item.nameFile?.split('.').pop()}</div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}

                        <div>
                          <MarkdownMessage content={title} role={role} />
                        </div>
                      </div>

                      <div className={cssModuleClasses['item-message__action']}>
                        <div
                          className={clsx(
                            `${
                              role !== convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
                                ? ''
                                : cssModuleClasses['action-icon__bot']
                            }`,
                            'cursor-pointer overflow-hidden',
                            cssModuleClasses['action-icon__wrap'],
                          )}
                        >
                          {renderIconAction(role)}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}

                {valueAssistantTyping?.trim() && (
                  <li className={clsx('flex gap-x-3', cssModuleClasses['history-conversation__item'])}>
                    <div className={clsx(cssModuleClasses['item__avatar'])}>
                      <div className={cssModuleClasses['item__avatar--guru']}>
                        <IconAIBot />
                      </div>
                    </div>

                    <div className={clsx('flex-1 w-full flex items-start', cssModuleClasses['item-message__wrap'])}>
                      <div className={clsx('flex-1 w-full', cssModuleClasses['item-message__content'])}>
                        <MarkdownMessage
                          content={valueAssistantTyping!}
                          role={convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)}
                        />
                      </div>
                    </div>
                  </li>
                )}

                <li
                  className={clsx(
                    'flex gap-x-3',
                    cssModuleClasses['history-conversation__item'],
                    cssModuleClasses['history-conversation__bot-thinking'],
                    cssModuleClasses['history-conversation__bot-thinking--hidden'],
                  )}
                >
                  <div className={clsx(cssModuleClasses['item__avatar'])}>
                    <div className={cssModuleClasses['item__avatar--guru']}>
                      <IconAIBot />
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
        )}
    </>
  );
};

export default forwardRef<HistoryConversationRef, any>(HistoryConversation);
