'use client';

import type { MenuProps } from 'antd';
import type { FC, ReactNode, UIEvent } from 'react';

import type { PromptRes } from '@/types/api/prompt';

import { clsx } from 'clsx';
import { useEffect, useMemo, useRef } from 'react';
import { useBoolean, useDebounceCallback } from 'usehooks-ts';

import { Drawer, Form, Input, notification, Spin } from 'antd';
import Image from 'next/image';

import { getListPrompt, promptSelector } from '@/api/prompt';
import { LANGUAGE_VI, NEXT_PUBLIC_URL_IMAGE, PAGE_SIZE_TABLE } from '@/config/constants';
import { ChatSource, GenFileType, PromptType, PromptWorkflowType, TypeApi } from '@/config/enum';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { convertToInternationalCurrencySystem, getLanguage, tripleDESEncryptText } from '@/utils';
import { KEY_MENU_ALL, KEY_MENU_ASSISTANT_CREATE_IMAGE } from './MenuCategoryPrompt/MenuCategoryPrompt';

import { MenuCategoryPrompt } from './MenuCategoryPrompt';

import iconGrok from '@/assets/icons/grok.svg';
import iconChatGPT from '@/assets/images/iconChatGpt.png';
import imageDeepSeek from '@/assets/images/image-deepspeek.png';
import imageCanvaDallE from '@/assets/images/img_canva.001b8061.png';
import iconClaudeAI from '@/assets/images/img_claudeai.png';
import iconGemini from '@/assets/images/img_gemini.png';
import imageLeonardo from '@/assets/images/img_leonardo.9d67810f.png';

import { PRIVATE_ROUTERS } from '@/config/routers';
import { usePathname } from '@/i18n/routing';
import { saveLocalHistoryPage } from '@/utils/saveLocalHistoryPage';
import { faFilter, faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRouter } from 'nextjs-toploader/app';
import cssModuleClasses from './SmartAssistant.module.scss';

import padLock from '@/assets/icons/padlock.png';

const { INDEX, SMART_ASSISTANT, SMART_ASSISTANT_IMAGE, SMART_ASSISTANT_BY_AI } = PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT;

const getUIDescriptionPrompt = (promptRes: PromptRes): string | null => {
  if (promptRes.descriptionVi) {
    const parseDes = JSON.parse(promptRes.descriptionVi);

    if (getLanguage() === LANGUAGE_VI) {
      return parseDes.description;
    }

    return parseDes.descriptionTranslates?.en;
  }

  return null;
};

const ImageOrEmojiPrompt: FC<PromptRes> = ({ type, icon }) => {
  const getImageOrEmojiPrompt = useMemo((): ReactNode => {
    switch (type) {
      case PromptType.DEFAULT:
        return icon;

      case PromptType.GPT:
      case PromptType.IMAGE:
        return (
          <Image
            src={`${NEXT_PUBLIC_URL_IMAGE}${icon}`}
            alt=""
            width={48}
            height={48}
            className="w-full h-full object-cover rounded"
            unoptimized
          />
        );

      default:
        return null;
    }
  }, [type, icon]);

  return <>{getImageOrEmojiPrompt}</>;
};

const SmartAssistant: FC = () => {
  const [formSearchPrompt] = Form.useForm();
  const nextRouter = useRouter();

  const dispatch = useAppDispatch();

  const { pendingGetListPrompt, resListPrompt } = useAppSelector(promptSelector);
  const pathName = usePathname();

  const currentPage = useRef<number>(0);
  const categoryId = useRef<number | undefined>(undefined);
  const promptType = useRef<PromptType | undefined>(undefined);
  const isShowLoadingLoadMore = useBoolean(false);
  const isDrawerMenuPrompt = useBoolean(false);
  const debounceGetListPrompt = useDebounceCallback((typeApi: TypeApi): void => {
    if (typeApi === TypeApi.GET_MORE) {
      currentPage.current += 1;
    } else {
      currentPage.current = 0;
    }
    handleGetListPrompt(typeApi);
    isShowLoadingLoadMore.setTrue();
  }, 600);

  const getValuesForm = (typeApi: TypeApi) => {
    return {
      type: promptType.current,
      categoryId: categoryId.current,
      page: currentPage.current,
      q: formSearchPrompt.getFieldValue('search')?.trim(),
      typeApi,
    };
  };

  const handleGetListPrompt = (typeApi: TypeApi): void => {
    dispatch(getListPrompt(getValuesForm(typeApi))).finally(() => {
      if (isShowLoadingLoadMore.value) {
        isShowLoadingLoadMore.setFalse();
      }
    });
  };

  const handleMenuChange: MenuProps['onSelect'] = ({ key, domEvent }): void => {
    domEvent.stopPropagation();

    if (isDrawerMenuPrompt.value) {
      isDrawerMenuPrompt.setFalse();
    }

    currentPage.current = 0;

    if (key === KEY_MENU_ALL) {
      categoryId.current = undefined;
      promptType.current = undefined;
    } else if (key === KEY_MENU_ASSISTANT_CREATE_IMAGE) {
      categoryId.current = undefined;
      promptType.current = PromptType.IMAGE;
    } else {
      categoryId.current = Number(key.split('-')[0]);
      promptType.current = Number(key.split('-')[1]);
    }

    handleGetListPrompt(TypeApi.GET_NEW);
  };

  const handleScrollUiListPrompt = (e: UIEvent<HTMLDivElement>): void => {
    if (
      e.currentTarget.scrollTop + e.currentTarget.offsetHeight >= e.currentTarget.scrollHeight - 30 &&
      resListPrompt &&
      resListPrompt.total &&
      resListPrompt.total > PAGE_SIZE_TABLE * (currentPage.current + 1)
    ) {
      debounceGetListPrompt(TypeApi.GET_MORE);
    }
  };

  const handleValuesChange = () => {
    debounceGetListPrompt(TypeApi.GET_NEW);
  };

  const handleNextPrompt = (item: PromptRes) => {
    if (item.access) {
      const encryptPromptId = window.encodeURIComponent(tripleDESEncryptText(item.id.toString())!);
      saveLocalHistoryPage(pathName);

      if (item.type === PromptWorkflowType.GPT) {
        nextRouter.push(`${INDEX}${SMART_ASSISTANT_BY_AI}/${encryptPromptId}`);
      } else if (item.type === PromptWorkflowType.IMAGE) {
        nextRouter.push(`${INDEX}${SMART_ASSISTANT_IMAGE}/${encryptPromptId}`);
      } else if (item.type === PromptWorkflowType.PROMPT_WORKFLOW) {
        nextRouter.push(`${INDEX}${SMART_ASSISTANT}/${encryptPromptId}`);
      }
    } else {
      notification.warning({
        message: 'Thông báo',
        description: 'Vui lòng nâng cấp gói sản phẩm để sử dụng',
        duration: 9,
        placement: 'topRight',
      });
    }
  };

  useEffect((): void => {
    handleGetListPrompt(TypeApi.GET_NEW);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={clsx('w-full h-full', cssModuleClasses['sa__wrap'])}>
      <div className={clsx('flex lg:flex-row w-full h-full', cssModuleClasses['sa__container'])}>
        <div className="hidden lg:block">
          <MenuCategoryPrompt onMenuSelect={handleMenuChange} />
        </div>

        <div
          className={clsx('flex-1 p-3 h-full overflow-x-hidden overflow-y-auto', cssModuleClasses['sa-body__wrap'])}
          onScroll={handleScrollUiListPrompt}
        >
          <Form form={formSearchPrompt} autoComplete="off" onValuesChange={handleValuesChange}>
            <div className="flex gap-2 items-center">
              <Form.Item name="search" className="flex-1" style={{ marginBottom: 0 }}>
                <Input placeholder="Tìm kiếm trợ lý" prefix={<FontAwesomeIcon icon={faSearch} />} />
              </Form.Item>

              <div className="h-fit flex lg:hidden">
                <FontAwesomeIcon icon={faFilter} className="text-xl" onClick={isDrawerMenuPrompt.setTrue} />
              </div>
            </div>
          </Form>
          {pendingGetListPrompt ? (
            <div className="w-full h-full flex justify-center items-center mt-5">
              <Spin spinning />
            </div>
          ) : (
            <div className={clsx('w-full mt-5', cssModuleClasses['sa-body__container'])}>
              <div
                className={clsx(
                  'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-4',
                  cssModuleClasses['sa-list-prompt__wrap'],
                )}
              >
                {resListPrompt?.items?.map((item) => (
                  <div key={item.id} className={clsx('bg-white relative', cssModuleClasses['item-prompt__wrap'])}>
                    <div
                      onClick={() => handleNextPrompt(item)}
                      className={clsx(
                        'flex flex-col justify-between w-full h-full overflow-hidden rounded-lg p-4 cursor-pointer',
                        cssModuleClasses['item-prompt__container'],
                      )}
                    >
                      <div
                        className={clsx(
                          'w-full flex-1 flex items-center gap-x-4',
                          cssModuleClasses['item-prompt__top'],
                        )}
                      >
                        <div className="w-8 h-8 lg:w-12 lg:h-12 overflow-hidden">
                          <ImageOrEmojiPrompt {...item} />
                        </div>

                        <div
                          className={clsx(
                            'flex-1 h-[120px] flex flex-col justify-center',
                            cssModuleClasses['ip-infor__wrap'],
                          )}
                        >
                          <div className={clsx('font-semibold line-clamp-3', cssModuleClasses['ip-infor__name'])}>
                            <span>{getLanguage() === LANGUAGE_VI ? item.titleVi : item.titleEn}</span>
                          </div>

                          <div
                            className={clsx(
                              'mt-2 text-xs text-ellipsis line-clamp-3',
                              cssModuleClasses['ip-infor__des'],
                            )}
                            title={getUIDescriptionPrompt(item) || undefined}
                          >
                            <span>{getUIDescriptionPrompt(item)}</span>
                          </div>
                        </div>
                      </div>

                      <div className={clsx('w-full my-4', cssModuleClasses['ip__divider'])}></div>

                      <div
                        className={clsx(
                          'w-full flex justify-between items-center gap-x-5',
                          cssModuleClasses['item-prompt__end'],
                        )}
                      >
                        <div
                          className={clsx(
                            'flex items-center gap-x-4 text-xs',
                            cssModuleClasses['item-prompt__evaluate'],
                          )}
                        >
                          <div className="flex items-center gap-x-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="12"
                              height="12"
                              fill="none"
                              viewBox="0 0 12 12"
                            >
                              <path
                                fill="#1D1C23"
                                fillOpacity={0.35}
                                d="M1 11a4 4 0 1 1 8 0H8a3 3 0 0 0-6 0H1Zm4-4.5a3 3 0 1 1 0-6 3 3 0 1 1 0 6Zm0-1a2 2 0 1 0 .001-3.999A2 2 0 0 0 5 5.5Zm4.142 1.851A4 4 0 0 1 11.5 11h-1a3 3 0 0 0-1.769-2.736l.41-.913Zm-.344-5.644A2.75 2.75 0 0 1 8 6.989V5.982a1.75 1.75 0 0 0 .52-3.304l.278-.971Z"
                              ></path>
                            </svg>
                            <div className="">
                              <span>{convertToInternationalCurrencySystem(item.numberUser ?? 0)}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-x-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="12"
                              height="12"
                              fill="none"
                              viewBox="0 0 12 12"
                            >
                              <path
                                fill="#1D1C23"
                                fillOpacity={0.35}
                                d="M4.5 4.5H8a.5.5 0 0 1 0 1H4.51a.5.5 0 1 1-.01-1ZM4.5 6.5h1.994a.5.5 0 1 1 .006 1h-2a.5.5 0 0 1 0-1Z"
                              ></path>
                              <path
                                fill="#1D1C23"
                                fillOpacity={0.35}
                                d="m1.696 10.366.527-.754A5.145 5.145 0 0 1 .75 6C.75 3.1 3.168.75 6.151.75a5.662 5.662 0 0 1 .099 0c1.306 0 2.5.477 3.418 1.265a5.256 5.256 0 0 1 1.582 2.247c.01.03.25 1.022.25 1.738a5.25 5.25 0 0 1-4.623 5.213h-.001a5.3 5.3 0 0 1-.626.037H2.178c-.468 0-.745-.508-.482-.884Zm4.185-.116h.369A4.25 4.25 0 0 0 10.5 6c0-.268-.047-.626-.105-.95a10.083 10.083 0 0 0-.101-.49 4.259 4.259 0 0 0-1.267-1.777l-.005-.005-.005-.004A4.23 4.23 0 0 0 6.21 1.75h-.058C3.693 1.75 1.75 3.68 1.75 6c0 .08.002.159.007.237v.003A4.145 4.145 0 0 0 2.94 8.914l.576.593-.52.743h2.865a.92.92 0 0 1 .02 0Zm4.405-5.72.001.002c-.003-.012-.004-.015 0-.003Z"
                              ></path>
                            </svg>
                            <div className="">
                              <span>{convertToInternationalCurrencySystem(item.numberUse ?? 0)}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-x-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              className="text-xs"
                            >
                              <path
                                fill="#1D1C23"
                                fillOpacity={0.35}
                                d="M8 2.458 9.629 4.98a2 2 0 0 0 1.157.845l2.9.786-1.895 2.362a2 2 0 0 0-.438 1.354l.155 3.023-2.788-1.075a2 2 0 0 0-1.44 0L4.492 13.35l.155-3.023a2 2 0 0 0-.438-1.354L2.314 6.611l2.9-.786a2 2 0 0 0 1.157-.845L8 2.458ZM8.84 1.3a1 1 0 0 0-1.68 0L5.25 4.256a.667.667 0 0 1-.385.282l-3.392.92a1 1 0 0 0-.518 1.59l2.213 2.76a.667.667 0 0 1 .146.45l-.18 3.537a1 1 0 0 0 1.358.984l3.267-1.26a.666.666 0 0 1 .48 0l3.267 1.26a1 1 0 0 0 1.359-.984l-.181-3.536a.667.667 0 0 1 .146-.451l2.213-2.76a1 1 0 0 0-.518-1.59l-3.392-.92a.667.667 0 0 1-.385-.282L8.84 1.301Z"
                              ></path>
                            </svg>
                            <div className="">
                              <span>{convertToInternationalCurrencySystem(item.like ?? 0)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex-1  flex justify-end gap-1 items-center">
                          {item.sourceChat || item.sourceChat === 0 ? (
                            <div className="w-5 h-5 overflow-hidden ">
                              <Image
                                src={
                                  item.sourceChat === ChatSource.GPT
                                    ? iconChatGPT
                                    : item.sourceChat === ChatSource.CLAUDE
                                    ? iconClaudeAI
                                    : item.sourceChat === ChatSource.DEEPSEEK
                                    ? imageDeepSeek
                                    : item.sourceChat === ChatSource.GEMINI
                                    ? iconGemini
                                    : iconGrok
                                }
                                alt=""
                                className="w-full h-full object-contain rounded-full"
                              />
                            </div>
                          ) : (
                            <div className="w-5 h-5 overflow-hidden rounded-full">
                              <Image src={iconChatGPT} alt="" className="w-full h-full object-contain rounded-full" />
                            </div>
                          )}

                          {(item.sourceImage || item.sourceImage === 0) && (
                            <div className="w-5 h-5 overflow-hidden ">
                              <Image
                                src={item.sourceImage === GenFileType.DALL_E ? imageCanvaDallE : imageLeonardo}
                                alt=""
                                className="w-full h-full object-contain rounded-full"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {!item.access && (
                      <div className={`absolute top-[4px] right-0 w-8 h-8`}>
                        <Image src={padLock} alt="" className={`w-6 h-6  ${cssModuleClasses['scale-animation']}`} />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {isShowLoadingLoadMore.value && (
                <div className="w-full flex justify-center mt-6">
                  <Spin spinning />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Drawer
        open={isDrawerMenuPrompt.value}
        onClose={isDrawerMenuPrompt.setFalse}
        className={cssModuleClasses['sa_wrap__menu']}
      >
        <MenuCategoryPrompt onMenuSelect={handleMenuChange} />
      </Drawer>
    </div>
  );
};

export default SmartAssistant;
