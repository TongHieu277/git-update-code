/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import type { EffectCallback, FC, WheelEvent } from 'react';

import type { GetAllChatBotResponse, GetAllHistoryChatBotResponse } from '@/types/api/chat';

import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Col, Drawer, Input, Row, Select, Spin, Switch } from 'antd';
import { createHash } from 'crypto';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

import { Image as ImageAntd } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useDebounceCallback } from 'usehooks-ts';

import {
  addMessageConversationsBot,
  chatSelector,
  chatWithChatGPTSummary,
  getAllConversationsBot,
  getAllHistoryChatBot,
  resetResponseAddNewChatBotItem,
  resetResponseCreateNewChatBot,
  updateChatItem,
} from '@/api/chat';
import {
  KEY_CAKEAI_CHAT,
  NEXT_PUBLIC_BASE_URL_SOCKET,
  THE_FIRST_MESSAGE_BELONGS_TO_JSON,
  TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07,
} from '@/config/constants';
import { useAppDispatch, useAppSelector, useResize } from '@/hooks';

import { convertRoleChatConversationFromValueToName, RoleChatConversation, TypeApi } from '@/config/enum';

import logoSia from '@/assets/icons/brain_logo_white.svg';
import inforIcon from '@/assets/icons/info.svg';
import inforPreview from '@/assets/icons/review.png';
import reloadIcon from '@/assets/icons/rotate-right.svg';
import { MarkdownMessage } from '@/components/MarkdownMessage';
import { InputContainer } from './InputContainer';
import { RenderMessageList } from './RenderMessageList';

import { ChatTag, convertChatTagFromValueToName } from '@/config/enum/chatbot-ai';
import styles from './InboxList.module.scss';

const KEY_RATING_CONTENT = 'ratingContent';

const InboxList: FC<{ recorDataChatBot: GetAllChatBotResponse }> = ({ recorDataChatBot }) => {
  const dispatch = useAppDispatch();
  const {
    responseGetAllHistoryChatBot,
    responseGetAllConversationsBot,
    pendingGetAllConversationsBot,
    responseDetailBot,
    responseUpdateAutoReply,
  } = useAppSelector(chatSelector);
  const { screenWidth } = useResize();
  const [dataChatHistory, setDataChatHistory] = useState<GetAllHistoryChatBotResponse>();
  const translation = useTranslations('TrainBot');

  const pageHistoryCurrent = useRef<number>(0);
  const pageHistoryChat = useRef<number>(0);
  const socketRef = useRef<any>(null);
  const chatbotAppMessageListRef = useRef<HTMLDivElement>(null);

  const [allHistoryChatBot, setAllHistoryChatBot] = useState<GetAllHistoryChatBotResponse[]>([]);
  const [keyFetch, setKeyFetch] = useState<string>('scroll');
  const [showSummaryChat, setShowSummaryChat] = useState<boolean>(false);
  const [searchAllChatBot, setSearchAllChatBot] = useState<string>();
  const [valueTyping, setValueTyping] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);
  const [typeDawer, setTypeDawer] = useState<string>('');
  const [valueSelectTag, setSelectTag] = useState<number>();
  const [autoReply, setAutoReply] = useState<boolean>();

  const handleClickChat = (data: GetAllHistoryChatBotResponse) => {
    setValueTyping('');
    if (data.id !== dataChatHistory?.id) {
      setDataChatHistory(data);
      setSelectTag(data.tag);
      setAutoReply(data.autoReply);

      const dataString = data.id + String(KEY_CAKEAI_CHAT);
      const hash = createHash('sha256').update(dataString).digest('hex');

      dispatch(getAllConversationsBot({ page: 0, chatId: data.id, hash, typeApi: TypeApi.GET_NEW }));
    } else {
      setDataChatHistory(undefined);
    }
  };

  const handleSearchChat = (data: string): void => {
    setKeyFetch('search');
    setSearchAllChatBot(data);
  };

  const handleShowSummaryChat = (type: keyof GetAllHistoryChatBotResponse) => {
    setShowSummaryChat(true);
    setTypeDawer(type);
    if (dataChatHistory) {
      if (
        responseGetAllHistoryChatBot &&
        responseGetAllHistoryChatBot.items &&
        responseGetAllHistoryChatBot.items.find((data) => data.id === dataChatHistory.id)
        //  &&
        // responseGetAllHistoryChatBot.items.find((data) => data.id === dataChatHistory.id)[type]
      ) {
        const data = responseGetAllHistoryChatBot.items.find((data) => data.id === dataChatHistory.id);
        if (data && data[type]) {
          setValueTyping(data[type] as string);
        } else {
          setValueTyping('');
          if (type === 'summarized') {
            setDataChatHistory({ ...dataChatHistory, summarized: '' });
            dispatch(
              chatWithChatGPTSummary({
                content: translation('inbox_content_payload'),
                checksum: createHash('sha256')
                  .update(`${translation('inbox_content_payload')}${process.env.NEXT_PUBLIC_AGENT_CHAT_KEY}`)
                  .digest('hex'),
                chatId: dataChatHistory.id,
                type: 0,
              }),
            );
          } else if (type === 'ratingContent') {
            setDataChatHistory({ ...dataChatHistory, ratingContent: '' });
            dispatch(
              chatWithChatGPTSummary({
                content: translation('inbox_content_payload_rating'),
                checksum: createHash('sha256')
                  .update(`${translation('inbox_content_payload_rating')}${process.env.NEXT_PUBLIC_AGENT_CHAT_KEY}`)
                  .digest('hex'),
                chatId: dataChatHistory.id,
                type: 1,
              }),
            );
          }
        }
      }
    }
  };

  const handleCloseSummaryChat = () => {
    setShowSummaryChat(false);
    // setValueTyping('');
  };

  const handleScrollBottomBoxChat = (): void => {
    const element = document.getElementById(`scroll-bottom`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollHistoryChat = (e: WheelEvent<HTMLDivElement>): void => {
    const isScrollingUp = e.deltaY < 0;
    const isScrolledToTop = e.currentTarget.scrollTop <= 5;
    const hasMoreConversations =
      Number(responseGetAllConversationsBot?.total ?? 0) > Number(responseGetAllConversationsBot?.items?.length || 0);

    if (isScrollingUp && isScrolledToTop && hasMoreConversations) {
      debounceHistoryChat();
    }
  };

  const handleScrollList = (e: WheelEvent<HTMLDivElement>): void => {
    if (
      e.currentTarget.scrollTop + e.currentTarget.offsetHeight + 5 >= e.currentTarget.scrollHeight &&
      Number(responseGetAllHistoryChatBot?.total ?? 0) > allHistoryChatBot.length
    ) {
      debounceHistoryChatBot();
    }
    setKeyFetch('scroll');
  };

  const debounceHistoryChatBot = useDebounceCallback(() => {
    pageHistoryCurrent.current += 1;
    dispatch(
      getAllHistoryChatBot({
        page: pageHistoryCurrent.current,
        name: searchAllChatBot,
        chatBotId: recorDataChatBot.id,
      }),
    );
  }, 200);

  const debounceHistoryChat = useDebounceCallback(() => {
    pageHistoryChat.current += 1;

    if (dataChatHistory) {
      const dataString = dataChatHistory.id + String(KEY_CAKEAI_CHAT);
      const hash = createHash('sha256').update(dataString).digest('hex');
      dispatch(
        getAllConversationsBot({
          page: pageHistoryChat.current,
          chatId: dataChatHistory.id,
          hash,
          typeApi: TypeApi.GET_MORE,
        }),
      );
    }
  }, 400);

  const handleRefreshText = () => {
    if (dataChatHistory && !loadingSummary) {
      setValueTyping('');
      setDataChatHistory({ ...dataChatHistory, summarized: '' });
    }
  };

  const handleUpdateReply = (checked: boolean) => {
    if (dataChatHistory) {
      setAutoReply(checked);
      dispatch(updateChatItem({ id: dataChatHistory.id, autoReply: checked }));
    }
  };

  const handleUpdateTag = (valueTag: number) => {
    if (dataChatHistory) {
      dispatch(updateChatItem({ id: dataChatHistory.id, tag: valueTag }));
    }
  };

  useEffect((): ReturnType<EffectCallback> => {
    return (): void => {
      dispatch(resetResponseAddNewChatBotItem(undefined));
      dispatch(resetResponseCreateNewChatBot(undefined));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (
      responseGetAllConversationsBot &&
      responseGetAllConversationsBot.items &&
      responseGetAllConversationsBot.items[0] &&
      !responseDetailBot?.autoReply
    ) {
      socketRef.current = io(`${NEXT_PUBLIC_BASE_URL_SOCKET}`);
      const chatId = responseGetAllConversationsBot.items[0].chatId;
      socketRef.current?.on(`message-${chatId}`, (res: any): void => {
        if (res.data.message === '[DONE]') {
          dispatch(
            addMessageConversationsBot({
              deleted: false,
              createdAt: dayjs().format(),
              updatedAt: dayjs().format(),
              title: res.data.user_message,
              type: '',
              id: Math.floor(Math.random() * 100000) + 1,
              role: res.data.role_chat ?? 'user',
              content: res.data.user_message,
              chatId: chatId,
            }),
          );
        }
      });

      return () => {
        socketRef.current?.removeAllListeners(`message-${chatId}`);
        socketRef.current?.disconnect();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseGetAllConversationsBot, responseDetailBot]);

  useEffect(() => {
    if (dataChatHistory) {
      if (dataChatHistory.summarized && dataChatHistory.summarized.trim() !== '') {
        setValueTyping(dataChatHistory.summarized);
      } else {
        socketRef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);

        socketRef.current?.on(`summary-message-${dataChatHistory.id}`, (res: any): void => {
          if (res.data.message !== '[DONE]') {
            setLoadingSummary(true);

            setValueTyping((prev) => prev.concat(res.data.message));
          } else {
            setLoadingSummary(false);
          }
        });
      }
    }

    return () => {
      setValueTyping('');
      socketRef.current?.removeAllListeners(`summary-message-${dataChatHistory?.id}`);
      socketRef.current?.disconnect();
    };
  }, [dataChatHistory]);

  useEffect((): ReturnType<EffectCallback> => {
    if (recorDataChatBot) {
      dispatch(
        getAllHistoryChatBot({
          page: 0,
          name: searchAllChatBot,
          chatBotId: recorDataChatBot.id,
        }),
      );
      setKeyFetch('search');
    } else {
      setDataChatHistory(undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorDataChatBot, searchAllChatBot]);

  useEffect((): ReturnType<EffectCallback> => {
    if (
      responseGetAllHistoryChatBot &&
      responseGetAllHistoryChatBot.items &&
      responseGetAllHistoryChatBot.items.length > 0
    ) {
      if (keyFetch == 'scroll') {
        if (responseGetAllHistoryChatBot.items.length > 0) {
          responseGetAllHistoryChatBot.items.forEach((item) => {
            setAllHistoryChatBot((prevState) => {
              if (!prevState.some((itemState) => itemState.id === item.id)) {
                prevState = [...prevState, item];
              }

              return [...prevState];
            });
          });
        }
      } else if (keyFetch == 'search') {
        setAllHistoryChatBot(responseGetAllHistoryChatBot.items);
      }
      if (responseGetAllHistoryChatBot.items[0]) {
        pageHistoryChat.current = 0;
        setDataChatHistory(responseGetAllHistoryChatBot.items[0]);
        setSelectTag(responseGetAllHistoryChatBot.items[0].tag);
        setAutoReply(responseGetAllHistoryChatBot.items[0].autoReply);
        const dataString = responseGetAllHistoryChatBot.items[0].id + String(KEY_CAKEAI_CHAT);
        const hash = createHash('sha256').update(dataString).digest('hex');

        dispatch(
          getAllConversationsBot({
            page: pageHistoryChat.current,
            chatId: responseGetAllHistoryChatBot.items[0].id,
            hash,
            typeApi: TypeApi.GET_NEW,
          }),
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseGetAllHistoryChatBot]);

  useEffect(() => {
    if (searchAllChatBot) {
      setKeyFetch('search');
      pageHistoryCurrent.current = 0;
    }
  }, [searchAllChatBot]);

  return (
    <div className="h-full relative border-t border-0 border-solid border-[#c4c4c4]">
      {/* <div style={{ height: 'calc(100% - 10px)' }}> */}
      <Row className={styles['chatbot-app']}>
        <Col
          span={screenWidth >= 577 ? 7 : 24}
          className="h-full border-r border-0 border-solid border-gray-400 flex flex-col"
        >
          <div className="flex w-full p-2">
            <div className={`flex-auto items-center ${styles.inputSearch}`}>
              <Input
                placeholder={translation('inbox_list_text_3')}
                suffix={<FontAwesomeIcon icon={faSearch} />}
                onChange={(value) => handleSearchChat(value.target.value)}
              />
            </div>
          </div>

          <div className={`overflow-auto pb-4 ${styles.listChat}`} onWheel={handleScrollList}>
            {allHistoryChatBot ? (
              allHistoryChatBot.map((data) => (
                <div
                  key={data.id}
                  onClick={() => (dataChatHistory?.id !== data.id ? handleClickChat(data) : undefined)}
                >
                  <div
                    className={`${styles.listItemChat} ${
                      dataChatHistory?.id === data.id ? styles.itemSelected : undefined
                    } p-3`}
                  >
                    <div className="font-semibold text-base line-clamp-1">{data.title}</div>
                    <div>Email: {data.emailCustomer}</div>
                    {data.customerId && (
                      <div>
                        {translation('inbox_list_text_identifier')}: {data.customerId}
                      </div>
                    )}
                    {data.phone && (
                      <div>
                        {translation('inbox_list_text_phone')}: {data.phone}
                      </div>
                    )}
                    <div className={`${styles.listItemChatTime} `}>
                      {dayjs(data.createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
                    </div>
                    {dataChatHistory?.id === data.id && (
                      <div className="h-full flex-auto overflow-auto block sm:hidden">
                        {!pendingGetAllConversationsBot ? (
                          responseGetAllConversationsBot &&
                          responseGetAllConversationsBot.items &&
                          responseGetAllConversationsBot.items.length > 0 &&
                          responseGetAllConversationsBot.items.map((data) => (
                            <div className={`flex px-6 py-4 `} key={data.id}>
                              {data.role ===
                              convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_USER) ? (
                                <div className={styles.image_name}>{dataChatHistory?.title.substring(0, 2)}</div>
                              ) : (
                                <div>
                                  <Image
                                    src={
                                      recorDataChatBot &&
                                      recorDataChatBot.note &&
                                      JSON.parse(recorDataChatBot.note).imageBot
                                        ? JSON.parse(recorDataChatBot.note).imageBot
                                        : logoSia
                                    }
                                    className={styles.image_brain}
                                    alt=""
                                    unoptimized={
                                      recorDataChatBot &&
                                      recorDataChatBot.note &&
                                      JSON.parse(recorDataChatBot.note).imageBot
                                        ? true
                                        : false
                                    }
                                    width={23}
                                    height={23}
                                  />
                                </div>
                              )}
                              <div className={styles.content_text}>
                                {data.title && (
                                  <RenderMessageList
                                    content={data.title.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')}
                                    type={Number(data.type)}
                                  />
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="flex justify-center items-center h-full">
                            <Spin />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {dataChatHistory?.id === data.id && (
                    <div className="h-full flex-auto overflow-auto hidden">
                      {!pendingGetAllConversationsBot ? (
                        allHistoryChatBot &&
                        allHistoryChatBot.length > 0 &&
                        responseGetAllConversationsBot &&
                        responseGetAllConversationsBot.items?.map((data) => (
                          <Row className={`flex px-6 py-4 `} key={data.id} align="top">
                            {data.role === 'user' ? (
                              <Col className={styles.image_name}>{dataChatHistory?.title.substring(0, 2)}</Col>
                            ) : (
                              <Col>
                                <Image
                                  src={
                                    recorDataChatBot &&
                                    recorDataChatBot.note &&
                                    JSON.parse(recorDataChatBot.note).imageBot
                                      ? JSON.parse(recorDataChatBot.note).imageBot
                                      : logoSia
                                  }
                                  className={styles.image_brain}
                                  alt=""
                                  width={23}
                                  unoptimized={
                                    recorDataChatBot &&
                                    recorDataChatBot.note &&
                                    JSON.parse(recorDataChatBot.note).imageBot
                                      ? true
                                      : false
                                  }
                                  height={23}
                                />
                              </Col>
                            )}
                            <Col className={styles.content_text}>
                              {data.title && (
                                <RenderMessageList
                                  content={data.title.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')}
                                  type={Number(data.type)}
                                />
                              )}
                            </Col>
                          </Row>
                        ))
                      ) : (
                        <div className="flex justify-center items-center h-full">
                          <Spin />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div>{translation('inbox_list_text_1')}</div>
            )}
          </div>
        </Col>
        <Col span={screenWidth >= 577 ? 17 : 0} className="h-full">
          <div className="h-full relative flex flex-col">
            {allHistoryChatBot && allHistoryChatBot.length > 0 && (
              <div className={`${styles.tittleChat} py-4 pl-4 pr-6`}>
                <div className="flex justify-between items-center">
                  <div>
                    {translation('inbox_list_text_2')} {dataChatHistory?.title}
                  </div>
                  <div className="flex items-center gap-2">
                    <div>
                      <span className="text-sm">Trả lời tự động:</span>{' '}
                      <Switch onChange={handleUpdateReply} checked={autoReply} className="bg-[#dee2e6]" />
                    </div>
                    <Select className="w-[140px]" value={valueSelectTag} onChange={handleUpdateTag}>
                      {Object.values(ChatTag).map(
                        (item) =>
                          typeof item === 'number' && (
                            <Select.Option key={item} value={item}>
                              {convertChatTagFromValueToName(item)}
                            </Select.Option>
                          ),
                      )}
                    </Select>
                    <Image
                      src={inforPreview}
                      alt=""
                      width={32}
                      className="cursor-pointer"
                      onClick={() => handleShowSummaryChat('ratingContent')}
                    />
                    <Image
                      src={inforIcon}
                      alt=""
                      width={20}
                      onClick={() => handleShowSummaryChat('summarized')}
                      className="cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
            <div className="h-full flex-auto overflow-hidden flex flex-col">
              <div className="flex-auto overflow-auto" ref={chatbotAppMessageListRef} onWheel={handleScrollHistoryChat}>
                {!pendingGetAllConversationsBot ? (
                  responseGetAllConversationsBot &&
                  responseGetAllConversationsBot.items &&
                  responseGetAllConversationsBot.items.length > 0 &&
                  responseGetAllConversationsBot.items.map((data) => (
                    <div className={`flex px-6 py-4 items-start`} key={data.id}>
                      {data.role === 'user' ? (
                        <div className={styles.image_name}>{dataChatHistory?.title.substring(0, 2)}</div>
                      ) : (
                        <div className={styles.image_brain}>
                          <Image
                            src={
                              recorDataChatBot && recorDataChatBot.note && JSON.parse(recorDataChatBot.note).imageBot
                                ? JSON.parse(recorDataChatBot.note).imageBot
                                : logoSia
                            }
                            alt=""
                            width={23}
                            height={23}
                          />
                        </div>
                      )}

                      <div className={`${styles.content_text} ${data.role === 'user' ? 'w-fit' : undefined}`}>
                        <div className="w-fit">
                          {data.title && (
                            <RenderMessageList
                              content={data.title.replace(THE_FIRST_MESSAGE_BELONGS_TO_JSON, '')}
                              type={Number(data.type)}
                            />
                          )}
                        </div>

                        {data.mediaUrl && (
                          <div className="w-1/3 mt-2">
                            <ImageAntd src={data.mediaUrl} className="w-full" alt="" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex justify-center items-center h-full">
                    <Spin />
                  </div>
                )}
                <div id="scroll-bottom" />
              </div>
              {(!responseDetailBot?.autoReply || !responseUpdateAutoReply?.autoReply) &&
                responseGetAllConversationsBot &&
                responseGetAllConversationsBot?.items &&
                responseGetAllConversationsBot?.items[0] && (
                  <InputContainer
                    chatBotMessage={responseGetAllConversationsBot.items[0]}
                    handleScrollBottomBoxChat={handleScrollBottomBoxChat}
                  />
                )}
            </div>
          </div>
        </Col>
      </Row>

      <Drawer
        title={typeDawer === KEY_RATING_CONTENT ? translation('inbox_list_text_5') : translation('inbox_list_text_4')}
        placement="right"
        open={showSummaryChat}
        getContainer={false}
        onClose={handleCloseSummaryChat}
      >
        <div className="py-2">
          <div className="text-lg font-medium">
            {translation('inbox_list_text_2')} {dataChatHistory?.title}
          </div>
          <div className="flex justify-between items-center">
            <div className="text-base">Email: {dataChatHistory?.emailCustomer}</div>
            <div onClick={handleRefreshText}>
              <Image src={reloadIcon} alt="" width={15} />
            </div>
          </div>
          <div className="opacity-50 text-end py-1 italic">
            {dayjs(dataChatHistory?.updatedAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
          </div>
          <div>
            <MarkdownMessage
              content={`${
                typeDawer === KEY_RATING_CONTENT ? translation('inbox_list_text_5') : translation('inbox_list_text_4')
              } : ${valueTyping}`}
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
};
export default InboxList;
