'use client';

import type { FC } from 'react';

import type { GetAllChatBotResponse } from '@/types/api/chat';

import { Button, Empty, Popconfirm, Spin } from 'antd';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'nextjs-toploader/app';
import { useEffect } from 'react';
import { useBoolean } from 'usehooks-ts';

import { chatSelector, getAllChatBot } from '@/api/chat';
import { TypeApi } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { deleteChatBot, detailSettingBot, getDetailChatBot } from '../../api/chat/action';
import { KEY_DETAIL, KEY_HISTORY } from './DetailBot/DetailBot';

import { ModalAddBot } from './ModalAddBot';

import iconBotChat from '@/assets/icons/bot_02.png';
import iconChatBot from '@/assets/images/iconChatBot.png';

import { ChatBotAIProps } from '@/types/components';
import styles from './TrainBot.module.scss';

const ChatBotAI: FC<ChatBotAIProps> = ({ type }) => {
  const translation = useTranslations('TrainBot');

  const dispatch = useAppDispatch();
  const { responseGetAllChatBot, pendingGetAllChatBot, responseAddNewChatBot, responseDeleteChatBot } =
    useAppSelector(chatSelector);

  const router = useRouter();
  const isShowModal = useBoolean(false);

  const handleShowDetail = (data: GetAllChatBotResponse, keyTab: string) => {
    router.push(`${PRIVATE_ROUTERS.CHAT_BOT_AI.INDEX}/${data.code}?t=${keyTab}&botId=${data.id}`);
    dispatch(getDetailChatBot({ code: data.code }));
    dispatch(detailSettingBot({ code: data.code }));
  };

  const handleDeleteChatBot = (id: number): void => {
    dispatch(deleteChatBot({ id }));
  };

  const handleCloseModal = () => {
    isShowModal.setFalse();
  };

  useEffect(() => {
    // if (responseAddNewChatBot || responseDeleteChatBot) {
    dispatch(getAllChatBot({ page: 0, typeChatBot: TypeApi.GET_NEW, type }));
    // }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseAddNewChatBot, responseDeleteChatBot]);

  useEffectOnce(() => {
    dispatch(getAllChatBot({ page: 0, typeChatBot: TypeApi.GET_NEW, type }));
  });

  return (
    <>
      <div className="flex-1 h-full relative flex-row overflow-hidden">
        <div className={`w-full h-full flex flex-col relative text-[#343541] sm:h-[calc(100% - 70px)]`}>
          <div className={`${styles['trainbot__header']}`}>
            <div className={`${styles.titleLinePageBot} flex justify-between flex-wrap`}>
              <div className="flex justify-between items-center w-full px-2 lg:px-5 py-2.5 lg:py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Image src={iconChatBot} width={30} height={30} alt="" />
                  <span className="text-base">Chatbot AI</span>
                </div>

                <Button onClick={() => isShowModal.setTrue()} className="py-3" type="primary">
                  <div className="justify-end items-center flex">
                    <svg width="16" height="16" viewBox="0 0 17 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="2.5" y="2" width="12" height="12" rx="6" stroke="#fff" strokeWidth="1.25"></rect>
                      <path d="M8.5 6V10" stroke="#fff" strokeWidth="1.25" strokeLinecap="round"></path>
                      <path d="M10.5 8L6.5 8" stroke="#fff" strokeWidth="1.25" strokeLinecap="round"></path>
                    </svg>

                    <div className="ml-2 hidden md:block">
                      <span>{translation('train_bot_text_1')}</span>
                    </div>
                  </div>
                </Button>
              </div>
            </div>
          </div>
          {pendingGetAllChatBot ? (
            <div className="h-full w-full flex justify-center items-center">
              <Spin />
            </div>
          ) : (
            <>
              {responseGetAllChatBot &&
                responseGetAllChatBot.items &&
                (responseGetAllChatBot.items.length === 0 ? (
                  <Empty description={translation('train_bot_text_7')} />
                ) : (
                  <div className={`${styles['trainbot__chatbot_list']} items-center overflow-auto`}>
                    {responseGetAllChatBot.items.map((data) => (
                      <div
                        key={data.id}
                        className={`${styles['trainbot__chatbot_item']} text-[#343541] border border-solid border-[#c4c4c4] cursor-pointer`}
                      >
                        <div className="flex justify-between w-full">
                          <div className={styles['item_bot_chat_icon']}>
                            <Image
                              src={
                                data.note && JSON.parse(data.note).logoCompany
                                  ? JSON.parse(data.note).logoCompany
                                  : iconBotChat
                              }
                              alt="Bot chat"
                              width={40}
                              height={40}
                              unoptimized
                            />
                          </div>
                          <Popconfirm
                            onConfirm={() => handleDeleteChatBot(data.id)}
                            style={{ cursor: 'pointer' }}
                            title={`${translation('train_bot_text_8')} ${data.name}`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth="1.5"
                              stroke="currentColor"
                              aria-hidden="true"
                              className={`${styles.iconDelete} w-5 h-5`}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                              ></path>
                            </svg>
                          </Popconfirm>
                        </div>
                        <div className={styles.item_bot_chat_title}>
                          <span>{data.name}</span>
                        </div>
                        <div className={styles.item_bot_chat_description} style={{ WebkitBoxOrient: 'vertical' }}>
                          <span>{data.description}</span>
                        </div>
                        <div className={`flex justify-between mt-4 w-full ${styles['item_bot_chat_button']}`}>
                          <Button
                            onClick={(): void => {
                              handleShowDetail(data, KEY_HISTORY);
                            }}
                            className={styles.light}
                          >
                            <span>{translation('train_bot_text_2')}</span>
                          </Button>
                          <Button
                            onClick={(): void => {
                              handleShowDetail(data, KEY_DETAIL);
                            }}
                            className={styles.light}
                          >
                            <span>{translation('train_bot_text_3')}</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
            </>
          )}
        </div>
      </div>

      <ModalAddBot isOpen={isShowModal.value} onCancel={handleCloseModal} type={type} />
    </>
  );
};

export default ChatBotAI;
