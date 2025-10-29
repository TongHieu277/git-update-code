'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { ChatItem } from '@/types/api/chat';
import type { ChangeEvent, FC, UIEvent } from 'react';

import { Form, Input, Popconfirm, Spin } from 'antd';

import { useParams, useSearchParams } from 'next/navigation';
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

import { ChatSource, TypeApi } from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { tripleDESDecryptText, tripleDESEncryptText } from '@/utils';

import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import clsx from 'clsx';
import { createHash } from 'crypto';
import Image from 'next/image';
import { useRouter } from 'nextjs-toploader/app';
import { useDebounceCallback } from 'usehooks-ts';
import styles from './HistoryChat.module.scss';

import checkIcon from '@/assets/icons/check-icon.svg';
import pencilIcon from '@/assets/icons/pencil-icon.svg';
import trashIcon from '@/assets/icons/trash-icon.svg';
import { usePathname } from '@/i18n/routing';

const KEY_EDIT = 'KEY_EDIT';
const KEY_DELETE = 'KEY_DELETE';

const HistoryChat: FC = () => {
  const dispatch = useAppDispatch();
  const { responseRefreshToken } = useAppSelector(authSelector);
  const { responseBuySuccess } = useAppSelector(paymentSelector);
  const { responseGetAllChatItems, responseUpdateChatItem, pendingGetAllHistory, loadingMore } =
    useAppSelector(chatSelector);

  const [formSearach] = Form.useForm();
  const nextRouter = useRouter();
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const nextParams = useParams();
  const socketRef = useRef<any>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const currentPage = useRef<number>(0);

  const [isEditChatItem, setIsEditChatItem] = useState<number | undefined>();
  const [itemSelected, setItemSelected] = useState<number>();
  const [editValue, setEditValue] = useState<string | undefined>('');
  // const [openItemId, setOpenItemId] = useState<number | null>(null);

  const debounceHistories = useDebounceCallback(() => {
    currentPage.current = 0;
    handleGetListHistoryChat(TypeApi.GET_NEW);
  }, 600);

  const handSrollList = (e: UIEvent<HTMLDivElement>): void => {
    if (
      e.currentTarget.scrollHeight - e.currentTarget.scrollTop === e.currentTarget.clientHeight - 100 ||
      e.currentTarget.scrollTop + e.currentTarget.clientHeight >= e.currentTarget.scrollHeight - 100
    ) {
      if (
        responseGetAllChatItems &&
        Number(responseGetAllChatItems.total) > PAGE_SIZE_TABLE * (currentPage.current + 1)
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
      page: currentPage.current,
      typeApi,
      source: ChatSource.PROMPT_WORKFLOW,
      q: formSearach.getFieldValue('name')?.trim(),
      promptId: Number(tripleDESDecryptText(window.decodeURIComponent(nextParams['prompt-id'] as string))),
    };
  };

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

    nextRouter.replace(`${pathName}?q=${encryptChatId}`);
    // nextRouter.push(`${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.SMART_ASSISTANT_BY_AI}?q=${encryptChatId}`);
  };

  const handleEditTitleChatItem = (title: string, id: number) => {
    if (responseGetAllChatItems && responseGetAllChatItems.items) {
      if (responseGetAllChatItems.items.find((data) => data.id === id)?.title !== title) {
        dispatch(updateChatItem({ title: title, id: id }));
        Object.freeze(responseGetAllChatItems.items);
        const dataItem: ChatItem[] = [...responseGetAllChatItems.items];
        const obj = responseGetAllChatItems.items[responseGetAllChatItems.items.findIndex((x) => x.id === id)];
        Object.freeze(obj);
        const objCopy = { ...obj };
        objCopy.title = editValue;
        dataItem[responseGetAllChatItems.items.findIndex((x) => x.id === id)] = objCopy;
        dispatch(menuHistoryChat(dataItem));
      }
    }
    setIsEditChatItem(undefined);
    setEditValue('');
  };

  // useEffect(() => {
  //   function handleClickOutside(event: any) {
  //     if (menuRef.current && !menuRef.current.contains(event.target)) {
  //       setOpenItemId(null);
  //     }
  //   }

  //   document.addEventListener('mousedown', handleClickOutside);
  //   return () => {
  //     document.removeEventListener('mousedown', handleClickOutside);
  //   };
  // }, []);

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

  useEffectOnce(() => {
    handleGetListHistoryChat(TypeApi.GET_NEW);
  });

  return (
    <div className={styles.sidebar}>
      <div className={styles.sidebar_box}>
        <div className={styles['header-sidebar']}>
          <Form form={formSearach} autoComplete="off" onValuesChange={handleValuesChange}>
            <Form.Item style={{ marginBottom: 10 }} name="name">
              <Input placeholder="Tìm kiếm lịch sử" prefix={<FontAwesomeIcon icon={faSearch} />} />
            </Form.Item>
          </Form>
        </div>
        <div className={styles.sidebar__middle_list} onWheel={handSrollList}>
          {pendingGetAllHistory ? (
            <div className="text-center">
              <Spin />
            </div>
          ) : (
            responseGetAllChatItems &&
            responseGetAllChatItems.items &&
            responseGetAllChatItems.items.length > 0 &&
            responseGetAllChatItems.items.map((item, index) => (
              <div
                onClick={() => handleClickHistory(item.id)}
                key={index}
                ref={menuRef}
                className={clsx(
                  'group flex w-full items-center gap-3 rounded-xl justify-start hover:bg-[#4f596614] py-2 cursor-pointer',
                  item.id === itemSelected || isEditChatItem === item.id ? 'bg-[#4f596614]' : '',
                  styles['hover__item'],
                )}
              >
                {/* <div className="overflow-hidden whitespace-nowrap overflow-ellipsis pr-1 flex-1 text-left">
                  <span className="text-sm">{item.title}</span>
                </div>
                <FontAwesomeIcon
                  icon={faEllipsis}
                  className={clsx(
                    'transition-opacity',
                    openItemId === item.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenItemId(openItemId === item.id ? null : item.id);
                  }}
                />

                {openItemId === item.id && (
                  <div
                    className="absolute -right-10 p-2 bg-white border rounded-2xl shadow"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="py-2 px-3 cursor-pointer hover:bg-gray-100 rounded-xl">
                      <FontAwesomeIcon icon={faPencil} className="mr-2" /> Đổi tên
                    </div>
                    <div className="py-2 px-3  cursor-pointer hover:bg-gray-100 rounded-xl">
                      <FontAwesomeIcon icon={faTrashAlt} className="text-red-600 mr-2" />
                      <span className="text-red-600">Xoá</span>
                    </div>
                  </div>
                )} */}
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
                      className={styles['item_trash']}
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
                        className={styles['item_trash']}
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
  );
};

export default HistoryChat;
