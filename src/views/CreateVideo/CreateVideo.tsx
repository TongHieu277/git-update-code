'use client';

import type { ChangeEvent, EffectCallback, FC, ReactNode } from 'react';

import type { CreaterImageProps } from '@/types/components';

import { faPlay, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { CircularProgress } from '@mui/material';
import {
  Button,
  Drawer,
  Form,
  Image as ImageAntd,
  Input,
  message,
  Popover,
  Radio,
  Select,
  Slider,
  Spin,
  Tabs,
} from 'antd';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useBoolean } from 'usehooks-ts';

import { resetResponseGeneratePromptToImageWithDallE } from '@/api/create-image';
import { convertImageStatusFromValueToName, GenFileType, ImageStatus, TypeApi } from '@/config/enum';
import {
  convertModeVideoFromValueToName,
  convertModeVideoFromValueToText,
  ModeDuration,
  ModeVideo,
  TypeCreateVideo,
} from '@/config/enum/create-video';
import { useAppDispatch, useAppSelector, useEffectOnce, useResize } from '@/hooks';
import clsx from 'clsx';
import {
  KEY_TABS_CREATE_IMAGE,
  KEY_TABS_HISTORY_CREATE_IMAGE,
  KEY_TABS_IMAGE_TO_VIDEO,
  KEY_TABS_TEXT_TO_VIDEO,
  MODEL_CREATE_VIDEO,
  SIZE_CREATE_VIDEO,
} from './constant';
import cssModuleClasses from './CreateVideo.module.scss';

// import { ShowHideNoteMission } from '@/components/ShowHideNoteMisson';
import itemHintsJson from '@/assets/json/video/hints.json';

import { chatSelector, deleteFileUpload, updateMediaUrl, uploadImage } from '@/api/chat';
import {
  createVideoSelector,
  generateImageToVideoHailuo,
  generateImageToVideoKling,
  generateImageToVideoRunway,
  getHistoryCreateVideo,
  getVideoHailuo,
  getVideoKling,
  getVideoRunway,
} from '@/api/create-video';
import { GeneratePromptVideoKlingRes, HintsImageRes } from '@/types/api/create-video';

import { discoverSelector, recreateVideo } from '@/api/discover';
import closeIcon from '@/assets/icons/close-icon-NGC4VEGW.svg';
import iconEnvondd from '@/assets/icons/icon-envond.svg';
import iconNegativePrompt from '@/assets/icons/icon_negative_prompt.svg';
import iconSettings from '@/assets/icons/icon_settings.svg';
import imageHailuo from '@/assets/images/Hailuo-ai.webp';
import imageRunway from '@/assets/images/icon_runway.png';
import imagePicture from '@/assets/images/picture.png';
import imageKling from '@/assets/images/video-ai.png';
import { getImageUrlFromPathFile } from '../CreaterImage/action';
import { ModalShowVideo } from './ModalShowVideo';

const CreateImage: FC<CreaterImageProps> = ({ genFileType }) => {
  const t = useTranslations('CreateImagePage');
  const [formCreateImage] = Form.useForm();

  const dispatch = useAppDispatch();

  const { screenWidth } = useResize();

  const {
    pendingGenerateVideoKling,
    responseGenerateImageToVideoKling,
    responseGenerateVideoRunway,
    responseGetHistoryVideo,
    responseGenerateVideoHailuo,
  } = useAppSelector(createVideoSelector);
  const { resRecreateVideo } = useAppSelector(discoverSelector);
  const { mediaUrl, pendingUploadImage, responseUploadImage } = useAppSelector(chatSelector);

  const [selectedSizeCreateImage, setSelectedSizeCreateImage] = useState<string | undefined>(undefined);
  const [typeCreateVideo, setTypeCreateVideo] = useState<number>();
  const [urlVideo, setUrlVideo] = useState<string>();
  const [keyTab, setKeyTab] = useState<string>(KEY_TABS_TEXT_TO_VIDEO);

  const currentPageHistoryCreateVideo = useRef<number>(0);
  const isDisabledForm = useBoolean(false);
  const isLoadingCreateImage = useBoolean(false);
  const isDrawerTaskCreateImageOpen = useBoolean(false);
  const timerIntervalId = useRef<ReturnType<typeof setInterval>>(null);
  const isShowVideo = useBoolean(false);

  const handleClearInterval = (): void => {
    if (typeof timerIntervalId.current === 'number') {
      clearInterval(timerIntervalId.current);
    }
  };

  const handleGetSelectedDefautlSizeCreateImage = (): void => {
    switch (genFileType) {
      case GenFileType.VIDEO_KLING:
        formCreateImage.setFieldValue('ratio', SIZE_CREATE_VIDEO.RATIO_KLING[0].text_ratio);
        setSelectedSizeCreateImage(SIZE_CREATE_VIDEO.RATIO_KLING[0].text_ratio);
        setTypeCreateVideo(TypeCreateVideo.TextToVideo);
        break;

      case GenFileType.VIDEO_RUNWAY:
        formCreateImage.setFieldValue('ratio', SIZE_CREATE_VIDEO.RATIO_RUNWAY[0].text_ratio);
        setSelectedSizeCreateImage(SIZE_CREATE_VIDEO.RATIO_RUNWAY[0].text_ratio);

      case GenFileType.VIDEO_HAILUO:
        setTypeCreateVideo(TypeCreateVideo.TextToVideo);
        break;

      default:
        break;
    }
  };

  const handleSelectSizeCreateImage = (value: string): void => {
    formCreateImage.setFieldValue('ratio', value);
    setSelectedSizeCreateImage(value);
  };

  const handleIntervalLoadVideo = (data?: GeneratePromptVideoKlingRes): void => {
    if (data && data.id) {
      if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        isLoadingCreateImage.setTrue();
      }

      timerIntervalId.current = setInterval((): void => {
        if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
          switch (genFileType) {
            case GenFileType.VIDEO_KLING:
              dispatch(getVideoKling({ id: data.id, type: typeCreateVideo }))
                .unwrap()
                .then((res) => {
                  if (res.data && res.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
                    isLoadingCreateImage.setFalse();
                    isDisabledForm.setFalse();
                    // clearInterval(intervalStep);
                    handleClearInterval();
                  }
                });
              break;

            case GenFileType.VIDEO_RUNWAY:
              dispatch(getVideoRunway({ id: data.id }))
                .unwrap()
                .then((res) => {
                  if (res.data && res.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
                    isLoadingCreateImage.setFalse();
                    isDisabledForm.setFalse();
                    // clearInterval(intervalStep);
                    handleClearInterval();
                  }
                });
              break;

            case GenFileType.VIDEO_HAILUO:
              dispatch(getVideoHailuo({ id: data.id }))
                .unwrap()
                .then((res) => {
                  if (res.data && res.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
                    isLoadingCreateImage.setFalse();
                    isDisabledForm.setFalse();
                    // clearInterval(intervalStep);
                    handleClearInterval();
                  }
                });
              break;

            default:
              break;
          }

          if (!isLoadingCreateImage.value) {
            isLoadingCreateImage.setTrue();
          }
        } else {
          if (isLoadingCreateImage.value) {
            isLoadingCreateImage.setFalse();
          }
          // clearInterval(intervalStep);
          handleClearInterval();
        }
      }, 3000);
    }
  };

  const handleCreateVideo = async (): Promise<void> => {
    try {
      if (isDrawerTaskCreateImageOpen.value) {
        isDrawerTaskCreateImageOpen.setFalse();
      }

      const values = await formCreateImage.validateFields();

      switch (genFileType) {
        case GenFileType.VIDEO_KLING:
          if (typeCreateVideo === TypeCreateVideo.ImageToVideo && !mediaUrl) {
            message.error(t('text_not_uploaded_photos'));
            return;
          }

          isDisabledForm.setTrue();
          dispatch(
            generateImageToVideoKling({
              ...values,
              type: typeCreateVideo,
              imageUrl: typeCreateVideo === TypeCreateVideo.ImageToVideo && mediaUrl ? mediaUrl : null,
            }),
          )
            .unwrap()
            .then(({ data }) => {
              handleIntervalLoadVideo(data);
            })
            .catch(() => {
              isDisabledForm.setFalse();
            });
          break;

        case GenFileType.VIDEO_RUNWAY:
          if (mediaUrl) {
            isDisabledForm.setTrue();
            dispatch(
              generateImageToVideoRunway({
                ...values,
                imageUrl: mediaUrl,
              }),
            )
              .unwrap()
              .then(({ data }) => {
                handleIntervalLoadVideo(data);
              })
              .catch(() => {
                isDisabledForm.setFalse();
              });
          } else {
            message.error(t('text_not_uploaded_photos'));
          }
          break;

        case GenFileType.VIDEO_HAILUO:
          if (typeCreateVideo === TypeCreateVideo.ImageToVideo && !mediaUrl) {
            message.error(t('text_not_uploaded_photos'));
            return;
          }

          isDisabledForm.setTrue();
          dispatch(
            generateImageToVideoHailuo({
              ...values,
              type: typeCreateVideo,
              imageId:
                typeCreateVideo === TypeCreateVideo.ImageToVideo && responseUploadImage ? responseUploadImage.id : null,
            }),
          )
            .unwrap()
            .then(({ data }) => {
              handleIntervalLoadVideo(data);
            })
            .catch(() => {
              isDisabledForm.setFalse();
            });
          break;

        default:
          break;
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error(error);
      }

      formCreateImage.submit();
    }
  };

  const handleChangeTabs = (keyTab: string): void => {
    if (keyTab === KEY_TABS_HISTORY_CREATE_IMAGE) {
      dispatch(
        getHistoryCreateVideo({
          page: currentPageHistoryCreateVideo.current,
          typeApi: TypeApi.GET_NEW,
          type: genFileType,
        }),
      );
    }
  };

  const handleChangeTabsVideo = (keyTab: string): void => {
    setKeyTab(keyTab);
    if (keyTab === KEY_TABS_IMAGE_TO_VIDEO) {
      setTypeCreateVideo(TypeCreateVideo.ImageToVideo);

      if (genFileType === GenFileType.VIDEO_HAILUO) {
        formCreateImage.setFieldValue('model', MODEL_CREATE_VIDEO.HAILUO_AI.IMAGE_TO_VIDEO.MODEL_I2V_01_Director);
      }
    } else {
      setTypeCreateVideo(TypeCreateVideo.TextToVideo);

      if (genFileType === GenFileType.VIDEO_HAILUO) {
        formCreateImage.setFieldValue('model', MODEL_CREATE_VIDEO.HAILUO_AI.TEXT_TO_VIDEO.MODEL_T2V_01_Director);
      }
    }
  };

  const renderLabelOptionSelectModel = (typeModel: string): ReactNode => {
    return (
      <div className={`flex items-center ${cssModuleClasses['model-select__option']}`}>
        <div className={`w-6 h-6 rounded ${cssModuleClasses['select-option__image']}`}>
          <Image
            src={
              genFileType === GenFileType.VIDEO_KLING
                ? imageKling
                : genFileType === GenFileType.VIDEO_RUNWAY
                ? imageRunway
                : imageHailuo
            }
            alt=""
            className="w-6 h-6 object-cover object-center"
          />
        </div>

        <div className={`ml-2 flex-1 text-sm ${cssModuleClasses['select-option__text']}`}>
          <div className={`font-medium ${cssModuleClasses['text__model']}`}>
            <span>{typeModel}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderModelCreateImage = (): ReactNode => {
    switch (genFileType) {
      case GenFileType.VIDEO_KLING:
        return (
          <Form.Item name="model" initialValue={MODEL_CREATE_VIDEO.KLING_AI.MODEL_KLING_V1}>
            <Select
              className={cssModuleClasses['model-select']}
              options={[
                {
                  value: MODEL_CREATE_VIDEO.KLING_AI.MODEL_KLING_V1,
                  label: renderLabelOptionSelectModel(MODEL_CREATE_VIDEO.KLING_AI.MODEL_KLING_V1),
                },
                {
                  value: MODEL_CREATE_VIDEO.KLING_AI.MODEL_KLING_V1_5,
                  label: renderLabelOptionSelectModel(MODEL_CREATE_VIDEO.KLING_AI.MODEL_KLING_V1_5),
                },
                {
                  value: MODEL_CREATE_VIDEO.KLING_AI.MODEL_KLING_V1_6,
                  label: renderLabelOptionSelectModel(MODEL_CREATE_VIDEO.KLING_AI.MODEL_KLING_V1_6),
                },
              ]}
            />
          </Form.Item>
        );

      case GenFileType.VIDEO_RUNWAY:
        return (
          <Form.Item name="model" initialValue={MODEL_CREATE_VIDEO.RUNWAY.MODEL_GEN3A_TURBO}>
            <Select
              className={cssModuleClasses['model-select']}
              options={[
                {
                  value: MODEL_CREATE_VIDEO.RUNWAY.MODEL_GEN3A_TURBO,
                  label: renderLabelOptionSelectModel(MODEL_CREATE_VIDEO.RUNWAY.MODEL_GEN3A_TURBO),
                },
              ]}
            />
          </Form.Item>
        );

      case GenFileType.VIDEO_HAILUO:
        return (
          <Form.Item
            name="model"
            initialValue={
              typeCreateVideo === TypeCreateVideo.TextToVideo
                ? MODEL_CREATE_VIDEO.HAILUO_AI.TEXT_TO_VIDEO.MODEL_T2V_01_Director
                : MODEL_CREATE_VIDEO.HAILUO_AI.IMAGE_TO_VIDEO.MODEL_I2V_01_Director
            }
          >
            <Select
              className={cssModuleClasses['model-select']}
              options={(() => {
                const models =
                  typeCreateVideo === TypeCreateVideo.TextToVideo
                    ? [
                        MODEL_CREATE_VIDEO.HAILUO_AI.TEXT_TO_VIDEO.MODEL_T2V_01_Director,
                        MODEL_CREATE_VIDEO.HAILUO_AI.TEXT_TO_VIDEO.MODEL_T2V_01,
                      ]
                    : [
                        MODEL_CREATE_VIDEO.HAILUO_AI.IMAGE_TO_VIDEO.MODEL_I2V_01,
                        MODEL_CREATE_VIDEO.HAILUO_AI.IMAGE_TO_VIDEO.MODEL_I2V_01_Director,
                        MODEL_CREATE_VIDEO.HAILUO_AI.IMAGE_TO_VIDEO.MODEL_I2V_01_live,
                      ];

                return models.map((value) => ({
                  value,
                  label: renderLabelOptionSelectModel(value),
                }));
              })()}
            />
          </Form.Item>
        );

      default:
        return <></>;
    }
  };

  const renderItemAspectRatio = (value: string, text_ratio: string): ReactNode => {
    let className: string = '';

    if (!isDisabledForm.value && selectedSizeCreateImage === text_ratio) {
      className = cssModuleClasses['aspect-ratio__item--selected'];
    } else if (isDisabledForm.value) {
      className = cssModuleClasses['aspect-ratio__item--disabled'];
    }

    return (
      <div
        className={`${cssModuleClasses['aspect-ratio__item']} ${className}`.trim()}
        onClick={() => {
          handleSelectSizeCreateImage(text_ratio);
        }}
      >
        <Popover content={value} trigger={['hover']}>
          <div className={cssModuleClasses['item__container']}>
            <div className={cssModuleClasses['item__size-wrap']}>
              <div className={cssModuleClasses['item__size-container']}>
                <div
                  className={`max-h-full max-w-full ${cssModuleClasses['item__size-image']}`}
                  style={{
                    aspectRatio: `${value.split('x')[0]}/${value.split('x')[1]}`,
                  }}
                ></div>
              </div>
            </div>
            <div className={cssModuleClasses['item__size-text']}>
              <div className={cssModuleClasses['size-text__value']}>
                <span>{text_ratio}</span>
              </div>
            </div>
          </div>
        </Popover>
      </div>
    );
  };

  const renderFormSelectSizeCreateVideo = (): ReactNode => {
    switch (genFileType) {
      case GenFileType.VIDEO_KLING:
        return (
          <>
            <div className={`overflow-hidden flex w-full flex-wrap ${cssModuleClasses['aspect-ratio__list']}`}>
              {SIZE_CREATE_VIDEO.RATIO_KLING.map(({ value, text_ratio }, index) => (
                <Fragment key={value + index}>{renderItemAspectRatio(value, text_ratio)}</Fragment>
              ))}
            </div>

            <Form.Item name="ratio" className="hidden">
              <Radio.Group>
                {SIZE_CREATE_VIDEO.RATIO_KLING.map(({ value, text_ratio }, index) => (
                  <Radio key={value + index} value={text_ratio}>
                    {text_ratio}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </>
        );

      case GenFileType.VIDEO_RUNWAY:
        return (
          <>
            <div className={`overflow-hidden flex w-full flex-wrap ${cssModuleClasses['aspect-ratio__list']}`}>
              {SIZE_CREATE_VIDEO.RATIO_RUNWAY.map(({ value, text_ratio }, index) => (
                <Fragment key={value + index}>{renderItemAspectRatio(value, text_ratio)}</Fragment>
              ))}
            </div>

            <Form.Item name="ratio" className="hidden">
              <Radio.Group>
                {SIZE_CREATE_VIDEO.RATIO_RUNWAY.map(({ value, text_ratio }, index) => (
                  <Radio key={value + index} value={text_ratio}>
                    {text_ratio}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </>
        );

      default:
        return <></>;
    }
  };

  const handleShowVideo = (url: string) => {
    isShowVideo.setTrue();
    setUrlVideo(url);
  };

  const handleCloseModal = () => {
    isShowVideo.setFalse();
    setUrlVideo(undefined);
  };

  const renderDisplayItemImage = (url: string, thumb: string, width: number, height: number): ReactNode => {
    return (
      <div className={cssModuleClasses['history-create-image__item']}>
        <div className={cssModuleClasses['item__image']}>
          <ImageAntd src={thumb} alt="" style={{ aspectRatio: `${width} / ${height}` }} className="object-cover" />
          <div className={cssModuleClasses['icon-play']} onClick={() => handleShowVideo(url)}>
            <FontAwesomeIcon icon={faPlay} className="text-white" />
          </div>
        </div>
      </div>
    );
  };

  const handleSelectHint = (description: string) => {
    formCreateImage.setFieldValue('prompt', description);
  };

  const handleUploadImage = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (file) {
      dispatch(uploadImage({ file }));
    }
  };

  const handleSelectImage = (data: HintsImageRes) => {
    formCreateImage.setFieldValue('prompt', data.prompt);
    dispatch(updateMediaUrl({ url: data.firstFrameURL }));
  };

  const handleRemoveImage = () => {
    dispatch(deleteFileUpload(undefined));
  };

  const renderTaskCreateImage = (): ReactNode => {
    return (
      <div className={`h-fit lg:h-full overflow-hidden ${cssModuleClasses['create-image__task']}`}>
        <div className={`h-full overflow-hidden flex flex-col ${cssModuleClasses['task__wrap']}`}>
          <div className={`flex-1 overflow-hidden ${cssModuleClasses['task__body']}`}>
            <div className="h-full overflow-hidden">
              <div className={clsx('h-full flex flex-col', cssModuleClasses['task__tabs'])}>
                {genFileType === GenFileType.VIDEO_KLING || genFileType === GenFileType.VIDEO_HAILUO ? (
                  <>
                    <div className="flex gap-2 items-center">
                      <div className="w-8 h-8 rounded-full overflow-hidden">
                        <Image
                          src={genFileType === GenFileType.VIDEO_HAILUO ? imageHailuo : imageKling}
                          alt=""
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <div className="font-medium">
                        <span>{genFileType === GenFileType.VIDEO_HAILUO ? 'Hailuo AI' : 'Kling AI'}</span>
                      </div>
                    </div>
                    <Tabs
                      onChange={handleChangeTabsVideo}
                      activeKey={keyTab}
                      items={[
                        {
                          key: KEY_TABS_TEXT_TO_VIDEO,
                          label: t('text_text_to_video'),
                          disabled:
                            typeCreateVideo === TypeCreateVideo.ImageToVideo
                              ? isLoadingCreateImage.value || pendingGenerateVideoKling
                              : false,
                        },
                        {
                          key: KEY_TABS_IMAGE_TO_VIDEO,
                          label: t('text_image_to_video'),
                          disabled:
                            typeCreateVideo === TypeCreateVideo.TextToVideo
                              ? isLoadingCreateImage.value || pendingGenerateVideoKling
                              : false,
                        },
                      ]}
                    />
                  </>
                ) : (
                  <div className="flex gap-2 items-center mb-4">
                    <div className="w-8 h-8 rounded-full overflow-hidden">
                      <Image src={imageRunway} alt="" className="w-full h-full object-cover object-center" />
                    </div>
                    <div className="font-medium">
                      <span>Runway</span>
                    </div>
                  </div>
                )}

                <div
                  className={`flex-1 flex flex-col gap-y-3 overflow-hidden justify-between ${cssModuleClasses['task__tabs-content']}`}
                >
                  <Form
                    form={formCreateImage}
                    className={cssModuleClasses['create-image__form']}
                    disabled={isDisabledForm.value}
                  >
                    <div className={cssModuleClasses['form-create-image__wrap']}>
                      <div className={cssModuleClasses['form__content-textarea']}>
                        {(genFileType === GenFileType.VIDEO_RUNWAY ||
                          typeCreateVideo === TypeCreateVideo.ImageToVideo) && (
                          <>
                            <div className="font-medium mb-2">JPG / PNG files</div>
                            <div
                              className={clsx(
                                'transition-colors rounded border border-dashed border-green-400 min-h-32 relative mb-4',
                                isDisabledForm.value && 'pointer-events-none',
                              )}
                            >
                              <label htmlFor="file-input" className="cursor-pointer absolute w-full h-full "></label>
                              <input
                                id="file-input"
                                type="file"
                                accept="image/jpeg, image/png"
                                className={cssModuleClasses['hidden-input-upload']}
                                onChange={handleUploadImage}
                              />
                              <div className="text-center flex flex-col items-center justify-center min-h-32 h-full hover:bg-green-50 rounded-lg cursor-pointer">
                                {pendingUploadImage ? (
                                  <Spin />
                                ) : mediaUrl ? (
                                  <div className="flex py-1 relative">
                                    <Image src={mediaUrl} width={100} height={100} alt="" unoptimized />
                                    <div className={`${cssModuleClasses['close-icon']}`} onClick={handleRemoveImage}>
                                      <Image src={closeIcon} alt="" width={20} height={20} />
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div>
                                      <span className="text-primary text-sm font-bold">
                                        {t('text_click_upload')}&nbsp;
                                      </span>
                                      <span className="text-sm text-[#6f6e6e]">{t('text_or_drag_drop')}</span>
                                    </div>
                                    <div className="text-xs text-[#6f6e6e]">
                                      <span>{t('text_remove_background')}</span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>

                            {genFileType !== GenFileType.VIDEO_HAILUO && (
                              <div className="flex gap-1 items-center">
                                {t('text_hints')}:
                                {itemHintsJson.itemHintsImageToVideo.map((item, index) => (
                                  <Image
                                    key={index}
                                    src={item.firstFrameURL}
                                    alt=""
                                    width={52}
                                    height={52}
                                    className="rounded object-cover cursor-pointer"
                                    onClick={() => handleSelectImage(item)}
                                  />
                                ))}
                              </div>
                            )}
                          </>
                        )}

                        <div className="mt-4 mb-2 gap-2 font-medium flex items-center">
                          <Image src={iconEnvondd} alt="" />
                          {t('text_prompt')}
                        </div>
                        <Form.Item
                          name="prompt"
                          rules={[
                            {
                              required: true,
                              whitespace: true,
                              message: t('text_please_enter_a_text_description_of_the_desired_image'),
                            },
                          ]}
                        >
                          <Input.TextArea
                            autoSize={{
                              maxRows: 6,
                              minRows: 6,
                            }}
                            placeholder={t('text_placeholder_prompt')}
                            maxLength={900}
                            showCount
                          />
                        </Form.Item>

                        <div className="flex items-center gap-1">
                          {t('text_hints')}:
                          {itemHintsJson.itemHintsTextToVideo.map((item, index) => (
                            <div
                              key={index}
                              className={clsx(
                                'bg-green-200 rounded font-medium text-black p-1 cursor-pointer',
                                isDisabledForm.value && 'pointer-events-none',
                              )}
                              onClick={() => handleSelectHint(item.description)}
                            >
                              {item.title}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className={`mt-4 ${cssModuleClasses['form__image-type']}`}>
                        <div className={cssModuleClasses['image-type__heading']}>
                          <div className={cssModuleClasses['image-type__title']}>
                            <Image src={iconSettings} alt="" />
                            <span>{t('text_settings')}</span>
                          </div>
                        </div>

                        <div className={cssModuleClasses['form__quantity']}>
                          {genFileType === GenFileType.VIDEO_KLING && (
                            <>
                              <div className={`font-medium mb-1 ${cssModuleClasses['quantity__title']}`}>
                                <span>{t('text_creativity')}</span>
                              </div>

                              <div className="flex items-center gap-2">
                                <Form.Item
                                  name="cfgScale"
                                  initialValue={0.5}
                                  className="flex-1"
                                  style={{ marginBottom: 0, paddingLeft: 4 }}
                                >
                                  <Slider min={0} max={1} step={0.05} />
                                </Form.Item>
                                <div>{t('text_relevance')}</div>
                              </div>

                              <div className={`font-medium mb-1 ${cssModuleClasses['quantity__title']}`}>
                                <span>{t('text_mode')}</span>
                              </div>

                              <Form.Item
                                name="mode"
                                initialValue={convertModeVideoFromValueToText(ModeVideo.StandardMode)}
                              >
                                <Radio.Group>
                                  {Object.values(ModeVideo).map(
                                    (value, index) =>
                                      typeof value === 'number' && (
                                        <Radio key={value + index} value={convertModeVideoFromValueToText(value)}>
                                          {t(convertModeVideoFromValueToName(value))}
                                        </Radio>
                                      ),
                                  )}
                                </Radio.Group>
                              </Form.Item>
                            </>
                          )}

                          {genFileType !== GenFileType.VIDEO_HAILUO && (
                            <>
                              <div className={`font-medium mb-1 ${cssModuleClasses['quantity__title']}`}>
                                <span>{t('text_duration')}</span>
                              </div>

                              <Form.Item name="duration" initialValue={ModeDuration.Five}>
                                <Radio.Group>
                                  {Object.values(ModeDuration).map(
                                    (value, index) =>
                                      typeof value === 'number' && (
                                        <Radio key={value + index} value={value}>
                                          {value}s
                                        </Radio>
                                      ),
                                  )}
                                </Radio.Group>
                              </Form.Item>
                            </>
                          )}
                        </div>

                        <div className={clsx(cssModuleClasses['image-type__body'], 'mb-4')}>
                          <div className={cssModuleClasses['image-type__model']}>
                            <div className={`font-medium ${cssModuleClasses['model__title']}`}>
                              <span>{t('text_model')}</span>
                            </div>

                            <div className={cssModuleClasses['model__body']}>{renderModelCreateImage()}</div>
                          </div>

                          {genFileType !== GenFileType.VIDEO_HAILUO &&
                            typeCreateVideo !== TypeCreateVideo.ImageToVideo && (
                              <div className={cssModuleClasses['image-type__aspect-ratio']}>
                                <div className={cssModuleClasses['aspect-ratio__title']}>
                                  <span>{t('text_aspect_ratio')}</span>
                                </div>

                                <div className={cssModuleClasses['aspect-ratio__body']}>
                                  {renderFormSelectSizeCreateVideo()}
                                </div>
                              </div>
                            )}
                        </div>

                        {genFileType === GenFileType.VIDEO_KLING && (
                          <div className={cssModuleClasses['form__content-textarea']}>
                            <div className="mb-2 font-medium flex items-center gap-2">
                              <Image src={iconNegativePrompt} alt="" />
                              {t('text_negative_prompt')}
                            </div>
                            <Form.Item name="negativePrompt">
                              <Input.TextArea
                                autoSize={{
                                  maxRows: 6,
                                  minRows: 6,
                                }}
                                placeholder={t('text_placeholder_negative_prompt')}
                                maxLength={900}
                                showCount
                              />
                            </Form.Item>
                          </div>
                        )}
                      </div>
                    </div>
                  </Form>

                  <Button
                    type="primary"
                    block
                    onClick={handleCreateVideo}
                    loading={isLoadingCreateImage.value || pendingGenerateVideoKling}
                  >
                    {t('text_create_video')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const responseCreateImage = useMemo((): GeneratePromptVideoKlingRes | undefined => {
    switch (genFileType) {
      case GenFileType.VIDEO_KLING:
        return responseGenerateImageToVideoKling;

      case GenFileType.VIDEO_RUNWAY:
        return responseGenerateVideoRunway;

      case GenFileType.VIDEO_HAILUO:
        return responseGenerateVideoHailuo;

      default:
        return undefined;
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseGenerateImageToVideoKling, responseGenerateVideoRunway, responseGenerateVideoHailuo]);

  useEffectOnce((): ReturnType<EffectCallback> => {
    handleGetSelectedDefautlSizeCreateImage();

    return (): void => {
      handleClearInterval();
      dispatch(deleteFileUpload(undefined));
      dispatch(resetResponseGeneratePromptToImageWithDallE(undefined));
      dispatch(recreateVideo(undefined));
    };
  });

  useEffect(() => {
    if (resRecreateVideo) {
      formCreateImage.setFieldsValue(resRecreateVideo);
      if (resRecreateVideo.imageUrl) {
        setKeyTab(KEY_TABS_IMAGE_TO_VIDEO);
        setTypeCreateVideo(TypeCreateVideo.ImageToVideo);
        dispatch(updateMediaUrl({ url: resRecreateVideo.imageUrl }));
      } else {
        setKeyTab(KEY_TABS_TEXT_TO_VIDEO);
        setTypeCreateVideo(TypeCreateVideo.TextToVideo);
      }
    }
  }, [resRecreateVideo]);

  return (
    <div
      className={`w-full h-full flex overflow-x-hidden overflow-y-auto relative ${cssModuleClasses['create-image__wrap']}`}
    >
      <div className={`flex-1 w-full h-full flex flex-col lg:flex-row ${cssModuleClasses['create-image__container']}`}>
        <div
          className={`flex justify-end items-center lg:hidden absolute top-3 right-4 bg-primary text-white p-1 rounded overflow-hidden cursor-pointer ${cssModuleClasses['create-image__icon-bar']}`}
        >
          <FontAwesomeIcon icon={faPlus} onClick={isDrawerTaskCreateImageOpen.setTrue} className="text-xl" />
        </div>

        {screenWidth < 1024 ? (
          <Drawer open={isDrawerTaskCreateImageOpen.value} onClose={isDrawerTaskCreateImageOpen.setFalse}>
            {renderTaskCreateImage()}
          </Drawer>
        ) : (
          renderTaskCreateImage()
        )}

        <div className={`flex-1 lg:h-full overflow-hidden ${cssModuleClasses['create-image__body']}`}>
          <div
            className={`overflow-hidden h-full relative px-3 lg:px-0 ${cssModuleClasses['create-image__tabs-wrap']}`}
          >
            {/* {responseCreateImage && isDisabledForm.value && !isPendingCreateImage && !isLoadingCreateImage.value && (
              <div className={`absolute hidden lg:block right-1 ${cssModuleClasses['create-image__create-new-image']}`}>
                <Button type="primary" icon={<FontAwesomeIcon icon={faPlus} />} onClick={handleClickBtnCreateNewImage}>
                  {t('text_create_new_image')}
                </Button>
              </div>
            )} */}

            <Tabs
              className={cssModuleClasses['create-image__tabs']}
              onChange={handleChangeTabs}
              items={[
                {
                  key: KEY_TABS_CREATE_IMAGE,
                  label: t('text_create_video'),
                  children: (
                    <div className={`w-full h-full ${cssModuleClasses['tabs-content__wrap']}`}>
                      <div className={cssModuleClasses['tabs-content__container']}>
                        {pendingGenerateVideoKling || isLoadingCreateImage.value ? (
                          <div className="w-full h-full flex justify-center items-center">
                            <Spin spinning />
                          </div>
                        ) : (
                          <>
                            {responseCreateImage ? (
                              <div className={cssModuleClasses['history-create-image__wrap']}>
                                <div className={cssModuleClasses['history-create-image__container']}>
                                  <div className={cssModuleClasses['history-create-image__list']}>
                                    {getImageUrlFromPathFile(responseCreateImage.pathFile)?.map(
                                      ({ url, thumb }, index) => (
                                        <Fragment key={url + index}>
                                          {renderDisplayItemImage(
                                            url,
                                            thumb,
                                            responseCreateImage.width,
                                            responseCreateImage.height,
                                          )}
                                        </Fragment>
                                      ),
                                    )}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="w-full h-full flex justify-center items-center">
                                <div className="flex flex-col items-center">
                                  <div className="w-10 h-10 lg:w-32 lg:h-32">
                                    <Image src={imagePicture} alt="" className="w-full h-full object-cover" />
                                  </div>

                                  <div className="text-sm opacity-80 font-medium mt-2">
                                    <span>{t('text_the_created_video_will_be_displayed_here')}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ),
                },
                {
                  key: KEY_TABS_HISTORY_CREATE_IMAGE,
                  label: t('text_history'),
                  children: (
                    <div className={`w-full h-full ${cssModuleClasses['tabs-content__wrap']}`}>
                      <div className={cssModuleClasses['tabs-content__container']}>
                        {pendingGenerateVideoKling ? (
                          <div className="w-full h-full flex justify-center items-center">
                            <Spin spinning />
                          </div>
                        ) : (
                          <div className={`w-full h-full ${cssModuleClasses['history-create-image__wrap']}`}>
                            <div className={`w-full h-full ${cssModuleClasses['history-create-image__container']}`}>
                              {responseGetHistoryVideo &&
                              responseGetHistoryVideo.items &&
                              responseGetHistoryVideo.items.length > 0 ? (
                                <div className={cssModuleClasses['history-create-image__list']}>
                                  {responseGetHistoryVideo.items?.map(({ id, pathFile, width, height }) => (
                                    <Fragment key={id}>
                                      {pathFile &&
                                        getImageUrlFromPathFile(pathFile)?.map(({ url, thumb }, index) => (
                                          <Fragment key={url + index}>
                                            {renderDisplayItemImage(url, thumb, width, height)}
                                          </Fragment>
                                        ))}
                                    </Fragment>
                                  ))}
                                </div>
                              ) : (
                                <div className="w-full h-full flex justify-center items-center">
                                  <div className="flex flex-col items-center">
                                    <div className="w-10 h-10 lg:w-32 lg:h-32">
                                      <Image src={imagePicture} alt="" className="w-full h-full object-cover" />
                                    </div>

                                    <div className="text-sm opacity-80 font-medium mt-2">
                                      <span>{t('text_history_created_videos_will_be_displayed_here')}</span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ),
                  disabled: isLoadingCreateImage.value || pendingGenerateVideoKling,
                },
              ]}
              destroyInactiveTabPane
            />
          </div>
        </div>
      </div>

      <ModalShowVideo open={isShowVideo.value} onCancel={handleCloseModal} url={urlVideo} />
    </div>
  );
};

export default CreateImage;
