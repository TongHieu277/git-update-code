/* eslint-disable @typescript-eslint/no-explicit-any */

import { FC, useRef, useState } from 'react';

import cssModuleClasses from './ListPromptCommunity.module.scss';

import { categoryPromptSelector } from '@/api/category-prompt';
import {
  getPromptCommunityWorkspace,
  getPromptSearchDiscover,
  promptDeleteSave,
  promptSelector,
  promptUserSave,
  resetResGetPromptDiscover,
} from '@/api/prompt';
import { PromptWordSpaceType, PromptWorkflowType, TypeApi } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { usePathname } from '@/i18n/routing';
import { GetPromptAssistantRes, IToolHelpfulItem } from '@/types/api/prompt';
import { tripleDESEncryptText } from '@/utils';
import { saveLocalHistoryPage } from '@/utils/saveLocalHistoryPage';
import { faClose, faEllipsis, faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input, Popover, Spin } from 'antd';
import clsx from 'clsx';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Image from 'next/image';
import { useRouter } from 'nextjs-toploader/app';
import { useBoolean, useDebounceCallback } from 'usehooks-ts';

import iconHearted from '@/assets/icons/hearted.svg';
import iconHeart from '@/assets/icons/icon-heart.svg';
import iconDefault from '@/assets/images/ic_img_avatar.svg';
import { PromptAssistantItem } from '@/components/PromptAssistantItem';
import { useTranslations } from 'next-intl';

const { INDEX, SMART_ASSISTANT, SMART_ASSISTANT_IMAGE, SMART_ASSISTANT_BY_AI } = PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT;

dayjs.extend(relativeTime);

const ListPromptCommunity: FC = () => {
  const dispatch = useAppDispatch();
  const {
    resGetPromptCommunities,
    pendingGetPromptCommunities,
    resGetPromptDiscover,
    loadingMore,
    pendingGetPromptDiscover,
  } = useAppSelector(promptSelector);
  const { resListCategoryPrompt } = useAppSelector(categoryPromptSelector);

  const [formSearch] = Form.useForm();
  const pathName = usePathname();
  const nextRouter = useRouter();

  const currentPage = useRef<number>(0);
  const [itemSelect, setItemSelect] = useState<number | undefined>();
  const isHasSearched = useBoolean(false);
  const debounceSearch = useDebounceCallback(() => {
    currentPage.current = 0;
    handleGetPromptsDiscover();
  }, 500);

  const t = useTranslations('WorkSpace');

  const getParamValue = (categoryId?: number, typeApi?: number) => {
    return {
      page: currentPage.current,
      categoryId,
      keyword: formSearch.getFieldValue('name')?.trim(),
      typeApi,
    };
  };

  const handleGetPromptsDiscover = (categoryId?: number, typeApi?: number) => {
    if (categoryId || formSearch.getFieldValue('name')) {
      isHasSearched.setTrue();
      dispatch(getPromptSearchDiscover(getParamValue(categoryId, typeApi ? TypeApi.GET_MORE : TypeApi.GET_NEW)));
    } else {
      isHasSearched.setFalse();
      dispatch(resetResGetPromptDiscover(undefined));
    }
  };

  const handleValuesChange = () => {
    debounceSearch();
  };

  const handleSelect = (id: number) => {
    if (itemSelect === id) {
      setItemSelect(undefined);
      handleGetPromptsDiscover(undefined);
    } else {
      setItemSelect(id);
      handleGetPromptsDiscover(id);
    }
  };

  const handleLoadMore = () => {
    currentPage.current += 1;
    handleGetPromptsDiscover(itemSelect, TypeApi.GET_MORE);
  };

  const handleNextPrompt = (item: IToolHelpfulItem) => {
    const encryptPromptId = window.encodeURIComponent(tripleDESEncryptText(item.id.toString())!);
    saveLocalHistoryPage(pathName);

    if (item.type === PromptWorkflowType.GPT) {
      nextRouter.push(`${INDEX}${SMART_ASSISTANT_BY_AI}/${encryptPromptId}`);
    } else if (item.type === PromptWorkflowType.PROMPT_WORKFLOW || item.type === PromptWorkflowType.VIDEO) {
      nextRouter.push(`${INDEX}${SMART_ASSISTANT}/${encryptPromptId}`);
    } else if (item.type === PromptWorkflowType.IMAGE) {
      nextRouter.push(`${INDEX}${SMART_ASSISTANT_IMAGE}/${encryptPromptId}`);
    }
  };

  const formatTimeAgo = (dateString: string): string => {
    const now = dayjs();
    const targetDate = dayjs(dateString);

    const diffYears = now.diff(targetDate, 'year');
    const diffMonths = now.diff(targetDate, 'month');
    const diffDays = now.diff(targetDate, 'day');
    const diffHours = now.diff(targetDate, 'hour');
    const diffMinutes = now.diff(targetDate, 'minute');

    if (diffYears >= 1) {
      return `${diffYears} year${diffYears > 1 ? 's' : ''} ago`;
    } else if (diffMonths >= 1) {
      return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
    } else if (diffDays >= 1) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours >= 1) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    }
  };

  const handleSetHeart = (e: any, item: GetPromptAssistantRes, typeWordSpace?: number) => {
    e.stopPropagation();

    if (!item.saved) {
      dispatch(promptUserSave({ promptId: item.id, typeWordSpace }));
    } else {
      dispatch(promptDeleteSave({ promptId: item.id, typeWordSpace }));
    }
  };

  const renderItem = (data: GetPromptAssistantRes[], title: string) => {
    return (
      <div className={cssModuleClasses['card-item__prompt']}>
        <div className="mb-5">
          <span className="text-[#1A1A1A] text-sm md:text-base lg:text-lg font-bold">{title}</span>
        </div>

        {data.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.map((item, index) => (
              <PromptAssistantItem
                key={index}
                type={PromptWordSpaceType.PROMPT_NORMAL}
                item={item}
                handleSeeDetail={() => {}}
                handleSetHeart={handleSetHeart}
              />
            ))}
          </div>
        ) : (
          <div className="text-center font-medium text-lg">{t('no_data')}</div>
        )}
      </div>
    );
  };

  useEffectOnce(() => {
    dispatch(getPromptCommunityWorkspace({}));

    return () => {
      dispatch(resetResGetPromptDiscover(undefined));
    };
  });

  return (
    <>
      {/* <div className="block lg:hidden absolute z-40 w-full h-10 bg-[#029697]"></div> */}

      <div className={clsx(cssModuleClasses['section-prompt-community'], 'px-4 lg:px-0')}>
        <div className={clsx(cssModuleClasses['section-search'], 'w-[100%] lg:w-[80%] pt-12')}>
          <div className="text-lg md:text-xl lg:text-2xl text-center font-bold">
            {t('text_title_1')}
            <br />
            {t('text_title_2')}
          </div>

          <div className={clsx('mt-0 md:mt-5', cssModuleClasses['section-search__form'])}>
            <Form form={formSearch} onValuesChange={handleValuesChange} autoComplete="off">
              <Form.Item name="name">
                <Input
                  placeholder={t('placeholder_search')}
                  prefix={<FontAwesomeIcon icon={faSearch} className="text-[#838383]" />}
                />
              </Form.Item>
            </Form>

            <div className="flex items-center gap-2.5 pt-2.5 flex-wrap">
              {resListCategoryPrompt &&
                resListCategoryPrompt.items &&
                resListCategoryPrompt.items.length > 0 &&
                resListCategoryPrompt.items.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => handleSelect(item.id)}
                    className={clsx(
                      item.id === itemSelect ? cssModuleClasses['item-selected'] : cssModuleClasses['item-hover'],
                      'h-9 flex justify-center items-center rounded-full px-2.5 cursor-pointer text-sm md:text-base',
                    )}
                  >
                    {item.titleVi}

                    {item.id === itemSelect && <FontAwesomeIcon icon={faClose} className="text-base" />}
                  </div>
                ))}
            </div>
          </div>
        </div>

        {pendingGetPromptDiscover ? (
          <div className="py-[50px] text-center">
            <Spin />
          </div>
        ) : (
          isHasSearched.value && (
            <div className={clsx(cssModuleClasses['prompt-results'], 'mt-5')}>
              <div className="text-lg md:text-xl lg:text-2xl font-bold">
                {t('text_result')} ({resGetPromptDiscover?.total_record ?? 0})
              </div>

              {resGetPromptDiscover && resGetPromptDiscover.data && resGetPromptDiscover.data.length > 0 ? (
                <div>
                  {resGetPromptDiscover.data.map((item, index) => (
                    <div
                      onClick={() => handleNextPrompt(item)}
                      key={index}
                      className="cursor-pointer flex w-full flex-col gap-2 text-left py-4 border-b border-0 border-solid border-[#e5e7eb]"
                    >
                      <div className="flex gap-3 items-center justify-between">
                        <h3 className="text-sm lg:text-base">{item.titleVi}</h3>

                        <Popover
                          overlayClassName="popover-action"
                          content={
                            <div
                              className="flex gap-2 items-center hover:bg-gray-100 px-2 py-0.5 rounded cursor-pointer"
                              onClick={(e) => handleSetHeart(e, item, PromptWordSpaceType.PROMPT_SEARCH)}
                            >
                              <Image src={item.saved ? iconHearted : iconHeart} alt="" />
                              <span>{item.saved ? 'Bỏ lưu' : 'Lưu'}</span>
                            </div>
                          }
                        >
                          <FontAwesomeIcon icon={faEllipsis} className="text-[#838383]" />
                        </Popover>
                      </div>
                      <p className="text-[#828282] text-sm lg:text-base">
                        {JSON.parse(item.descriptionVi).description}
                      </p>

                      <div className="flex flex-row items-center gap-2">
                        <div className="flex items-center gap-2">
                          <Image
                            src={item.user.imageUrl || iconDefault}
                            alt=""
                            width={24}
                            height={24}
                            className="rounded-full"
                          />
                          <span className="text-xs lg:text-base">{item.user.name || 'Admin'}</span>
                        </div>
                        <div className="flex items-center text-xs lg:text-base flex-row gap-2">
                          <span className="w-1 h-1 bg-[#828282] rounded-full"></span>
                          <span>{formatTimeAgo(item.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5 font-semibold text-lg">{t('text_no_result')}</div>
              )}

              {loadingMore && (
                <div className="text-center mt-4">
                  <Spin />
                </div>
              )}

              {Number(resGetPromptDiscover?.total_record) > Number(resGetPromptDiscover?.data?.length) && (
                <div className="mt-4">
                  <Button type="primary" onClick={handleLoadMore} disabled={loadingMore}>
                    Xem thêm
                  </Button>
                </div>
              )}
            </div>
          )
        )}

        {pendingGetPromptCommunities ? (
          <div className="text-center mt-7">
            <Spin />
          </div>
        ) : (
          resGetPromptCommunities && (
            <div className="mt-10">
              <div className="flex flex-col gap-5 mt-4">
                {/* {renderItem(resGetPromptCommunities.newList, 'Mới')} */}
                {renderItem(resGetPromptCommunities.assistantHelpful, t('text_assistant_helpful'))}
                {renderItem(resGetPromptCommunities.libraryList, t('text_library_list'))}
                {renderItem(resGetPromptCommunities.toolHelpful, t('text_tool_helpful'))}
              </div>
            </div>
          )
        )}
      </div>
    </>
  );
};

export default ListPromptCommunity;
