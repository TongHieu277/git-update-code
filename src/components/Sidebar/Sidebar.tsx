/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { authSelector, changeAuthInformation, getMyProfile, refreshToken, resetRefreshToken } from '@/api/auth';
import {
  chatSelector,
  resetAllConversations,
  resetCreateResponseNewChat,
  resetResponseAllConservation,
} from '@/api/chat';
import { getWorkspaceMyself, workspaceSelector } from '@/api/work-space';
import { KEY_ID_MESSAGE_SOCKET, KEY_TOGGLE_SIDEBAR, NEXT_PUBLIC_BASE_URL_SOCKET } from '@/config/constants';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useBooleanToggle } from '@/context/BooleanContext';
import { useAppDispatch, useAppSelector, useEffectOnce, useResize } from '@/hooks';
import { Link, usePathname } from '@/i18n/routing';
import type { AppMenuProps } from '@/types/components';
import { formatNumber } from '@/utils';
import { getLogoUrl } from '@/utils/SystemConfig';
import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { useCallback, useEffect, useRef, useState, type FC, type ReactNode } from 'react';
import { io } from 'socket.io-client';
import { useBoolean } from 'usehooks-ts';
import { ModalActiveCode } from './ModalActiveCode';

import { ModalCreateNew } from './ModalCreateNew';
import styles from './Sidebar.module.scss';

import iconCam from '@/assets/icons/cam-recorder.png';
import iconChatAI from '@/assets/icons/chat.png';
import iconDigital from '@/assets/icons/digital-asset.png';
import iconHome from '@/assets/icons/home-05.svg';
import iconBook from '@/assets/icons/icon-book.svg';
import iconMoney from '@/assets/icons/icon-money.svg';
import iconWorkspace from '@/assets/icons/icon-workspace.svg';
import iconImageGallery from '@/assets/icons/image-gallery.png';
import iconVersion from '@/assets/icons/lightning-filled.svg';
import iconMenu from '@/assets/icons/menu.svg';
import iconSupport from '@/assets/icons/support.png';
import iconTag from '@/assets/icons/user-profile-03.svg';
import iconProfileStar from '@/assets/icons/user-profile-star.svg';
import iconWallet from '@/assets/icons/wallert-04.svg';
import { GroupList, SideBarItem } from '@/types/api';
import { GetWorkspaceMyselfRes } from '@/types/api/work-space';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const { BLOG, HOME, WORK_SPACE, AFFILIATE, CREATE_IMAGE, CHAT_WITH_ASSISTANT, LABS } = PRIVATE_ROUTERS;

const CREATE_NEW = 'CREATE_NEW';
const ACTIVE_CODE = 'ACTIVE_CODE';

const ITEM_SIDERBAR_MENU = [
  {
    key: `${HOME.INDEX}`,
    label: 'text_home',
    title: 'text_home',
    icon: iconHome,
  },
  {
    key: `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}`,
    label: 'text_chat_ai',
    title: 'text_chat_ai',
    icon: iconChatAI,
  },
  {
    key: `${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_PERSONAL}`,
    label: 'text_assistant',
    title: 'text_assistant',
    icon: iconTag,
  },
  {
    key: `${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_SETUP}`,
    label: 'text_workspace',
    title: 'text_workspace',
    icon: iconWorkspace,
  },
  {
    key: 'ai-tools',
    label: 'text_ai_tools',
    title: 'text_ai_tools',
    icon: iconDigital,
    hiddenAtSmallScreen: true,
    children: [
      {
        key: LABS.VIDEO_FROM_SCRIPT.INDEX,
        label: 'text_create_video_script',
        title: 'text_create_video_script',
        icon: iconCam,
      },
      {
        key: CREATE_IMAGE.CREATE_IMAGE_NEW,
        label: 'text_create_image',
        title: 'text_create_image',
        icon: iconImageGallery,
      },
    ],
  },
  // {
  //   key: `${PRIVATE_ROUTERS.CHAT_BOT_AI_V2.INDEX}`,
  //   label: 'Chatbot',
  //   title: 'Chatbot',
  //   icon: iconProfileStar,
  // },
  {
    key: `${PRIVATE_ROUTERS.CHAT_BOT_AI_V2.CHAT_BOT}`,
    label: 'text_chatbot',
    title: 'text_chatbot',
    icon: iconProfileStar,
  },
  // {
  //   key: `${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_COMMUNITY}`,
  //   label: 'Khám phá',
  //   title: 'Khám phá',
  //   icon: iconLocation,
  // },
  {
    key: `${BLOG.INDEX}`,
    label: 'text_blog',
    title: 'text_blog',
    icon: iconVersion,
  },

  {
    key: `/support`,
    label: 'text_support',
    title: 'text_support',
    icon: iconSupport,
  },
];

const ITEM_SIDERBAR_CATEGORY = [
  {
    key: ACTIVE_CODE,
    label: 'text_active_code',
    title: 'text_active_code',
    icon: iconBook,
  },
  {
    key: AFFILIATE.INDEX,
    label: 'text_affiliate',
    title: 'text_affiliate',
    icon: iconMoney,
  },
];

const Sidebar: FC<AppMenuProps> = ({ onToggleMenu, isExpanded }) => {
  const dispatch = useAppDispatch();
  const t = useTranslations('AppSiderbar');
  const { booleanValue, setBooleanValue } = useBooleanToggle();
  const isSidebarExpanded = isExpanded || booleanValue;

  const socketRef = useRef<any>(null);
  const { idChatSocket } = useAppSelector(chatSelector);
  const { authInformation } = useAppSelector(authSelector);
  const { responseMyProfile } = useAppSelector(authSelector);
  const { responseGetWorkspaceMyself } = useAppSelector(workspaceSelector);

  const nextRouter = useRouter();
  const searchPathname = usePathname();
  const nextSearchParam = useSearchParams();
  const isShowModalCreate = useBoolean(false);
  const isShowModalActive = useBoolean(false);
  const [hostname, setHostname] = useState<string | undefined>(undefined);
  const [workspace, setWorkspace] = useState<GetWorkspaceMyselfRes | undefined>(undefined);
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});

  const [itemHidden, setItemHidden] = useState<boolean>(false);

  const toggleSubmenu = (key: string) => {
    setOpenSubmenus((prev) => {
      const updated = { ...prev, [key]: !prev[key] };

      return updated;
    });
  };

  const { screenWidth } = useResize();

  const handleChangeTab = useCallback(
    (urlPage: string): void => {
      if (urlPage === CREATE_NEW) {
        isShowModalCreate.setTrue();
      } else if (urlPage === ACTIVE_CODE) {
        isShowModalActive.setTrue();
      } else {
        dispatch(resetResponseAllConservation(undefined));
        dispatch(resetAllConversations(undefined));
        dispatch(resetCreateResponseNewChat(undefined));

        if (onToggleMenu) {
          onToggleMenu();
        }

        if (idChatSocket) {
          window.localStorage.setItem(KEY_ID_MESSAGE_SOCKET, JSON.stringify(idChatSocket));
        }

        nextRouter.push(urlPage);
      }
    },
    [idChatSocket, isShowModalCreate.value, isShowModalActive.value],
  );

  const handleNextPage = () => {
    nextRouter.push('/payment');
  };

  const renderSiderbar = useCallback(
    (itemSiderbar: SideBarItem[], groupList?: GroupList[], title?: string): ReactNode => {
      return (
        <div className={clsx('w-full flex flex-col gap-4', styles['item-sidebar'])}>
          {isSidebarExpanded && title && <div className="font-medium text-[#8B93A1] text-sm">{t(title)}</div>}
          <div className={clsx('flex flex-col gap-y-4', styles['nav-link__wrap'])}>
            {itemSiderbar.map((item, index) => {
              if (item.children?.length) {
                return (
                  <div
                    key={index}
                    className={clsx(
                      'flex flex-col gap-y-2',
                      itemHidden === true && item?.hiddenAtSmallScreen ? 'hidden' : '',
                    )}
                  >
                    <div
                      className={clsx('overflow-hidden cursor-pointer', styles['item__nav-link'])}
                      onClick={() => toggleSubmenu(item.key)}
                    >
                      <div className="flex items-center gap-3 relative pl-3">
                        <Image src={item.icon} alt="" width={22} height={22} />
                        {isSidebarExpanded && <span className="text-sm font-medium">{t(item.title)}</span>}
                        {isSidebarExpanded && (
                          <>
                            {openSubmenus[item.key] ? (
                              <FontAwesomeIcon icon={faChevronUp} className="text-xs text-gray-400" />
                            ) : (
                              <FontAwesomeIcon icon={faChevronDown} className="text-xs text-gray-400" />
                            )}
                          </>
                        )}
                      </div>
                    </div>
                    {openSubmenus[item.key] && (
                      <div className="flex flex-col gap-y-2 mt-2 pl-[34px]">
                        {item.children.map((child, childIndex) => (
                          <div
                            key={childIndex}
                            className={clsx(
                              'overflow-hidden cursor-pointer',
                              styles['item__nav-link'],
                              searchPathname === child.key ? styles['item__nav-link--selected'] : undefined,
                            )}
                            onClick={() => {
                              handleChangeTab(child.key);
                            }}
                          >
                            <div className="flex items-center gap-3 relative pl-3">
                              <Image src={child.icon} alt="" width={22} height={22} />
                              {isSidebarExpanded && <span className="text-sm font-medium">{t(child.title)}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              if (item.key === `${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_SETUP}`) {
                return (
                  <div key={index} className="flex flex-col gap-y-2">
                    <div
                      className={clsx(
                        'overflow-hidden cursor-pointer',
                        styles['item__nav-link'],
                        searchPathname === `${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_DASHBOARD}`
                          ? styles['item__nav-link--selected']
                          : undefined,
                      )}
                      onClick={() => {
                        if (workspace?.creatorId && responseMyProfile?.id !== workspace.creatorId) {
                          return;
                        }
                        if (workspace) {
                          handleChangeTab(`${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_DASHBOARD}`);
                        } else {
                          handleChangeTab(`${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_SETUP}`);
                        }
                      }}
                    >
                      <div className="flex items-center gap-3 relative pl-3">
                        <div className="hidden"></div>
                        <Image src={item.icon} alt="" width={22} height={22} />
                        {isSidebarExpanded && (
                          <span className="text-sm font-medium">{workspace?.name || t('text_workspace')}</span>
                        )}
                      </div>
                    </div>
                    {Array.isArray(groupList) && groupList.length > 0 && isSidebarExpanded && (
                      <div className="flex flex-col gap-y-2 mt-2 pl-[34px]">
                        {groupList.map((group) => (
                          <div
                            key={group.id}
                            className={clsx(
                              'overflow-hidden cursor-pointer',
                              styles['item__nav-link'],
                              searchPathname === `${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_DEPARTMENT}` &&
                                nextSearchParam.has('workspaceGroupId') &&
                                nextSearchParam.get('workspaceGroupId') == `${group.id}`
                                ? styles['item__nav-link--selected']
                                : undefined,
                            )}
                            onClick={() =>
                              handleChangeTab(
                                `${WORK_SPACE.INDEX}${WORK_SPACE.WORK_SPACE_DEPARTMENT}?workspaceGroupId=${group.id}`,
                              )
                            }
                          >
                            <div className="flex items-center gap-3 relative pl-3">
                              <span className="text-sm font-medium">{group.name}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <div
                  key={index}
                  className={clsx(
                    'overflow-hidden cursor-pointer',
                    styles['item__nav-link'],
                    searchPathname === item.key ? styles['item__nav-link--selected'] : undefined,
                  )}
                  onClick={() => {
                    handleChangeTab(item.key);
                  }}
                >
                  <div className="flex UVAitems-center gap-3 relative pl-3">
                    <div className="hidden"></div>
                    <Image src={item.icon} alt="" width={22} height={22} />
                    {isSidebarExpanded && <span className="text-sm font-medium">{t(item.title)}</span>}
                    {item.key === PRIVATE_ROUTERS.CHAT_BOT_AI_V2.CHAT_BOT && isSidebarExpanded && (
                      <p className={styles['btn-title-new']}>new</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    },
    [isSidebarExpanded, t, searchPathname, workspace, handleChangeTab, nextSearchParam, openSubmenus],
  );

  const handleCreateNewchat = () => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('q')) {
      url.searchParams.delete('q');
      window.history.replaceState({}, '', url.toString());
      dispatch(resetAllConversations(undefined));
      dispatch(resetCreateResponseNewChat(undefined));
    }
  };

  const handleToggleSidebar = () => {
    setBooleanValue(!booleanValue);
    document.cookie = `${KEY_TOGGLE_SIDEBAR}=${!booleanValue}; path=/; max-age=604800`; // Lưu 7 ngày
  };

  useEffectOnce((): void => {
    dispatch(getMyProfile());
    dispatch(changeAuthInformation());
    setHostname(window.location.origin);
  });

  useEffect(() => {
    if (responseMyProfile) {
      dispatch(getWorkspaceMyself());
    }
  }, [dispatch, responseMyProfile]);

  useEffect(() => {
    const data = responseGetWorkspaceMyself?.data;
    if (data) {
      setWorkspace(data);
    }
  }, [responseGetWorkspaceMyself]);

  useEffect(() => {
    socketRef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);
    socketRef.current?.on(`active-account-${authInformation?.id}`, (res: any): void => {
      if (res.data) {
        dispatch(refreshToken());
      }
    });
    return () => {
      dispatch(resetRefreshToken(undefined));
      socketRef.current?.disconnect();
    };
  }, [authInformation?.id, dispatch]);

  useEffect(() => {
    if (screenWidth < 768) {
      setItemHidden(true);
    } else {
      setItemHidden(false);
    }
  }, [screenWidth]);

  return (
    <div className="lg:flex-1 w-full h-full flex flex-col justify-between gap-y-2">
      <div className="flex-1 flex flex-col overflow-hidden p-4 gap-6">
        <div className="flex flex-col gap-8">
          <div className={clsx('', isSidebarExpanded ? 'flex items-center justify-between' : 'pl-3')}>
            {isSidebarExpanded && (
              <Link href="/">
                {hostname ? <Image src={getLogoUrl(hostname)} width={88.16} height={20} priority alt="" /> : ''}
              </Link>
            )}
            {(isSidebarExpanded || searchPathname === '/' || searchPathname !== '/') && (
              <Image src={iconMenu} alt="" onClick={handleToggleSidebar} className="cursor-pointer hidden lg:block" />
            )}
          </div>
          {isSidebarExpanded &&
            (searchPathname.includes(CHAT_WITH_ASSISTANT.INDEX) ||
            (nextSearchParam.has('q') && nextSearchParam.get('q')) ? (
              <div className={styles['btn-create_new']} onClick={handleCreateNewchat}>
                <span>Tạo chat mới</span>
              </div>
            ) : searchPathname.includes(WORK_SPACE.WORK_SPACE_PERSONAL) ? (
              <Link href="/create-assistant-by-ai" className={styles['btn-create_new']}>
                <span>Tạo trợ lý</span>
              </Link>
            ) : searchPathname.includes(CREATE_IMAGE.CREATE_IMAGE_NEW) ? (
              <Link href={CREATE_IMAGE.CREATE_IMAGE_WITH_LEONARDO.INDEX} className={styles['btn-create_new']}>
                <span>Tạo ảnh mới</span>
              </Link>
            ) : (
              <></>
            ))}
        </div>
        <div
          className={clsx(
            'flex-1 flex justify-between flex-col gap-y-2 overflow-x-hidden overflow-y-auto',
            styles['nav__wrap'],
          )}
        >
          <div className="flex flex-col gap-5 justify-between h-full">
            {renderSiderbar(
              workspace?.workspaceGroups &&
                workspace.workspaceGroups.length > 0 &&
                responseGetWorkspaceMyself?.data?.creatorId !== responseMyProfile?.id
                ? ITEM_SIDERBAR_MENU.filter(
                    (item) => item.key !== `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}`,
                  )
                : ITEM_SIDERBAR_MENU,
              workspace?.workspaceGroups || [],
              'text_menu',
            )}
            <div className="flex flex-col gap-4">
              {isSidebarExpanded && (
                <>
                  <div className="text-white gap-2 flex flex-col items-center border border-solid border-[#374151] rounded-[10px] p-5">
                    <div className="bg-[#324155] rounded-md w-full flex items-center justify-center gap-5 py-4">
                      <Image src={iconWallet} alt="" />
                      <div className="text-sm font-medium">
                        {formatNumber(responseMyProfile?.credit || 0)} {t('text_credit')}
                      </div>
                    </div>
                  </div>
                  <div className={styles['btn-create_new']} onClick={handleNextPage}>
                    <span>{t('text_upgrade')}</span>
                  </div>
                </>
              )}
              {renderSiderbar(ITEM_SIDERBAR_CATEGORY)}
            </div>
          </div>
        </div>
      </div>

      <ModalCreateNew open={isShowModalCreate.value} onCancel={isShowModalCreate.setFalse} />
      <ModalActiveCode open={isShowModalActive.value} onCancel={isShowModalActive.setFalse} />
    </div>
  );
};

export default Sidebar;
