'use client';

import type { EffectCallback, FC, KeyboardEvent, MouseEvent } from 'react';

import type { GeneratePromptToImageMidjourneyoRes } from '@/types/api/create-image';

import { faEllipsis, faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { CircularProgress } from '@mui/material';
import { ConfigProvider, Dropdown, Form, Image as ImageAntd, Input, Skeleton, Spin } from 'antd';
import { clsx } from 'clsx';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { useBoolean } from 'usehooks-ts';

import {
  createImageSelector,
  generatePromptToImageWithMidjourney,
  getChildImageMidjourney,
  getHistoryCreateImage,
  getImageById,
} from '@/api/create-image';
import { TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_03 } from '@/config/constants';
import {
  ContentTypeImageMiddjourney,
  convertImageStatusFromValueToName,
  GenFileType,
  ImageStatus,
  TypeApi,
} from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { getImageUrlFromPathFile } from '../action';

import logoMidjourney from '@/assets/images/img_midjourney.2e7f51c4.png';
import imagePicture from '@/assets/images/picture.png';

import { PRIVATE_ROUTERS } from '@/config/routers';
import { tripleDESEncryptText } from '@/utils';
import { useRouter } from 'nextjs-toploader/app';
import cssModuleClasses from './CreateImageWithMidJourney.module.scss';

const CREATE_ARTICLES = 'CREATE_ARTICLES';

const CreateImageWithMidJourney: FC = () => {
  const [formCreateImage] = Form.useForm();
  const t = useTranslations('CreateImagePage');
  const nextRouter = useRouter();

  const dispatch = useAppDispatch();

  const { responseHistoryCreateImage, pendingGetHistoryCreateImage } = useAppSelector(createImageSelector);

  const currentPageHistoryCreateImage = useRef<number>(0);
  const isHoldShiftKey = useRef<boolean>(false);
  const timerIntervalId = useRef<ReturnType<typeof setInterval>>(null);

  const isLoadingCreateImage = useBoolean(false);

  const handleClearInterval = (): void => {
    if (typeof timerIntervalId.current === 'number') {
      clearInterval(timerIntervalId.current);
    }
  };

  const handleScrollToBottom = (): void => {
    const listImageWrapElement: HTMLDivElement | null = document.querySelector(
      `div.${cssModuleClasses['history-create-image__list']}`,
    );

    if (listImageWrapElement) {
      listImageWrapElement.scrollTop = listImageWrapElement.scrollHeight;
    }
  };

  const handleToggleDisabledBtnSendPrompt = (isDisabled: boolean): void => {
    const btnSendPrompt = document.querySelector(`div.${cssModuleClasses['input-group__icon-send']}`);

    if (btnSendPrompt) {
      if (isDisabled) {
        if (btnSendPrompt.classList.contains(cssModuleClasses['input-group__icon-send--active'])) {
          btnSendPrompt.classList.remove(cssModuleClasses['input-group__icon-send--active']);
        }

        if (!btnSendPrompt.classList.contains(cssModuleClasses['input-group__icon-send--disabled'])) {
          btnSendPrompt.classList.add(cssModuleClasses['input-group__icon-send--disabled']);
        }
      } else {
        if (btnSendPrompt.classList.contains(cssModuleClasses['input-group__icon-send--disabled'])) {
          btnSendPrompt.classList.remove(cssModuleClasses['input-group__icon-send--disabled']);
        }

        if (!btnSendPrompt.classList.contains(cssModuleClasses['input-group__icon-send--active'])) {
          btnSendPrompt.classList.add(cssModuleClasses['input-group__icon-send--active']);
        }
      }
    }
  };

  const handleIntervalLoadImage = (data?: GeneratePromptToImageMidjourneyoRes): void => {
    if (data && data.id) {
      if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        isLoadingCreateImage.setTrue();
      }

      timerIntervalId.current = setInterval(() => {
        if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
          dispatch(getImageById({ id: data.id }))
            .unwrap()
            .then((res) => {
              if (res.data && res.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
                isLoadingCreateImage.setFalse();
                handleClearInterval();
              }
            })
            .catch(() => {
              isLoadingCreateImage.setFalse();
              handleClearInterval();
            });

          if (!isLoadingCreateImage.value) {
            isLoadingCreateImage.setTrue();
          }
        } else {
          if (isLoadingCreateImage.value) {
            isLoadingCreateImage.setFalse();
          }

          handleClearInterval();
        }
      }, 2000);
    }
  };

  const handleSendPrompt = (): void => {
    if (formCreateImage.getFieldValue('prompt')?.trim()) {
      const payload = {
        prompt: formCreateImage.getFieldValue('prompt')?.trim(),
        n: 1,
        width: 1024,
        height: 1024,
        model: '',
        promptVi: formCreateImage.getFieldValue('prompt')?.trim(),
      };

      formCreateImage.resetFields();
      handleToggleDisabledBtnSendPrompt(true);
      isLoadingCreateImage.setTrue();

      dispatch(generatePromptToImageWithMidjourney(payload))
        .unwrap()
        .then(({ data }) => {
          handleIntervalLoadImage(data);
        });
    }
  };

  const handleKeyUpInputPrompt = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    const inputPromptElement = e.target as HTMLTextAreaElement;

    if (e.key === 'Shift' && isHoldShiftKey.current) {
      isHoldShiftKey.current = false;
    }

    if (inputPromptElement) {
      if (inputPromptElement.value?.trim()) {
        handleToggleDisabledBtnSendPrompt(false);
      } else {
        handleToggleDisabledBtnSendPrompt(true);
      }
    }
  };

  const handleKeyDownInputPrompt = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    const inputPromptElement = e.target as HTMLTextAreaElement;

    if (inputPromptElement) {
      if (e.key === 'Shift') {
        isHoldShiftKey.current = true;
      } else if (e.key === 'Enter') {
        if (inputPromptElement.value?.trim()) {
          if (!isHoldShiftKey.current) {
            e.preventDefault();
            e.stopPropagation();

            handleSendPrompt();
          }
        } else {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    }
  };

  const handleEditInterfaceContent = (id: number, key?: string) => {
    const encryptId = window.encodeURIComponent(tripleDESEncryptText(id.toString()) as string);

    if (key === CREATE_ARTICLES) {
      nextRouter.push(
        `${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.INDEX}${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}?i=${encryptId}`,
      );
    } else {
      nextRouter.push(`${PRIVATE_ROUTERS.CREATE_IMAGE.REMOVE_BACKGROUND.INDEX}?i=${encryptId}`);
    }
  };

  const handleSelectUnitImage = (e: MouseEvent<HTMLDivElement>, id: number, index: number): void => {
    dispatch(getChildImageMidjourney({ id, index }))
      .unwrap()
      .then(({ data }) => {
        handleIntervalLoadImage(data);
      });

    if (e.currentTarget) {
      const actionItemNodelist: NodeList = document.querySelectorAll(`div.${cssModuleClasses['action__item']}`);

      actionItemNodelist.forEach((item) => {
        const itemElement = item as HTMLDivElement;

        if (itemElement.classList.contains(cssModuleClasses['action__item--selected'])) {
          itemElement.classList.remove(cssModuleClasses['action__item--selected']);
        }
      });

      (e.currentTarget as HTMLDivElement).classList.add(cssModuleClasses['action__item--selected']);
    }
  };

  useEffect((): void => {
    if (
      (responseHistoryCreateImage && responseHistoryCreateImage.items && responseHistoryCreateImage.items.length > 0) ||
      isLoadingCreateImage.value
    ) {
      handleScrollToBottom();
    }
  }, [responseHistoryCreateImage, isLoadingCreateImage.value]);

  useEffectOnce((): ReturnType<EffectCallback> => {
    dispatch(
      getHistoryCreateImage({
        page: currentPageHistoryCreateImage.current,
        typeApi: TypeApi.GET_NEW,
        type: GenFileType.MIDJOURNEY,
      }),
    );

    return () => {
      handleClearInterval();
    };
  });

  return (
    <ConfigProvider
      theme={{
        components: {
          Input: {
            borderRadius: 30,
          },
        },
      }}
    >
      <div className={clsx('w-full h-full', cssModuleClasses['create-image-with-mid-journey__wrap'])}>
        <div
          className={clsx(
            'w-full h-full flex flex-col justify-between',
            cssModuleClasses['create-image-with-mid-journey__container'],
          )}
        >
          <div className={clsx('flex-1 overflow-hidden', cssModuleClasses['history-create-image__wrap'])}>
            <div className={clsx('flex overflow-hidden h-full', cssModuleClasses['history-create-image__container'])}>
              {pendingGetHistoryCreateImage ? (
                <div className="w-full">
                  <Skeleton active />
                </div>
              ) : (
                responseHistoryCreateImage && (
                  <div
                    className={clsx(
                      'flex flex-col overflow-x-hidden overflow-y-auto flex-1 h-full w-full',
                      cssModuleClasses['history-create-image__list'],
                    )}
                  >
                    <div className={`flex flex-col flex-1 ${cssModuleClasses['history-image_list']}`}>
                      {responseHistoryCreateImage &&
                      responseHistoryCreateImage.items &&
                      responseHistoryCreateImage.items.length > 0 ? (
                        [...responseHistoryCreateImage?.items]
                          .reverse()
                          .map(({ id, createdAt, prompt, pathFile, contentType }) => (
                            <div className={cssModuleClasses['history-create-image__item']} key={id}>
                              <div className={clsx('overflow-hidden', cssModuleClasses['item__image'])}>
                                <Image
                                  src={logoMidjourney}
                                  alt=""
                                  width={32}
                                  height={32}
                                  className="object-cover object-center w-full h-full"
                                />
                              </div>

                              <div className={cssModuleClasses['item__body']}>
                                <div className={cssModuleClasses['item-body__wrap']}>
                                  <div className={cssModuleClasses['item-body__top']}>
                                    <div className={cssModuleClasses['item__name']}>
                                      <span>Middjourney</span>
                                    </div>

                                    <div className={cssModuleClasses['item__time']}>
                                      <span>{dayjs(createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_03)}</span>
                                    </div>
                                  </div>

                                  <div
                                    className={cssModuleClasses['item__prompt']}
                                    dangerouslySetInnerHTML={{ __html: prompt }}
                                  ></div>

                                  <div className={cssModuleClasses['item__image-group']}>
                                    <div className={cssModuleClasses['image-group__wrap']}>
                                      <div className={cssModuleClasses['image-group__image']}>
                                        {pathFile &&
                                          getImageUrlFromPathFile(pathFile)?.map(({ url }) => (
                                            <ImageAntd
                                              src={url}
                                              alt=""
                                              key={url + id}
                                              className="object-cover w-full h-full"
                                            />
                                          ))}

                                        {contentType !== ContentTypeImageMiddjourney.GROUP && (
                                          <Dropdown
                                            trigger={['hover']}
                                            menu={{
                                              items: [
                                                {
                                                  key: '1',
                                                  label: (
                                                    <div onClick={() => handleEditInterfaceContent(id)}>
                                                      Đổi hình nền
                                                    </div>
                                                  ),
                                                },
                                                {
                                                  key: '2',
                                                  label: (
                                                    <div
                                                      onClick={() => handleEditInterfaceContent(id, CREATE_ARTICLES)}
                                                    >
                                                      Tạo bài viết
                                                    </div>
                                                  ),
                                                },
                                              ],
                                            }}
                                            className={cssModuleClasses['icon-dropdown']}
                                          >
                                            <FontAwesomeIcon icon={faEllipsis} className="text-white cursor-pointer" />
                                          </Dropdown>
                                        )}
                                      </div>

                                      {contentType === ContentTypeImageMiddjourney.GROUP && (
                                        <div className={cssModuleClasses['image-group__action-list']}>
                                          <div
                                            className={`flex items-center justify-between ${cssModuleClasses['action__list']}`}
                                          >
                                            {Array.from({ length: 4 }, (_, i) => i).map((value) => (
                                              <div
                                                className={`${cssModuleClasses['action__item']} ${
                                                  isLoadingCreateImage.value ? 'pointer-events-none' : ''
                                                }`}
                                                key={value}
                                                onClick={(e) => {
                                                  handleSelectUnitImage(e, id, value);
                                                }}
                                              >
                                                <div className="font-medium cursor-pointer">
                                                  <span>U{value + 1}</span>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                      ) : (
                        <div className="w-full h-full flex justify-center items-center">
                          <div className="flex flex-col items-center">
                            <div className="w-10 h-10 lg:w-32 lg:h-32">
                              <Image src={imagePicture} alt="" className="w-full h-full object-cover" />
                            </div>

                            <div className="text-sm opacity-80 font-medium mt-2">
                              <span>{t('text_the_generated_image_will_be_displayed_here')}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    {isLoadingCreateImage.value && (
                      <div className="flex min-h-10 justify-center my-3">
                        <Spin spinning />
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          </div>

          <div className={cssModuleClasses['create-image-with-mid-journey__input-group']}>
            <div className={cssModuleClasses['input-group__wrap']}>
              <div className={clsx('flex justify-between items-center', cssModuleClasses['input-group__container'])}>
                <div className={clsx('flex-1', cssModuleClasses['input-group__input'])}>
                  <Form form={formCreateImage}>
                    <Form.Item name="prompt">
                      <Input.TextArea
                        placeholder={t('text_describe_the_image_you_want_to_create')}
                        onKeyDown={handleKeyDownInputPrompt}
                        onKeyUp={handleKeyUpInputPrompt}
                        autoSize={{
                          maxRows: 1,
                          minRows: 1,
                        }}
                      />
                    </Form.Item>
                  </Form>
                </div>

                <div
                  className={clsx(
                    cssModuleClasses['input-group__icon-send'],
                    cssModuleClasses['input-group__icon-send--disabled'],
                  )}
                >
                  <button
                    className={clsx(
                      'flex justify-center items-center w-full h-full',
                      cssModuleClasses['icon-send__wrap'],
                    )}
                    onClick={handleSendPrompt}
                  >
                    <FontAwesomeIcon icon={faPaperPlane} className="w-[15px] h-[15px] text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default CreateImageWithMidJourney;
