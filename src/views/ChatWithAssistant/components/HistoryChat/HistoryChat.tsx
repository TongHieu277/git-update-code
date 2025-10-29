'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { ChatItem } from '@/types/api/chat';
import type { ChangeEvent, FC, UIEvent } from 'react';

import { Form, Input, Popconfirm, Spin } from 'antd';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { authSelector, changeAuthInformation } from '@/api/auth';
import {
  chatSelector,
  deleteChatItem,
  getAllChatItems,
  getAllConversations,
  menuHistoryChat,
  resetAllConversations,
  resetCreateResponseNewChat,
  updateChatItem,
} from '@/api/chat';
import { getMyPackage, paymentSelector } from '@/api/payment';
import { KEY_CAKEAI_CHAT, NEXT_PUBLIC_BASE_API_URL, PAGE_SIZE_TABLE } from '@/config/constants';
import { TypeApi } from '@/config/enum';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { tripleDESDecryptText, tripleDESEncryptText } from '@/utils';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import clsx from 'clsx';
import { createHash } from 'crypto';
import Image from 'next/image';
import { useRouter } from 'nextjs-toploader/app';
import { useDebounceCallback } from 'usehooks-ts';

import checkIcon from '@/assets/icons/check-icon.svg';
import pencilIcon from '@/assets/icons/pencil-icon.svg';
import trashIcon from '@/assets/icons/trash-icon.svg';
import { MessagesSquare } from 'lucide-react';
import { useTranslations } from 'next-intl';

const { CHAT_WITH_ASSISTANT } = PRIVATE_ROUTERS;

const KEY_EDIT = 'KEY_EDIT';
const KEY_DELETE = 'KEY_DELETE';

const HistoryChat: FC = () => {
  const dispatch = useAppDispatch();
  const { authInformation, responseRefreshToken } = useAppSelector(authSelector);
  const { responseBuySuccess } = useAppSelector(paymentSelector);
  const { responseGetAllChatItems, responseUpdateChatItem, pendingGetAllHistory, loadingMore } =
    useAppSelector(chatSelector);

  const [formSearach] = Form.useForm();
  const nextRouter = useRouter();
  const searchParams = useSearchParams();
  const socketRef = useRef<any>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const currentPage = useRef<number>(0);

  const [isEditChatItem, setIsEditChatItem] = useState<number | undefined>();
  const [itemSelected, setItemSelected] = useState<number>();
  const [editValue, setEditValue] = useState<string | undefined>('');
  const [isShowHistoryChat, setIsShowHistoryChat] = useState(false);

  const t = useTranslations('AssistantChat');

  const debounceHistories = useDebounceCallback(() => {
    currentPage.current = 0;
    handleGetListHistoryChat(TypeApi.GET_NEW);
  }, 600);

  const handSrollList = (e: UIEvent<HTMLDivElement>): void => {
    if (
      e.currentTarget.scrollHeight - e.currentTarget.scrollTop <= e.currentTarget.clientHeight + 100 &&
      responseGetAllChatItems &&
      Number(responseGetAllChatItems.total) > PAGE_SIZE_TABLE * (currentPage.current + 1)
    ) {
      debounceHistory();
    }
  };

  const debounceHistory = useDebounceCallback(() => {
    currentPage.current += 1;
    handleGetListHistoryChat(TypeApi.GET_MORE);
  }, 500);

  const handleValuesChange = () => {
    debounceHistories();
  };

  const getValueForm = (typeApi: number) => ({
    page: currentPage.current,
    typeApi,
    source: '0,1,2,6,9',
    q: formSearach.getFieldValue('name')?.trim(),
  });

  const handleGetListHistoryChat = (type: number) => {
    dispatch(getAllChatItems(getValueForm(type)));
  };

  const handleConfirmActionsChatItem = (keyAction: string, item: ChatItem) => {
    if (keyAction === KEY_EDIT) {
      setEditValue(item.title);
      setIsEditChatItem(item.id);
    } else {
      dispatch(deleteChatItem({ id: item.id }));
      const idChat = Number(window.decodeURIComponent(tripleDESDecryptText(searchParams.get('q')!) as string));
      if (item.id === idChat) {
        const url = new URL(window.location.href);
        if (url.searchParams.has('q')) {
          url.searchParams.delete('q');
          window.history.replaceState({}, '', url.toString());
          dispatch(resetAllConversations(undefined));
          dispatch(resetCreateResponseNewChat(undefined));
        }
      }
      setIsEditChatItem(undefined);
    }
  };

  const handleChangeInput = (event: ChangeEvent<HTMLInputElement>) => {
    setEditValue(event.target.value);
  };

  const handleClickHistory = (id: number) => {
    setIsEditChatItem(undefined);
    dispatch(resetAllConversations());
    const hash = createHash('sha256')
      .update(id + KEY_CAKEAI_CHAT)
      .digest('hex');

    dispatch(
      getAllConversations({
        hash,
        page: 0,
        chatId: id,
        typeApi: TypeApi.GET_NEW,
      }),
    );

    const encryptChatId = window.encodeURIComponent(tripleDESEncryptText(id.toString()) as string);
    nextRouter.replace(`${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}?q=${encryptChatId}`);
    setIsShowHistoryChat(false);
  };

  const handleEditTitleChatItem = (title: string, id: number) => {
    if (responseGetAllChatItems && responseGetAllChatItems.items) {
      if (responseGetAllChatItems.items.find((data) => data.id === id)?.title !== title) {
        dispatch(updateChatItem({ title: title, id: id }));
        const dataItem: ChatItem[] = [...responseGetAllChatItems.items];
        const obj = responseGetAllChatItems.items[responseGetAllChatItems.items.findIndex((x) => x.id === id)];
        const objCopy = { ...obj, title: editValue };
        dataItem[responseGetAllChatItems.items.findIndex((x) => x.id === id)] = objCopy;
        dispatch(menuHistoryChat(dataItem));
      }
    }
    setIsEditChatItem(undefined);
    setEditValue('');
  };

  const handleToggleHistoryChat = () => {
    setIsShowHistoryChat(!isShowHistoryChat);
  };

  useEffect(() => {
    if (responseRefreshToken || responseBuySuccess) {
      dispatch(getMyPackage());
      dispatch(changeAuthInformation());
      socketRef.current = io(`${NEXT_PUBLIC_BASE_API_URL}`);
    }
  }, [responseBuySuccess, responseRefreshToken, dispatch]);

  useEffect(() => {
    if (searchParams.has('q') && searchParams.get('q')) {
      setItemSelected(Number(window.decodeURIComponent(tripleDESDecryptText(searchParams.get('q')!) as string)));
    } else {
      setItemSelected(undefined);
    }
  }, [searchParams]);

  useEffect(() => {
    if (responseUpdateChatItem) {
      currentPage.current = 0;
      handleGetListHistoryChat(TypeApi.GET_NEW);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseUpdateChatItem, dispatch]);

  useEffect(() => {
    if (authInformation) {
      handleGetListHistoryChat(TypeApi.GET_NEW);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authInformation, dispatch]);

  return (
    <>
      <div className="md:hidden fixed top-2 right-5 z-50 cursor-pointer" onClick={handleToggleHistoryChat}>
        <MessagesSquare color="white" />
      </div>
      <div
        className={clsx(
          'fixed md:static top-0 left-0 w-64 h-full bg-white md:bg-transparent border-solid border-r border-gray-200/50 md:w-64 md:flex md:flex-col transition-transform duration-300 ease-in-out z-40',
          isShowHistoryChat ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        <div className="flex flex-col h-full p-3">
          <div className="pt-5">
            <Form form={formSearach} autoComplete="off" onValuesChange={handleValuesChange}>
              <Form.Item name="name" className="mb-2.5">
                <Input
                  placeholder={t('text_search_history')}
                  prefix={<FontAwesomeIcon icon={faSearch} />}
                  className="w-full"
                />
              </Form.Item>
            </Form>
          </div>
          <div className="flex-1 overflow-y-auto" onWheel={handSrollList}>
            {pendingGetAllHistory ? (
              <div className="text-center py-4">
                <Spin />
              </div>
            ) : (
              responseGetAllChatItems &&
              responseGetAllChatItems.items &&
              responseGetAllChatItems?.items?.length > 0 &&
              responseGetAllChatItems.items.map((item, index) => (
                <div
                  onClick={() => handleClickHistory(item.id)}
                  key={index}
                  ref={menuRef}
                  className={clsx(
                    'group flex items-center gap-3 rounded-lg py-2 px-2 cursor-pointer hover:bg-gray-100/50 text-sm',
                    item.id === itemSelected || isEditChatItem === item.id ? 'bg-gray-100/50' : '',
                  )}
                >
                  {isEditChatItem === item.id ? (
                    <Input
                      type="text"
                      value={editValue}
                      onClick={(e) => e.stopPropagation()}
                      onChange={handleChangeInput}
                      className="flex-1"
                    />
                  ) : (
                    <div className="flex-1 truncate text-left">
                      <span>{item.title}</span>
                    </div>
                  )}
                  <div className="flex gap-1">
                    {isEditChatItem === item.id ? (
                      <Image
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditTitleChatItem(String(editValue !== '' ? editValue : item.title), item.id);
                        }}
                        src={checkIcon}
                        width={18}
                        height={18}
                        alt="Check"
                        className="hover:opacity-75"
                      />
                    ) : (
                      <Image
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmActionsChatItem(KEY_EDIT, item);
                        }}
                        src={pencilIcon}
                        width={18}
                        height={18}
                        alt="Edit"
                        className="hidden group-hover:block hover:opacity-75"
                      />
                    )}
                    <Popconfirm
                      title={t('title_delete')}
                      onConfirm={() => handleConfirmActionsChatItem(KEY_DELETE, item)}
                      trigger="click"
                      placement="left"
                      okText={t('button_ok')}
                      cancelText={t('button_cancel')}
                    >
                      <Image
                        onClick={(e) => e.stopPropagation()}
                        src={trashIcon}
                        width={18}
                        height={18}
                        alt="Delete"
                        className="hidden group-hover:block hover:opacity-75"
                      />
                    </Popconfirm>
                  </div>
                </div>
              ))
            )}
            {loadingMore && (
              <div className="text-center py-4">
                <Spin />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default HistoryChat;
