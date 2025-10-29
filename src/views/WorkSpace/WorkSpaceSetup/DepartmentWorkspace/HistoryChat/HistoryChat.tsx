'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { ChatItem, GetGroupConversationListRes } from '@/types/api/chat';
import type { ChangeEvent, FC, UIEvent } from 'react';

import { Form, Input, Popconfirm, Spin } from 'antd';

import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

import { authSelector, changeAuthInformation } from '@/api/auth';
import {
  chatSelector,
  deleteChatItem,
  getAllConversations,
  getGroupConversationList,
  menuHistoryChat,
  resetAllConversations,
  resetCreateResponseNewChat,
  updateChatItem,
} from '@/api/chat';
import { getMyPackage, paymentSelector } from '@/api/payment';

import { KEY_CAKEAI_CHAT, NEXT_PUBLIC_BASE_API_URL, PAGE_SIZE_TABLE } from '@/config/constants';

import { ChatAIType, TypeApi } from '@/config/enum';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { tripleDESDecryptText, tripleDESEncryptText } from '@/utils';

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
import { usePathname } from '@/i18n/routing';
import { MessagesSquare } from 'lucide-react';

const KEY_EDIT = 'KEY_EDIT';
const KEY_DELETE = 'KEY_DELETE';

const HistoryChat: FC = () => {
  const dispatch = useAppDispatch();
  const { responseRefreshToken } = useAppSelector(authSelector);
  const { responseBuySuccess } = useAppSelector(paymentSelector);
  const { responseUpdateChatItem, loadingMore, responseGetGroupConversationList, pendingGetGroupConversationList } =
    useAppSelector(chatSelector);
  const pathName = usePathname();

  const [formSearach] = Form.useForm();
  const nextRouter = useRouter();
  const searchParams = useSearchParams();
  const socketRef = useRef<any>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const currentPage = useRef<number>(0);

  const [isEditChatItem, setIsEditChatItem] = useState<number | undefined>();
  const [itemSelected, setItemSelected] = useState<number>();
  const [editValue, setEditValue] = useState<string | undefined>('');
  const workspaceGroupId = searchParams.get('workspaceGroupId');

  const [isShowHistoryChat, setIsShowHistoryChat] = useState<boolean>(false);

  const debounceHistories = useDebounceCallback(() => {
    currentPage.current = 0;
    handleGetListHistoryChat(TypeApi.GET_NEW);
  }, 600);

  const handleToggleHistoryChat = () => {
    setIsShowHistoryChat(!isShowHistoryChat);
  };

  const handSrollList = (e: UIEvent<HTMLDivElement>): void => {
    if (
      e.currentTarget.scrollHeight - e.currentTarget.scrollTop === e.currentTarget.clientHeight - 100 ||
      e.currentTarget.scrollTop + e.currentTarget.clientHeight >= e.currentTarget.scrollHeight - 100
    ) {
      if (
        responseGetGroupConversationList &&
        Number(responseGetGroupConversationList.total) > PAGE_SIZE_TABLE * (currentPage.current + 1)
      ) {
        debounceHistory();
      }
    }
  };

  const debounceHistory = useDebounceCallback(() => {
    currentPage.current += 1;
    handleGetListHistoryChat(TypeApi.GET_MORE);
  }, 500);

  const handleValuesChange = () => {
    debounceHistories();
  };

  const getValueForm = (typeApi: number) => {
    return {
      id: Number(workspaceGroupId),
      page: currentPage.current,
      typeApi,
      keyword: formSearach.getFieldValue('name')?.trim(),
    };
  };

  const handleGetListHistoryChat = (type: number) => {
    dispatch(getGroupConversationList(getValueForm(type)));
  };

  const handleConfirmActionsChatItem = (keyAction: string, item: ChatItem) => {
    if (keyAction === KEY_EDIT) {
      setEditValue(item.title);
      setIsEditChatItem(item.id);
    } else {
      dispatch(deleteChatItem({ id: item.id, chatAIType: ChatAIType.WORK_SPACE }));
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
    const newSearchParams = new URLSearchParams(searchParams.toString());
    newSearchParams.delete('q');

    const queryString = newSearchParams.toString();

    const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;

    nextRouter.push(`${fullPath}${queryString ? '&' : '?'}q=${encryptChatId}`);
    setIsShowHistoryChat(false);
  };

  const handleEditTitleChatItem = (title: string, id: number) => {
    if (responseGetGroupConversationList && responseGetGroupConversationList.data) {
      if (responseGetGroupConversationList.data.find((data) => data.id === id)?.title !== title) {
        dispatch(updateChatItem({ title: title, id: id }));
        Object.freeze(responseGetGroupConversationList.data);
        const dataItem: GetGroupConversationListRes[] = [...responseGetGroupConversationList.data];
        const obj =
          responseGetGroupConversationList.data[responseGetGroupConversationList.data.findIndex((x) => x.id === id)];
        Object.freeze(obj);
        const objCopy = { ...obj };
        objCopy.title = editValue ?? '';
        dataItem[responseGetGroupConversationList.data.findIndex((x) => x.id === id)] = objCopy;
        dispatch(menuHistoryChat(dataItem));
      }
    }
    setIsEditChatItem(undefined);
    setEditValue('');
  };

  useEffect(() => {
    if (responseRefreshToken || responseBuySuccess) {
      dispatch(getMyPackage());
      dispatch(changeAuthInformation());
      socketRef.current = io(`${NEXT_PUBLIC_BASE_API_URL}`);
    }
  }, [responseBuySuccess, responseRefreshToken]);

  useEffect(() => {
    if (searchParams.has('q') && searchParams.get('q')) {
      setItemSelected(Number(window.decodeURIComponent(tripleDESDecryptText(searchParams.get('q')!) as string)));
    } else {
      setItemSelected(undefined);
    }
  }, [searchParams.get('q')]);

  useEffect(() => {
    if (responseUpdateChatItem) {
      currentPage.current = 0;
      handleGetListHistoryChat(TypeApi.GET_NEW);
    }
  }, [responseUpdateChatItem]);

  useEffect(() => {
    if (workspaceGroupId) {
      handleGetListHistoryChat(TypeApi.GET_NEW);
    }
  }, [workspaceGroupId]);

  // useEffect(() => {
  //   if (authInformation) {
  //     handleGetListHistoryChat(TypeApi.GET_NEW);
  //   }
  // }, [authInformation]);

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
              <Form.Item style={{ marginBottom: 10 }} name="name">
                <Input placeholder="Tìm kiếm lịch sử" prefix={<FontAwesomeIcon icon={faSearch} />} />
              </Form.Item>
            </Form>
          </div>
          <div className="flex-1 overflow-y-auto" onWheel={handSrollList}>
            {pendingGetGroupConversationList ? (
              <div className="text-center">
                <Spin />
              </div>
            ) : (
              responseGetGroupConversationList &&
              responseGetGroupConversationList.data &&
              responseGetGroupConversationList.data.length > 0 &&
              responseGetGroupConversationList.data.map((item, index) => (
                <div
                  onClick={() => handleClickHistory(item.id)}
                  key={index}
                  ref={menuRef}
                  className={clsx(
                    'group flex w-full items-center gap-3 rounded-xl justify-start hover:bg-[#4f596614] py-2 cursor-pointer',
                    item.id === itemSelected || isEditChatItem === item.id ? 'bg-[#4f596614]' : '',
                    'hover__item',
                  )}
                >
                  {isEditChatItem === item.id ? (
                    <Input
                      type="text"
                      value={editValue}
                      onClick={(e) => e.stopPropagation()}
                      onChange={handleChangeInput}
                    />
                  ) : (
                    <div className="overflow-hidden whitespace-nowrap overflow-ellipsis pr-1 flex-1 text-left">
                      <span className="text-sm">{item.title}</span>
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
                        width="18"
                        height="18"
                        alt=""
                      />
                    ) : (
                      <Image
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConfirmActionsChatItem(KEY_EDIT, item);
                        }}
                        src={pencilIcon}
                        width="18"
                        height="18"
                        alt=""
                        className="hidden group-hover:block"
                      />
                    )}
                    <div onClick={(e) => e.stopPropagation()}>
                      <Popconfirm
                        title="Bạn có muốn xoá đoạn hội thoại này không?"
                        onConfirm={() => {
                          handleConfirmActionsChatItem(KEY_DELETE, item);
                        }}
                        trigger="click"
                        placement="left"
                      >
                        <Image
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          src={trashIcon}
                          width="18"
                          height="18"
                          alt="trashIcon"
                          className="hidden group-hover:block"
                        />
                      </Popconfirm>
                    </div>
                  </div>
                </div>
              ))
            )}
            {loadingMore && (
              <div className="text-center">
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
