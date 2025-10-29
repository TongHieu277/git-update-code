'use client';

import type { EffectCallback, FC, ReactNode } from 'react';

import type { AttributeObjId, DetailPromptImageRes } from '@/types/api/prompt';

import { clsx } from 'clsx';
import { useParams } from 'next/navigation';
import { Fragment, useMemo, useRef, useState } from 'react';

import { faPlay } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Image as ImageAntd, Input, Select, Space, Spin } from 'antd';

import Image from 'next/image';

import { getDetailPrompt, promptSelector } from '@/api/prompt';
import { NEXT_PUBLIC_URL_IMAGE } from '@/config/constants';
import { convertImageStatusFromValueToName, GenFileType, ImageStatus, PromptAttributeType } from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { useRouter } from '@/i18n/routing';
import { tripleDESDecryptText } from '@/utils';

import {
  DownloadOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  SwapOutlined,
  UndoOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from '@ant-design/icons';

import {
  createImageSelector,
  generatePromptToImageLeonardo,
  generatePromptToImageWithDallE,
  getImageLeonardo,
  getModelGenerateImageWithLeonardo,
  resetResponseGeneratePromptToImageWithDallE,
} from '@/api/create-image';
import { GeneratePromptToImageLeonardoRes, GeneratePromptToImageWithDallERes } from '@/types/api/create-image';
import { getImageUrlFromPathFile } from '@/views/CreaterImage/action';
import { useTranslations } from 'next-intl';
import { useBoolean } from 'usehooks-ts';
import { HeaderPrompt } from '../components/HeaderPrompt';
import cssModuleClasses from './SmartAssistantCreateImage.module.scss';

const SmartAssistantCreateImage: FC = () => {
  const t = useTranslations('ChatPage');
  const dispatch = useAppDispatch();
  const { resDetailPrompt, pendingGetDetailPrompt } = useAppSelector(promptSelector);
  const {
    pendingGeneratePromptToImageWithDallE,
    pendingGeneratePromptToImageWithLeonardo,
    responseGeneratePromptToImageWithLeonardo,
    responseGeneratePromptToImageWithDallE,
    responseModelGenerateImageWithLeonardo,
  } = useAppSelector(createImageSelector);

  const [formChatPromptImage] = Form.useForm();
  const nextRouter = useRouter();
  const nextParams = useParams();

  const isShowBtnBack = useBoolean(false);
  const isDrawerInfoPrompt = useBoolean(false);

  const [dataDetailsPrompt, setDataDetailsPrompt] = useState<DetailPromptImageRes>();

  const isLoadingCreateImage = useBoolean(false);
  const timerIntervalId = useRef<ReturnType<typeof setInterval>>(null);

  const onDownload = (imgUrl: string) => {
    fetch(imgUrl)
      .then((response) => response.blob())
      .then((blob) => {
        const url = URL.createObjectURL(new Blob([blob]));
        const link = document.createElement<'a'>('a');
        link.href = url;
        link.download = 'image.png';
        document.body.appendChild(link);
        link.click();
        URL.revokeObjectURL(url);
        link.remove();
      });
  };

  const handleClearInterval = (): void => {
    if (typeof timerIntervalId.current === 'number') {
      clearInterval(timerIntervalId.current);
    }
  };

  const handleIntervalLoadImage = (data?: GeneratePromptToImageLeonardoRes): void => {
    if (data && data.id) {
      if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        isLoadingCreateImage.setTrue();
      }

      timerIntervalId.current = setInterval((): void => {
        if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
          dispatch(getImageLeonardo({ id: data.id }))
            .unwrap()
            .then((res) => {
              if (res.data && res.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
                isLoadingCreateImage.setFalse();
                handleClearInterval();
              }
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
      }, 1500);
    }
  };

  const handleCreateImage = async (): Promise<void> => {
    try {
      // if (isDrawerTaskCreateImageOpen.value) {
      //   isDrawerTaskCreateImageOpen.setFalse();
      // }
      formChatPromptImage
        .validateFields()
        .then((values) => {
          if (resDetailPrompt && resDetailPrompt.data && dataDetailsPrompt) {
            const { attributeObjIds } = values;
            const data: AttributeObjId[] = attributeObjIds;

            const updatedData = {
              ...dataDetailsPrompt,
              content:
                dataDetailsPrompt.attributeObjIds && dataDetailsPrompt.attributeObjIds.length > 0
                  ? dataDetailsPrompt.attributeObjIds
                      .reduce((updatedContent, attr, index) => {
                        return updatedContent.replace(attr.code, data[index]?.code || '');
                      }, dataDetailsPrompt.content)
                      .replace('[PROMPT]', formChatPromptImage.getFieldValue('hint'))
                  : dataDetailsPrompt.content.replace('[PROMPT]', formChatPromptImage.getFieldValue('hint')),
            };

            const payload = {
              n: Number(dataDetailsPrompt.quanlity ?? 1),
              width: dataDetailsPrompt.ratio ? Number(dataDetailsPrompt.ratio.split('x')[0]) : 512,
              height: dataDetailsPrompt.ratio ? Number(dataDetailsPrompt.ratio.split('x')[1]) : 512,
              model: dataDetailsPrompt.model ?? responseModelGenerateImageWithLeonardo?.data?.[0]?.id,
              prompt: updatedData.content,
              promptVi: updatedData.content,
            };

            switch (resDetailPrompt.data.sourceImage) {
              case GenFileType.DALL_E:
                dispatch(generatePromptToImageWithDallE(payload));
                break;

              case GenFileType.LEONARDO:
                dispatch(
                  generatePromptToImageLeonardo({
                    ...payload,
                    modelId: payload.model,
                    model: responseModelGenerateImageWithLeonardo?.data?.find(({ id }) => id === payload.model)?.name,
                  }),
                )
                  .unwrap()
                  .then(({ data }) => {
                    handleIntervalLoadImage(data);
                  })
                  .catch(() => {});
                break;

              default:
                dispatch(
                  generatePromptToImageLeonardo({
                    ...payload,
                    modelId: payload.model,
                    model: responseModelGenerateImageWithLeonardo?.data?.find(({ id }) => id === payload.model)?.name,
                  }),
                )
                  .unwrap()
                  .then(({ data }) => {
                    handleIntervalLoadImage(data);
                  })
                  .catch(() => {});
                break;
            }
          }
        })
        .catch(() => {});
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error(error);
      }

      formChatPromptImage.submit();
    }
  };

  const renderDisplayItemImage = (url: string, width: number, height: number, prompt: string): ReactNode => {
    return (
      <div className={cssModuleClasses['history-create-image__item']}>
        <div className={cssModuleClasses['item__image']}>
          <ImageAntd
            src={url}
            alt=""
            style={{
              aspectRatio: `${width} / ${height}`,
            }}
            preview={{
              toolbarRender: (
                _,
                {
                  image: { url },
                  transform: { scale },
                  actions: { onFlipY, onFlipX, onRotateLeft, onRotateRight, onZoomOut, onZoomIn, onReset },
                },
              ) => (
                <Space size={24} className="toolbar-wrapper">
                  <DownloadOutlined style={{ fontSize: 20 }} onClick={() => onDownload(url)} />
                  <SwapOutlined style={{ fontSize: 20 }} rotate={90} onClick={onFlipY} />
                  <SwapOutlined style={{ fontSize: 20 }} onClick={onFlipX} />
                  <RotateLeftOutlined style={{ fontSize: 20 }} onClick={onRotateLeft} />
                  <RotateRightOutlined style={{ fontSize: 20 }} onClick={onRotateRight} />
                  <ZoomOutOutlined style={{ fontSize: 20 }} disabled={scale === 1} onClick={onZoomOut} />
                  <ZoomInOutlined style={{ fontSize: 20 }} disabled={scale === 50} onClick={onZoomIn} />
                  <UndoOutlined style={{ fontSize: 20 }} onClick={onReset} />
                </Space>
              ),
            }}
          />
        </div>

        <div className={cssModuleClasses['item__text']}>
          <div className={cssModuleClasses['prompt__content']}>
            <p title={prompt?.trim()}>{prompt?.trim()}</p>
          </div>

          <div className={cssModuleClasses['size__content']}>
            <span>Kích thước:&nbsp;</span>
            <span>
              {width}x{height}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const isPendingCreateImage = useMemo((): boolean | undefined => {
    if (resDetailPrompt?.data) {
      switch (resDetailPrompt?.data.sourceImage) {
        case GenFileType.DALL_E:
          return pendingGeneratePromptToImageWithDallE;

        case GenFileType.LEONARDO:
          return pendingGeneratePromptToImageWithLeonardo;

        default:
          return pendingGeneratePromptToImageWithLeonardo;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingGeneratePromptToImageWithDallE, pendingGeneratePromptToImageWithLeonardo, resDetailPrompt]);

  const responseCreateImage = useMemo((): GeneratePromptToImageWithDallERes | undefined => {
    if (resDetailPrompt?.data) {
      switch (resDetailPrompt?.data.sourceImage) {
        case GenFileType.DALL_E:
          return responseGeneratePromptToImageWithDallE;

        case GenFileType.LEONARDO:
          return responseGeneratePromptToImageWithLeonardo;

        default:
          return responseGeneratePromptToImageWithLeonardo;
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseGeneratePromptToImageWithLeonardo, responseGeneratePromptToImageWithDallE, resDetailPrompt]);

  const handleClickDrawer = (value: boolean) => {
    isDrawerInfoPrompt.setValue(value);
  };

  useEffectOnce((): void => {
    const promptId = nextParams['prompt-id'];

    if (promptId) {
      dispatch(
        getDetailPrompt({
          id: Number(tripleDESDecryptText(window.decodeURIComponent(promptId as string))),
        }),
      )
        .unwrap()
        .then(({ data }) => {
          if (data && data.descriptionVi) {
            const dataJson: DetailPromptImageRes = JSON.parse(data.descriptionVi);

            const formValues = dataJson.attributeObjIds.map(() => ({ code: undefined }));

            setDataDetailsPrompt(dataJson);

            formChatPromptImage.setFieldValue('attributeObjIds', formValues);
          }
        });
    } else {
      nextRouter.back();
    }

    const searchParams = new URLSearchParams(window.location.search);

    if (searchParams.has('hide') && searchParams.get('hide')) {
      isShowBtnBack.setTrue();
    } else {
      isShowBtnBack.setFalse();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  });

  useEffectOnce((): ReturnType<EffectCallback> => {
    dispatch(getModelGenerateImageWithLeonardo());
    return (): void => {
      handleClearInterval();
      dispatch(resetResponseGeneratePromptToImageWithDallE(undefined));
    };
  });

  return (
    <div className={`lg:h-full flex flex-col flex-1 overflow-hidden lg:overflow-auto`}>
      <HeaderPrompt handleClickDrawer={handleClickDrawer} />
      <div className="flex-1 flex overflow-hidden">
        <div className="h-full overflow-auto p-3 lg:p-5 flex-1">
          {pendingGetDetailPrompt && !dataDetailsPrompt ? (
            <div className="h-full flex justify-center items-center">
              <Spin />
            </div>
          ) : (
            dataDetailsPrompt && (
              <div className={clsx(cssModuleClasses['main-chat-aiva'])}>
                <div
                  className={clsx(
                    cssModuleClasses['chat-aiva-form'],
                    isShowBtnBack.value ? 'w-full lg:w-3/5 m-auto' : 'w-full',
                  )}
                >
                  <div className="flex items-center flex-col gap-2">
                    <div className="w-10 h-10 lg:w-16 lg:h-16 flex justify-center items-center">
                      <Image
                        alt="wfIcon"
                        width={24}
                        height={24}
                        src={`${NEXT_PUBLIC_URL_IMAGE}${resDetailPrompt?.data?.icon}`}
                        className="w-10 h-10 lg:w-16 lg:h-16 object-cover rounded"
                        unoptimized
                      />
                    </div>

                    {resDetailPrompt?.data?.guide?.trim() && (
                      <div
                        className="mt-2 py-3 px-4 bg-gray-100 rounded-lg"
                        dangerouslySetInnerHTML={{
                          __html: resDetailPrompt?.data?.guide.trim().replaceAll('\n', '<br />'),
                        }}
                      />
                    )}
                  </div>

                  <div className={cssModuleClasses['form-aiva']}>
                    <Form layout="vertical" form={formChatPromptImage}>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {dataDetailsPrompt.content.includes('[PROMPT]') && (
                          <div>
                            <Form.Item
                              label="Mô tả hình ảnh"
                              name="hint"
                              rules={[{ required: true, message: t('text_placeholder_error') }]}
                            >
                              <Input.TextArea
                                rows={2}
                                placeholder={dataDetailsPrompt.hint ? dataDetailsPrompt.hint : 'Mô tả hình ảnh'}
                              />
                            </Form.Item>
                          </div>
                        )}
                        <Form.List name="attributeObjIds">
                          {(fields) => (
                            <>
                              {fields.map(({ key, name, ...restField }, index) => (
                                <div key={key}>
                                  <Form.Item
                                    {...restField}
                                    name={[name, 'code']}
                                    label={dataDetailsPrompt.attributeObjIds[index].name}
                                    rules={[{ required: true, message: t('text_placeholder_error') }]}
                                  >
                                    {dataDetailsPrompt.attributeObjIds[index].type === PromptAttributeType.Select ? (
                                      <Select
                                        placeholder={dataDetailsPrompt.attributeObjIds[index]?.hint || 'Chọn dữ liệu'}
                                        options={dataDetailsPrompt.attributeObjIds[index].options}
                                        showSearch
                                      />
                                    ) : dataDetailsPrompt.attributeObjIds[index].type ===
                                      PromptAttributeType.Checkbox ? (
                                      <Select
                                        placeholder="Chọn dữ liệu"
                                        options={dataDetailsPrompt.attributeObjIds[index].options}
                                        showSearch
                                        mode="multiple"
                                      />
                                    ) : (
                                      <Input.TextArea
                                        placeholder={dataDetailsPrompt.attributeObjIds[index]?.hint || 'Nhập nội dung'}
                                        rows={2}
                                        className="px-3 py-2 rounded-lg me-2 w-full"
                                      />
                                    )}
                                  </Form.Item>
                                </div>
                              ))}
                            </>
                          )}
                        </Form.List>
                      </div>
                    </Form>
                  </div>

                  <div className="text-end">
                    <Button
                      type="primary"
                      onClick={handleCreateImage}
                      loading={isLoadingCreateImage.value || isPendingCreateImage}
                      icon={<FontAwesomeIcon icon={faPlay} />}
                    >
                      {t('text_execution')}
                    </Button>
                  </div>
                </div>

                <div
                  className={clsx(
                    cssModuleClasses['result-chat-aiva'],
                    isShowBtnBack.value ? 'w-full lg:w-3/5 m-auto' : 'w-full',
                  )}
                >
                  <div>
                    {isPendingCreateImage || isLoadingCreateImage.value ? (
                      <div className="w-full h-full flex justify-center items-center">
                        <Spin spinning />
                      </div>
                    ) : (
                      <>
                        {responseCreateImage && (
                          <div className={cssModuleClasses['history-create-image__wrap']}>
                            <div className={cssModuleClasses['history-create-image__container']}>
                              <div className={cssModuleClasses['history-create-image__list']}>
                                {getImageUrlFromPathFile(responseCreateImage.pathFile)?.map(({ url }, index) => (
                                  <Fragment key={url + index}>
                                    {renderDisplayItemImage(
                                      url,
                                      responseCreateImage.width,
                                      responseCreateImage.height,
                                      responseCreateImage.prompt,
                                    )}
                                  </Fragment>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          )}
        </div>

        {/* {screenWidth < 1024 ? (
          <Drawer
            open={isDrawerInfoPrompt.value}
            onClose={isDrawerInfoPrompt.setFalse}
            className={cssModuleClasses['drawer-info']}
          >
            <InfoPromptAssistantView />
          </Drawer>
        ) : (
          <InfoPromptAssistantView />
        )} */}
      </div>
    </div>
  );
};

export default SmartAssistantCreateImage;
