'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { EffectCallback, Ref } from 'react';

import { message } from 'antd';
import { clsx } from 'clsx';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

import { chatSelector } from '@/api/chat';
import { convertRoleChatConversationFromValueToName, RoleChatConversation } from '@/config/enum';
import { useAppSelector } from '@/hooks';
import { generateString } from '@/utils';

import { MarkdownMessage } from '@/components/MarkdownMessage';

import cssModuleClasses from './HistoryConversation.module.scss';

export interface HistoryConversationRef {
  handleScrollBottomListMessage: () => void;
  handleToggleBotThinking: (isThinking: boolean) => void;
  handleSetValueAssistantTyping: (value: string | undefined) => void;
}

const HistoryConversation = ({}, ref: Ref<unknown>) => {
  const [messageApi, contextHolder] = message.useMessage();

  const { responseGetAllChatAssistant } = useAppSelector(chatSelector);

  const timerId = useRef<ReturnType<typeof setTimeout>>(null);

  const [valueAssistantTyping, setValueAssistantTyping] = useState<string | undefined>(undefined);

  const handleScrollBottomListMessage = (): void => {
    const listMessageElementWrap: HTMLDivElement | null = document.querySelector(
      `div.${cssModuleClasses['history-conversation__container']}`,
    );

    if (listMessageElementWrap) {
      listMessageElementWrap.scrollTop = listMessageElementWrap.scrollHeight;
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
    console.log(messageApi);
  };

  useImperativeHandle(ref, () => ({
    handleScrollBottomListMessage,
    handleToggleBotThinking,
    handleSetValueAssistantTyping,
  }));

  useEffect((): void => {
    if (
      responseGetAllChatAssistant &&
      responseGetAllChatAssistant.items &&
      responseGetAllChatAssistant.items.length > 0
    ) {
      timerId.current = setTimeout(() => {
        handleScrollBottomListMessage();
      }, 500);
    }
  }, [responseGetAllChatAssistant]);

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
            {responseGetAllChatAssistant?.items?.map(({ id, title, role }) => (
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
                <div className={clsx('flex-1 flex items-start gap-x-3', cssModuleClasses['item-message__wrap'])}>
                  <div
                    className={clsx(
                      `${
                        role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
                          ? `flex-1 w-full `
                          : 'max-w-[70%] flex flex-col items-end gap-2'
                      }`,
                      cssModuleClasses['item-message__content'],
                    )}
                  >
                    <MarkdownMessage content={title} role={role} />
                  </div>
                </div>
              </li>
            ))}

            {valueAssistantTyping?.trim() && (
              <li className={clsx('flex gap-x-3', cssModuleClasses['history-conversation__item'])}>
                <div className={clsx('flex-1 w-full flex items-start', cssModuleClasses['item-message__wrap'])}>
                  <MarkdownMessage
                    content={valueAssistantTyping!}
                    role={convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)}
                  />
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
