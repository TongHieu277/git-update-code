'use client';

import type { SelectProps, UploadFile, UploadProps } from 'antd';
import type { EffectCallback, FC, ReactNode } from 'react';

import type { GeneratePromptToImageLeonardoRes } from '@/types/api/create-image';
import type { CreaterImageProps } from '@/types/components';

import CopyImg from '@/assets/images/Copy.png';
import EditImg from '@/assets/images/Edit.png';
import SwitchArrow from '@/assets/images/arrow-switch-horizontal.png';
import SendButton from '@/assets/images/send.png';
import { faArrowLeft, faEllipsis, faPenAlt, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { CircularProgress } from '@mui/material';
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
  Button,
  Drawer,
  Dropdown,
  Form,
  Image as ImageAntd,
  Input,
  Radio,
  Select,
  Space,
  Spin,
  Tabs,
  Upload,
} from 'antd';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useBoolean } from 'usehooks-ts';

import {
  createImageSelector,
  generatePromptImageToImage,
  generatePromptToImage,
  // generatePromptToImageLeonardo,
  // generatePromptToImageWithDallE,
  // generatePromptToImageWithGPT,
  getHistoryCreateImage,
  getImageById,
  getModelGenerateImageWithLeonardo,
  resetResponseGeneratePromptToImageWithDallE,
  resetResponseGeneratePromptToImageWithGPT,
  resetResponseGeneratePromptToImageWithLeonardo,
} from '@/api/create-image';
import { ChatSource, convertImageStatusFromValueToName, GenFileType, ImageStatus, TypeApi } from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce, useResize } from '@/hooks';
import { getImageUrlFromPathFile } from './action';
import {
  KEY_TABS_CREATE_IMAGE,
  KEY_TABS_HISTORY_CREATE_IMAGE,
  MODEL_CREATE_IMAGE,
  SIZE_CREATE_IMAGE,
} from './constant';

// import { ShowHideNoteMission } from '@/components/ShowHideNoteMisson';

import imageCanvaDallE from '@/assets/images/img_canva.001b8061.png';
// import imageLeonardo from '@/assets/images/img_leonardo.9d67810f.png';
import imageLogoFlux from '@/assets/images/Flux.1_webp.png';
import imageLogoGpt from '@/assets/images/logoGpt.gif';
import imagePicture from '@/assets/images/picture.png';

import { createNewChat, createNewConversationV2 } from '@/api/chat';
import { discoverSelector } from '@/api/discover';
import { KEY_CAKEAI_CHAT } from '@/config/constants';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { Link } from '@/i18n/routing';
import { tripleDESEncryptText } from '@/utils';
import { PlusOutlined } from '@ant-design/icons';
import TextArea from 'antd/es/input/TextArea';
import clsx from 'clsx';
import { createHash } from 'crypto';
import dayjs from 'dayjs';
import { useRouter } from 'nextjs-toploader/app';
import process from 'process';
import ReactMarkdown from 'react-markdown';
import io, { Socket } from 'socket.io-client';
import { HistoryConversationRef } from '../ChatWithAssistant/components/HistoryConversation/HistoryConversation';
import cssModuleClasses from './CreateImage.module.scss';

interface ChatMessage {
  id: number;
  content: string;
  role: 'USER' | 'ASSISTANT';
  createdAt: string;
  mediaUrl?: string;
}

const promptModel = {
  model: 'gpt-4o-mini',
  promptId: Number(process.env.NEXT_PUBLIC_AGENT_ID_CREATE_PROMPT_IMAGE),
};

const CreateImage: FC<CreaterImageProps> = ({ genFileType }) => {
  const t = useTranslations('CreateImagePage');
  const [formCreateImage] = Form.useForm();
  const nextRouter = useRouter();

  const dispatch = useAppDispatch();

  const { screenWidth } = useResize();

  const {
    // pendingGetModelGenerateImageWithLeonardo,
    pendingGeneratePromptImageToImage,
    pendingGetHistoryCreateImage,
    // responseGeneratePromptToImageWithLeonardo,
    responseGeneratePromptImageToImage,
    // responseGeneratePromptToImageWithDallE,
    responseHistoryCreateImage,
    responseModelGenerateImageWithLeonardo,
    // responseGeneratePromptToImageWithGPT,
    responseGetChildImage,
    responseGeneratePromptToImage,
  } = useAppSelector(createImageSelector);
  const { resRecreateImage } = useAppSelector(discoverSelector);

  const [typeModelCreateImage, setTypeModelCreateImage] = useState<string | undefined>(undefined);
  const [selectedSizeCreateImage, setSelectedSizeCreateImage] = useState<string | undefined>(undefined);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const currentPageHistoryCreateImage = useRef<number>(0);
  const isDisabledForm = useBoolean(false);
  const isLoadingCreateImage = useBoolean(false);
  const isDrawerTaskCreateImageOpen = useBoolean(false);
  const timerIntervalId = useRef<ReturnType<typeof setInterval>>(null);
  const [selectedNumberImage, setSelectedNumberImage] = useState<number>(1);

  const socketIORef = useRef<Socket | null>(null);
  const chatWithAssistantId = useRef<number | null>(null);
  const valueAssistantTyping = useRef<string | undefined>(undefined);
  const historyConverstionRef = useRef<HistoryConversationRef>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);
  const [isSendDisabled, setIsSendDisabled] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [textValue, setTextValue] = useState<string>('');

  const [selectedGroup, setSelectedGroup] = useState<string | undefined>('LEONARDO');

  const [keyTabs, setKeyTabs] = useState<string>('text_to_img');

  const handleChangeFileImage: UploadProps['onChange'] = (info): void => {
    if (info.fileList.length > 0) {
      const newFileList = [...info.fileList];
      setFileList(newFileList);
    } else {
      formCreateImage.setFieldValue('fileImageId', undefined);
    }
  };

  const handleRemoveFile = (file: UploadFile) => {
    setFileList((prev) => prev.filter((item) => item.uid !== file.uid));
  };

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

  const handleGetModelCreateImage = (): void => {
    switch (genFileType) {
      case GenFileType.DALL_E:
        setTypeModelCreateImage(MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2);
        break;

      case GenFileType.GPT_IMAGE:
        setTypeModelCreateImage(MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1);
        break;

      case GenFileType.LEONARDO:
        dispatch(getModelGenerateImageWithLeonardo())
          .unwrap()
          .then(({ data }) => {
            if (data && data.length > 0) {
              formCreateImage.setFieldValue('modelId', data[0].id);
              setTypeModelCreateImage(MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2);
            }
          });
        break;

      default:
        break;
    }
  };

  const handleGetSelectedDefautlSizeCreateImage = (): void => {
    switch (genFileType) {
      case GenFileType.DALL_E:
        setSelectedSizeCreateImage(SIZE_CREATE_IMAGE.DALL_E[0].value);
        break;

      case GenFileType.GPT_IMAGE:
        setSelectedSizeCreateImage(SIZE_CREATE_IMAGE.GPT_IMAGE[0].value);
        break;

      case GenFileType.LEONARDO:
        formCreateImage.setFieldValue('size', SIZE_CREATE_IMAGE.LEONARDO[0]);
        setSelectedSizeCreateImage(SIZE_CREATE_IMAGE.LEONARDO[0]);
        break;

      default:
        break;
    }
  };

  const handleChangeModelCreateImage = (valueModel: string): void => {
    // Determine the group based on the selected value
    let selectedGroup: string | undefined;
    if (
      valueModel === MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2 ||
      valueModel === MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_3
    ) {
      selectedGroup = 'DALL_E';
    } else if (valueModel === MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1) {
      selectedGroup = 'GPT_IMAGE';
    } else if (responseModelGenerateImageWithLeonardo?.data?.some((item) => item.id === valueModel)) {
      selectedGroup = 'LEONARDO';
    } else if (valueModel === MODEL_CREATE_IMAGE.FLUX_KONTEXT.FLUX_1_KONTEXT) {
      selectedGroup = 'FLUX_KONTEXT';
    }

    setSelectedGroup(selectedGroup);
    // Log the selected group

    if (selectedSizeCreateImage) {
      switch (genFileType) {
        case GenFileType.DALL_E:
          // Mỗi khi thay đổi Modal thì reset số lượng ảnh về 1.
          formCreateImage.setFieldValue('n', 1);

          const findSizeCreateImageDallE = SIZE_CREATE_IMAGE.DALL_E.find(
            ({ value }) => value === selectedSizeCreateImage,
          );

          if (findSizeCreateImageDallE && !findSizeCreateImageDallE.model.includes(valueModel)) {
            const findNewSizeCreateImage = SIZE_CREATE_IMAGE.DALL_E.find(({ model }) => model.includes(valueModel));

            if (findNewSizeCreateImage) {
              formCreateImage.setFieldValue('size', findNewSizeCreateImage.value);
              setSelectedSizeCreateImage(findNewSizeCreateImage.value);
            }
          }
          break;

        case GenFileType.GPT_IMAGE:
          formCreateImage.setFieldValue('n', 1);

          const findSizeCreateImageGPT = SIZE_CREATE_IMAGE.GPT_IMAGE.find(
            ({ value }) => value === selectedSizeCreateImage,
          );

          if (findSizeCreateImageGPT && !findSizeCreateImageGPT.model.includes(valueModel)) {
            const findNewSizeCreateImageGPT = SIZE_CREATE_IMAGE.GPT_IMAGE.find(({ model }) =>
              model.includes(valueModel),
            );

            if (findNewSizeCreateImageGPT) {
              formCreateImage.setFieldValue('size', findNewSizeCreateImageGPT.value);
              setSelectedSizeCreateImage(findNewSizeCreateImageGPT.value);
            }
          }
          break;

        case GenFileType.LEONARDO:
          const findSizeCreateImageLeonardo = SIZE_CREATE_IMAGE.LEONARDO.find(
            (value) => value === selectedSizeCreateImage,
          );

          if (findSizeCreateImageLeonardo) {
            formCreateImage.setFieldValue('size', findSizeCreateImageLeonardo);
            setSelectedSizeCreateImage(findSizeCreateImageLeonardo);
          }
          break;

        default:
          break;
      }
    }
    setTypeModelCreateImage(valueModel);
    console.log(valueModel);
  };

  const handleSelectSizeCreateImage = (value: string): void => {
    formCreateImage.setFieldValue('size', value);
    setSelectedSizeCreateImage(value);
  };

  const handleIntervalLoadImage = (data?: GeneratePromptToImageLeonardoRes): void => {
    if (data && data.id) {
      if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        isLoadingCreateImage.setTrue();
      }

      timerIntervalId.current = setInterval((): void => {
        if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
          dispatch(getImageById({ id: data.id }))
            .unwrap()
            .then((res) => {
              if (res.data && res.data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
                isLoadingCreateImage.setFalse();
                isDisabledForm.setFalse();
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
          isDisabledForm.setFalse();
          handleClearInterval();
        }
      }, 1500);
    }
  };

  const handleCreateImage = async (): Promise<void> => {
    try {
      if (isDrawerTaskCreateImageOpen.value) {
        isDrawerTaskCreateImageOpen.setFalse();
      }

      const values = await formCreateImage.validateFields();

      const payload = {
        ...(keyTabs === 'text_to_img' ? { n: Number(values['n']) } : { n: 1 }),
        ...(keyTabs === 'text_to_img' ? { width: Number(values['size'].split('x')[0]) } : { width: 1024 }),
        ...(keyTabs === 'text_to_img' ? { height: Number(values['size'].split('x')[1]) } : { height: 1024 }),
        model: values['modelId'],
        prompt: values['prompt']?.trim(),
        promptVi: values['prompt']?.trim(),
      };

      isDisabledForm.setTrue();
      if (keyTabs === 'text_to_img') {
        dispatch(
          generatePromptToImage({
            ...payload,
            // modelId: values['modelId'],
            model: responseModelGenerateImageWithLeonardo?.data?.find(({ id }) => id === values['modelId'])?.name,
            source: GenFileType[selectedGroup as keyof typeof GenFileType],
            // files: fileList,
          }),
        )
          .unwrap()
          .then(({ data }) => {
            isDisabledForm.setTrue();
            handleIntervalLoadImage(data);
          })
          .catch(() => {
            isDisabledForm.setFalse();
          });
      } else {
        // console.log(responseModelGenerateImageWithLeonardo);
        dispatch(
          generatePromptImageToImage({
            ...payload,
            modelId: values['modelId'],
            // model: responseModelGenerateImageWithLeonardo?.data?.find(({ id }) => id === values['modelId'])?.name,
            source: GenFileType[selectedGroup as keyof typeof GenFileType],
            file: fileList,
          }),
        )
          .unwrap()
          .then(({ data }) => {
            isDisabledForm.setTrue();
            handleIntervalLoadImage(data);
          })
          .catch(() => {
            isDisabledForm.setFalse();
          });
      }

      //     break;

      //   default:
      //     break;
      // }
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
        getHistoryCreateImage({
          page: currentPageHistoryCreateImage.current,
          typeApi: TypeApi.GET_NEW,
          type: genFileType,
        }),
      );
    }
  };

  const handleClickBtnCreateNewImage = (): void => {
    formCreateImage.setFieldsValue({
      prompt: undefined,
      n: 1,
    });

    switch (selectedGroup) {
      case 'DALL_E':
        dispatch(resetResponseGeneratePromptToImageWithDallE(undefined));
        formCreateImage.setFieldsValue({
          size: SIZE_CREATE_IMAGE.DALL_E[0].value,
          model: MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2,
        });
        break;

      case 'GPT_IMAGE':
        dispatch(resetResponseGeneratePromptToImageWithGPT(undefined));
        formCreateImage.setFieldsValue({
          size: SIZE_CREATE_IMAGE.GPT_IMAGE[0].value,
          model: MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1,
        });
        break;

      case 'LEONARDO':
        dispatch(resetResponseGeneratePromptToImageWithLeonardo(undefined));

        formCreateImage.setFieldValue('size', SIZE_CREATE_IMAGE.LEONARDO[0]);

        if (
          responseModelGenerateImageWithLeonardo &&
          responseModelGenerateImageWithLeonardo.data &&
          responseModelGenerateImageWithLeonardo.data.length > 0
        ) {
          formCreateImage.setFieldsValue({
            model: responseModelGenerateImageWithLeonardo.data[0].name,
            modelId: responseModelGenerateImageWithLeonardo.data[0].id,
          });
        }
        break;

      default:
        break;
    }

    setSelectedSizeCreateImage(SIZE_CREATE_IMAGE.DALL_E[0].value);
    isDisabledForm.setFalse();
  };

  const handleEditImage = (): void => {
    isDisabledForm.setFalse();
  };

  const renderLabelOptionSelectModel = (typeModel: string): ReactNode => {
    return (
      <div className={`flex items-center ${cssModuleClasses['model-select__option']}`}>
        <div className={`w-8 h-8 rounded ${cssModuleClasses['select-option__image']}`}>
          <Image src={imageCanvaDallE} alt="" width={32} height={32} className="object-cover object-center" />
        </div>

        <div className={`ml-2 flex-1 text-sm ${cssModuleClasses['select-option__text']}`}>
          <div className={`font-medium ${cssModuleClasses['text__model']}`}>
            <span>{typeModel}</span>
          </div>
          <div className={`text-xs opacity-80 ${cssModuleClasses['text__description']}`}>
            <span>{t('text_the_model_to_use_for_image_generation')}</span>
          </div>
        </div>
      </div>
    );
  };

  const modelOptions = [
    ...(keyTabs === 'text_to_img'
      ? [
          {
            label: <span>DALL-E</span>,
            options: [
              {
                value: MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2,
                label: renderLabelOptionSelectModel(MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2),
              },
              {
                value: MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_3,
                label: renderLabelOptionSelectModel(MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_3),
              },
            ],
          },
        ]
      : []),
    ...(keyTabs === 'img_to_img'
      ? [
          {
            label: <span>Chat-GPT</span>,
            options: [
              {
                value: MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1,
                label: (
                  <div className="flex gap-2 items-center">
                    <Image src={imageLogoGpt} alt="" width={30} height={20} className="w-8 h-8 object-cover" />
                    <span>{MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1}</span>
                  </div>
                ),
              },
            ],
          },
        ]
      : []),

    ...(keyTabs === 'edit_img'
      ? [
          {
            label: <span>Flux</span>,
            options: [
              {
                value: MODEL_CREATE_IMAGE.FLUX_KONTEXT.FLUX_1_KONTEXT,
                label: (
                  <div className="flex gap-2 items-center">
                    <Image src={imageLogoFlux} alt="" width={30} height={20} className="w-8 h-8 object-cover" />
                    <span>{MODEL_CREATE_IMAGE.FLUX_KONTEXT.FLUX_1_KONTEXT}</span>
                  </div>
                ),
              },
            ],
          },
        ]
      : []),
    ...(keyTabs === 'text_to_img'
      ? [
          {
            label: <span>Leonardo</span>,
            options: responseModelGenerateImageWithLeonardo?.data?.reduce(
              (acc, { id, name, generated_image, description }) => [
                ...acc!,
                {
                  label: (
                    <div className={`flex items-center ${cssModuleClasses['model-select__option']}`}>
                      <div className={`w-8 h-8 rounded ${cssModuleClasses['select-option__image']}`}>
                        <Image
                          src={generated_image?.url || ''}
                          alt=""
                          width={32}
                          height={32}
                          className="object-cover object-center"
                        />
                      </div>

                      <div className={`ml-2 flex-1 text-sm ${cssModuleClasses['select-option__text']}`}>
                        <div className={`font-medium ${cssModuleClasses['text__model']}`}>
                          <span>{name?.trim()}</span>
                        </div>
                        <div
                          className={`text-xs opacity-80 ${
                            typeModelCreateImage === id ? '' : 'break-words whitespace-pre-line'
                          }`}
                        >
                          <span>{description}</span>
                        </div>
                      </div>
                    </div>
                  ),
                  value: id,
                },
              ],
              [] as SelectProps['options'],
            ),
          },
        ]
      : []),
  ];

  const renderModelCreateImage = (): ReactNode => {
    return (
      <Form.Item name="modelId">
        <Select
          defaultValue={typeModelCreateImage}
          onChange={handleChangeModelCreateImage}
          className={cssModuleClasses['model-select']}
          options={modelOptions}
        />
      </Form.Item>
    );
  };

  const renderItemAspectRatio = (value: string, model?: string | string[]): ReactNode => {
    let className: string = '';

    if (!isDisabledForm.value && selectedSizeCreateImage === value) {
      className = cssModuleClasses['aspect-ratio__item--selected'];
    } else {
      switch (selectedGroup) {
        case GenFileType[GenFileType.DALL_E]:
          if ((typeModelCreateImage && model && !model.includes(typeModelCreateImage)) || isDisabledForm.value) {
            className = cssModuleClasses['aspect-ratio__item--disabled'];
          }
          break;

        case GenFileType[GenFileType.GPT_IMAGE]:
          if ((typeModelCreateImage && model && !model.includes(typeModelCreateImage)) || isDisabledForm.value) {
            className = cssModuleClasses['aspect-ratio__item--disabled'];
          }
          break;

        case GenFileType[GenFileType.LEONARDO]:
          if (isDisabledForm.value) {
            className = cssModuleClasses['aspect-ratio__item--disabled'];
          }
          break;

        default:
          break;
      }
    }

    return (
      <div
        className={`${cssModuleClasses['aspect-ratio__item']} ${className}`.trim()}
        onClick={() => {
          handleSelectSizeCreateImage(value);
        }}
      >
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
              <span>{value}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderFormSelectSizeCreateImage = (): ReactNode => {
    switch (selectedGroup) {
      case 'DALL_E':
        return (
          <>
            <div className={`overflow-hidden flex w-full flex-wrap ${cssModuleClasses['aspect-ratio__list']}`}>
              {SIZE_CREATE_IMAGE.DALL_E.map(({ value, model }, index) => (
                <Fragment key={value + index}>{renderItemAspectRatio(value, model)}</Fragment>
              ))}
            </div>

            <Form.Item name="size" className="hidden" initialValue={SIZE_CREATE_IMAGE.DALL_E[0].value}>
              <Radio.Group>
                {SIZE_CREATE_IMAGE.DALL_E.map(({ value }, index) => (
                  <Radio key={value + index} value={value}>
                    {value}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </>
        );

      case 'GPT_IMAGE':
        return (
          <>
            <div className={`overflow-hidden flex w-full flex-wrap ${cssModuleClasses['aspect-ratio__list']}`}>
              {SIZE_CREATE_IMAGE.DALL_E.map(({ value, model }, index) => (
                <Fragment key={value + index}>{renderItemAspectRatio(value, model)}</Fragment>
              ))}
            </div>

            <Form.Item name="size" className="hidden" initialValue={SIZE_CREATE_IMAGE.DALL_E[0].value}>
              <Radio.Group>
                {SIZE_CREATE_IMAGE.DALL_E.map(({ value }, index) => (
                  <Radio key={value + index} value={value}>
                    {value}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </>
        );

      case 'LEONARDO':
        return (
          <>
            <div className={`overflow-hidden flex w-full flex-wrap ${cssModuleClasses['aspect-ratio__list']}`}>
              {SIZE_CREATE_IMAGE.LEONARDO.map((value, index) => (
                <Fragment key={value + index}>{renderItemAspectRatio(value)}</Fragment>
              ))}
            </div>

            <Form.Item name="size" className="hidden" initialValue={SIZE_CREATE_IMAGE.LEONARDO[0]}>
              <Radio.Group>
                {SIZE_CREATE_IMAGE.LEONARDO.map((value, index) => (
                  <Radio key={value + index} value={value}>
                    {value}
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

  const handleChangeImage = (idImage: number) => {
    nextRouter.push(
      `${PRIVATE_ROUTERS.CREATE_IMAGE.REMOVE_BACKGROUND.INDEX}?i=${window.encodeURIComponent(
        tripleDESEncryptText(idImage.toString()) as string,
      )}`,
    );
  };

  const handleCreateArticle = (idImage: number) => {
    nextRouter.push(
      `${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.INDEX}${
        PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT
      }?i=${window.encodeURIComponent(tripleDESEncryptText(idImage.toString()) as string)}`,
    );
  };

  const renderDisplayItemImage = (
    url: string,
    width: number,
    height: number,
    prompt: string,
    idImage: number,
  ): ReactNode => {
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
                <Space size={18} className="toolbar-wrapper">
                  <DownloadOutlined onClick={() => onDownload(url)} />
                  <SwapOutlined rotate={90} onClick={onFlipY} />
                  <SwapOutlined onClick={onFlipX} />
                  <RotateLeftOutlined onClick={onRotateLeft} />
                  <RotateRightOutlined onClick={onRotateRight} />
                  <ZoomOutOutlined disabled={scale === 1} onClick={onZoomOut} />
                  <ZoomInOutlined disabled={scale === 50} onClick={onZoomIn} />
                  <UndoOutlined onClick={onReset} />
                </Space>
              ),
            }}
          />
        </div>

        <div className={cssModuleClasses['item_dropdown']}>
          <Dropdown
            trigger={['hover']}
            menu={{
              items: [
                {
                  key: '1',
                  label: <div onClick={() => handleChangeImage(idImage)}>Đổi hình nền</div>,
                },
                {
                  key: '2',
                  label: <div onClick={() => handleCreateArticle(idImage)}>Tạo bài viết</div>,
                },
              ],
            }}
          >
            <FontAwesomeIcon icon={faEllipsis} className="cursor-pointer text-green-500" />
          </Dropdown>
        </div>

        <div className={cssModuleClasses['item__text']}>
          <div className={cssModuleClasses['prompt__content']}>
            <span>{prompt?.trim()}</span>
          </div>

          <div className={cssModuleClasses['size__content']}>
            <span>{t('text_size')}:&nbsp;</span>
            <span>
              {width}x{height}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderTaskCreateImage = ({
    textValue,
    setTextValue,
    isImg = false,
  }: {
    textValue: string;
    setTextValue: (value: string) => void;
    isImg?: boolean;
  }): ReactNode => {
    return (
      <div className={`h-fit lg:h-full overflow-hidden ${cssModuleClasses['create-image__task']}`}>
        <div className={`h-full overflow-hidden flex flex-col ${cssModuleClasses['task__wrap']}`}>
          <div className={`flex-1 overflow-hidden ${cssModuleClasses['task__body']}`}>
            <div className="h-full overflow-hidden">
              <div className={clsx('h-full flex flex-col gap-y-5', cssModuleClasses['task__tabs'])}>
                <div
                  className={`flex-1 flex flex-col gap-y-3 overflow-hidden justify-between ${cssModuleClasses['task__tabs-content']}`}
                >
                  <div className={cssModuleClasses['create-image__form']}>
                    <div className={cssModuleClasses['form-create-image__wrap']}>
                      {isImg ? (
                        <>
                          <div className={cssModuleClasses['form__content-textarea']}>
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
                                value={textValue}
                                onChange={(e) => setTextValue(e.target.value)}
                                autoSize={{
                                  maxRows: 2,
                                  minRows: 2,
                                }}
                                placeholder={t('text_input_prompt')}
                                maxLength={900}
                              />
                            </Form.Item>
                          </div>
                          <div className="flex flex-row gap-x-3 pl-[25%]">
                            <Form.Item
                              name="fileImageId"
                              rules={[
                                {
                                  required: true,
                                  message: 'Vui lòng chọn ảnh!',
                                },
                              ]}
                            >
                              <Upload
                                fileList={fileList}
                                beforeUpload={() => false}
                                listType="picture-card"
                                maxCount={4}
                                accept="image/png,image/jpg,image/jpeg,image/svg"
                                onChange={handleChangeFileImage}
                                onRemove={handleRemoveFile}
                              >
                                {fileList.length < 1 && (
                                  <div>
                                    <PlusOutlined />
                                    <div style={{ marginTop: 8 }}>
                                      <span>Upload</span>
                                    </div>
                                  </div>
                                )}
                              </Upload>
                            </Form.Item>
                            <Image style={{ marginTop: '7%' }} src={SwitchArrow} alt="switch" width={24} height={24} />
                            <div className="h-[78px] w-[78px] bg-[#029794]"></div>
                          </div>
                        </>
                      ) : (
                        <div className={cssModuleClasses['form__content-textarea']}>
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
                              value={textValue}
                              onChange={(e) => setTextValue(e.target.value)}
                              autoSize={{
                                maxRows: 6,
                                minRows: 6,
                              }}
                              placeholder={t('text_input_prompt')}
                              maxLength={900}
                            />
                          </Form.Item>
                        </div>
                      )}

                      <div
                        className={cssModuleClasses['form__quantity']}
                        style={keyTabs !== 'text_to_img' ? { display: 'none' } : {}}
                      >
                        <div className={`font-medium mb-1 ${cssModuleClasses['quantity__title']}`}>
                          <span>{t('text_quantity')}</span>
                        </div>

                        <Form.Item name="n" initialValue={selectedNumberImage}>
                          <div className="flex flex-row justify-around border">
                            {optionsNumberImage?.map((option) => {
                              const isSelected = formCreateImage.getFieldValue('n') === option.value;
                              return (
                                <div
                                  key={option.value}
                                  className={`px-4 py-2 rounded-md cursor-pointer border-solid border-[1px] border-gray-300 ${
                                    isSelected
                                      ? 'bg-gradient-to-r from-[#029794] to-[#057CC2] text-white'
                                      : 'text-black'
                                  }`}
                                  onClick={() => {
                                    formCreateImage.setFieldValue('n', option.value);
                                    setSelectedNumberImage(option.value as number);
                                  }}
                                >
                                  {option.value}
                                </div>
                              );
                            })}
                          </div>
                        </Form.Item>
                      </div>

                      <div
                        className={`mt-2 ${cssModuleClasses['form__image-type']}`}
                        style={keyTabs !== 'text_to_img' ? { display: 'none' } : {}}
                      >
                        <div className={cssModuleClasses['image-type__body']}>
                          <div className={cssModuleClasses['image-type__aspect-ratio']}>
                            <div className={cssModuleClasses['aspect-ratio__title']}>
                              <span>{t('text_aspect_ratio')}</span>
                            </div>

                            <div className={cssModuleClasses['aspect-ratio__body']}>
                              {renderFormSelectSizeCreateImage()}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    type="primary"
                    block
                    onClick={isDisabledForm.value ? handleEditImage : handleCreateImage}
                    loading={isLoadingCreateImage.value || isPendingCreateImage}
                    style={{
                      marginTop: '2rem',
                      width: '60%',
                      background: 'linear-gradient(90deg, #029794 0%, #057CC2 100%)',
                      padding: 18,
                      fontSize: 18,
                      margin: 'auto',
                    }}
                  >
                    {isDisabledForm.value ? t('text_edit_image') : t('text_create_image')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const optionsNumberImage = useMemo((): SelectProps['options'] => {
    let length: number = 1;

    switch (genFileType) {
      case GenFileType.DALL_E:
        if (typeModelCreateImage === MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2) {
          length = 10;
        }
        break;

      case GenFileType.LEONARDO:
        length = 5;
        break;

      default:
        break;
    }

    return Array.from({ length }, (_, i) => i).reduce(
      (acc, curr) => [
        ...acc!,
        {
          label: `${curr + 1} photo`,
          value: curr + 1,
        },
      ],
      [] as SelectProps['options'],
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeModelCreateImage]);

  const isPendingCreateImage = useMemo((): boolean | undefined => {
    return pendingGeneratePromptImageToImage;
  }, [pendingGeneratePromptImageToImage]);

  // const responseCreateImage = useMemo((): GeneratePromptToImageWithDallERes | undefined => {
  //   console.log('responseGeneratePromptImageToImage', responseGeneratePromptImageToImage);
  //   return responseGeneratePromptImageToImage;
  // }, [responseGeneratePromptImageToImage]);

  const responseCreateImage =
    responseGetChildImage || responseGeneratePromptImageToImage || responseGeneratePromptToImage;

  // create prompt
  const handleConnectSocketIO = (): void => {
    if (!socketIORef.current) {
      socketIORef.current = io(process.env.NEXT_PUBLIC_BASE_URL_SOCKET!, {
        reconnection: true,
        reconnectionAttempts: 5,
      });
      socketIORef.current.on('connect', () => {
        console.log('WebSocket connected');
      });
      socketIORef.current.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        setErrorMessage('Failed to connect to server');
      });
      socketIORef.current.on('message', (msg) => {
        console.log('Unexpected WebSocket message:', msg);
      });
    }
  };

  const handleListenSocketIO = (): void => {
    if (chatWithAssistantId.current && socketIORef.current) {
      socketIORef.current.off(`message-${chatWithAssistantId.current}`);
      socketIORef.current.on(
        `message-${chatWithAssistantId.current}`,
        (res: { data: { message: string; id?: number } }) => {
          if (res.data) {
            if (res.data.message !== '[DONE]') {
              valueAssistantTyping.current = (valueAssistantTyping.current || '') + res.data.message;
              historyConverstionRef.current?.handleSetValueAssistantTyping(valueAssistantTyping.current);
            } else {
              if (valueAssistantTyping.current?.trim()) {
                console.log('Chatbot response (WebSocket):', valueAssistantTyping.current);
                const content = Buffer.from(valueAssistantTyping.current, 'utf8')
                  .toString('base64')
                  .replaceAll(' ', '+');
                const hash = createHash('sha256')
                  .update(content + String(chatWithAssistantId.current) + KEY_CAKEAI_CHAT)
                  .digest('hex');

                setMessages((prev) => {
                  console.log('Updating messages with:', valueAssistantTyping.current);
                  return [
                    ...prev,
                    {
                      id: res.data.id || Date.now(),
                      content: valueAssistantTyping.current!,
                      role: 'ASSISTANT',
                      createdAt: dayjs().format(),
                    },
                  ];
                });

                dispatch({
                  type: 'chatbot/addAnswerChatStop',
                  payload: {
                    content,
                    title: valueAssistantTyping.current,
                    chatId: chatWithAssistantId.current!,
                    hash,
                    model: promptModel.model,
                    chatSource: ChatSource.GPT,
                  },
                });

                valueAssistantTyping.current = undefined;
                historyConverstionRef.current?.handleSetValueAssistantTyping('');
                historyConverstionRef.current?.handleToggleBotThinking(false);
                historyConverstionRef.current?.handleScrollBottomListMessage();
              }
            }
          }
        },
      );
    }
  };

  const handleCreateNewConversationV2 = (content: string): void => {
    if (chatWithAssistantId.current) {
      const contentBase64 = Buffer.from(content.trim(), 'utf8').toString('base64').replaceAll(' ', '+');
      const hashInput = contentBase64 + String(chatWithAssistantId.current) + KEY_CAKEAI_CHAT;
      console.log('Hash inputs:', { contentBase64, chatId: String(chatWithAssistantId.current), key: KEY_CAKEAI_CHAT });
      const hash = createHash('sha256').update(hashInput).digest('hex');
      const payload = {
        content: contentBase64,
        title: content,
        chatId: chatWithAssistantId.current,
        hash,
        mediaUrl: imageUrl || null,
        mediaId: null,
        type: imageUrl ? 1 : 0,
        chatSource: ChatSource.GPT,
        model: promptModel.model,
      };

      console.log('Sending to /chat-item-v2/new:', payload);

      dispatch(createNewConversationV2(payload))
        .unwrap()
        .then(() => {
          console.log('Message sent successfully');
        })
        .catch((error) => {
          console.error('Error sending message:', error);
          setErrorMessage(error.message || 'Failed to send message');
          historyConverstionRef.current?.handleToggleBotThinking(false);
        });
    }
  };

  const handleSendMessage = (): void => {
    if (typeof inputValue === 'string' && inputValue.trim()) {
      setIsSendDisabled(true);
      setErrorMessage(null);
      historyConverstionRef.current?.handleToggleBotThinking(true);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          content: inputValue,
          role: 'USER',
          createdAt: dayjs().format(),
          mediaUrl: imageUrl || undefined,
        },
      ]);

      if (!chatWithAssistantId.current) {
        const payload = {
          title: inputValue.trim(),
          source: ChatSource.PROMPT_WORKFLOW,
          promptId: promptModel.promptId,
        };
        console.log('Sending to /conversation/new:', payload);
        dispatch(createNewChat(payload))
          .unwrap()
          .then((res) => {
            if (res.data && res.data.data && typeof res.data.data.id === 'number') {
              chatWithAssistantId.current = res.data.data.id;
              handleCreateNewConversationV2(inputValue);
              handleListenSocketIO();
            }
          })
          .catch((error) => {
            console.error('Error creating conversation:', error);
            setErrorMessage(error.message || 'Failed to create conversation');
            historyConverstionRef.current?.handleToggleBotThinking(false);
          });
      } else {
        handleCreateNewConversationV2(inputValue);
        handleListenSocketIO();
      }

      setInputValue('');
      setImageUrl(null);
    }
  };

  const tabs = [
    {
      key: 'text_to_img',
      label: t('text_to_img'),
      children: renderTaskCreateImage({ textValue, setTextValue }),
    },
    {
      key: 'img_to_img',
      label: t('img_to_img'),
      children: renderTaskCreateImage({ textValue, setTextValue, isImg: true }),
    },
    {
      key: 'edit_img',
      label: t('edit_img'),
      children: renderTaskCreateImage({ textValue, setTextValue, isImg: true }),
    },
  ];

  const handleChangeKeyTabs = (key: string): void => {
    setKeyTabs(key);
    if (key === 'text_to_img') {
      setTypeModelCreateImage(MODEL_CREATE_IMAGE.DALL_E.MODEL_DALL_E_2);
      setSelectedGroup('DALL_E');
    } else if (key === 'img_to_img') {
      setTypeModelCreateImage(MODEL_CREATE_IMAGE.GPT_IMAGE.GPT_IMAGE_1);
      setSelectedGroup('GPT_IMAGE');
    } else if (key === 'edit_img') {
      setTypeModelCreateImage(MODEL_CREATE_IMAGE.FLUX_KONTEXT.FLUX_1_KONTEXT);
      setSelectedGroup('FLUX_KONTEXT');
    }
  };

  useEffect(() => {
    console.log('typeModelCreateImage changed:', typeModelCreateImage);
    if (typeModelCreateImage) {
      formCreateImage.setFieldsValue({
        modelId: typeModelCreateImage,
      });
    }
  }, [typeModelCreateImage, formCreateImage]);

  useEffect(() => {
    handleConnectSocketIO();
    return () => {
      if (socketIORef.current) {
        socketIORef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    historyConverstionRef.current?.handleScrollBottomListMessage();
  }, [messages]);

  useEffect(() => {
    setIsSendDisabled(!inputValue.trim());
  }, [inputValue]);

  useEffectOnce((): ReturnType<EffectCallback> => {
    handleGetModelCreateImage();
    handleGetSelectedDefautlSizeCreateImage();

    return (): void => {
      handleClearInterval();
      // dispatch(recreateImage(undefined));
      dispatch(resetResponseGeneratePromptToImageWithDallE(undefined));
      dispatch(resetResponseGeneratePromptToImageWithGPT(undefined));
    };
  });

  useEffect(() => {
    if (resRecreateImage) {
      formCreateImage.setFieldsValue({ ...resRecreateImage, size: resRecreateImage.ratio });
      setSelectedGroup(GenFileType[resRecreateImage.type]);
      setTextValue(resRecreateImage.prompt);
      setSelectedSizeCreateImage(resRecreateImage.ratio);
    }
  }, [resRecreateImage]);

  useEffect(() => {
    formCreateImage.setFieldsValue({ prompt: textValue });
  }, [textValue, formCreateImage]);

  useEffect(() => {
    const currentPrompt = formCreateImage.getFieldValue('prompt');
    if (currentPrompt !== textValue) {
      setTextValue(currentPrompt || '');
    }
  }, [formCreateImage.getFieldValue('prompt'), textValue, formCreateImage]);

  return (
    <Form className="w-full flex flex-col" form={formCreateImage} disabled={isDisabledForm.value}>
      <div
        className={`w-full pl-9 py-1 flex items-center gap-x-[35px] border-b border-0 border-b-gray-300  border-solid ${cssModuleClasses['select-model']}`}
      >
        <Link href={PRIVATE_ROUTERS.CREATE_IMAGE.CREATE_IMAGE_NEW} className="flex">
          <FontAwesomeIcon icon={faArrowLeft} className="cursor-pointer text-lg text-white" />
        </Link>
        <div className={`w-[259px] min-w-[259px] ${cssModuleClasses['select-model-children']}`}>
          {renderModelCreateImage()}
        </div>
      </div>
      <div className={`w-full flex-1 overflow-hidden flex  relative ${cssModuleClasses['create-image__wrap']}`}>
        <div
          className={`flex-1 w-full h-full flex flex-col lg:flex-row ${cssModuleClasses['create-image__container']}`}
        >
          <div
            className={`flex justify-end items-center lg:hidden absolute top-3 right-4 bg-primary text-white p-1 rounded overflow-hidden cursor-pointer ${cssModuleClasses['create-image__icon-bar']}`}
          >
            <FontAwesomeIcon
              icon={
                responseCreateImage && isDisabledForm.value && !isPendingCreateImage && !isLoadingCreateImage.value
                  ? faPenAlt
                  : faPlus
              }
              onClick={isDrawerTaskCreateImageOpen.setTrue}
              className="text-xl"
            />
          </div>
          {/* task create image */}
          <div className="w-[30%] h-full overflow-y-auto">
            {screenWidth < 1024 ? (
              <Drawer open={isDrawerTaskCreateImageOpen.value} onClose={isDrawerTaskCreateImageOpen.setFalse}>
                {renderTaskCreateImage({ textValue, setTextValue })}
              </Drawer>
            ) : (
              <Tabs
                className="render_tabs"
                onChange={handleChangeKeyTabs}
                defaultActiveKey={keyTabs}
                destroyInactiveTabPane
                style={{ height: '100%' }}
                items={tabs}
              />
            )}
          </div>
          {/* prompt create image */}
          <div className="px-3 w-[25%] h-full flex flex-col justify-center">
            <p className="pt-3 py-[13px] mb-[17px] text-sm font-medium">{t('create_image_prompt')}</p>
            <div className="flex flex-col flex-1 overflow-hidden">
              {errorMessage && <div style={{ color: 'red', padding: '10px' }}>{errorMessage}</div>}
              <div
                className="h-full rounded-lg overflow-y-auto border-solid border-[1px] border-gray-300"
                ref={(node) => {
                  if (node) {
                    historyConverstionRef.current = {
                      handleScrollBottomListMessage: () =>
                        node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' }),
                      handleToggleBotThinking: setIsBotThinking,
                      handleSetValueAssistantTyping: (value) =>
                        setMessages((prev) => {
                          const lastMessage = prev[prev.length - 1];
                          if (lastMessage?.role === 'ASSISTANT' && value) {
                            return [...prev.slice(0, -1), { ...lastMessage, content: value }];
                          }
                          return value
                            ? [
                                ...prev,
                                { id: Date.now(), content: value, role: 'ASSISTANT', createdAt: dayjs().format() },
                              ]
                            : prev;
                        }),
                      handleSearchInternetLoading: () => {},
                      handleSetFunctionName: () => {},
                      handleSetChatSource: () => {},
                      handleSetScrollOnTop: () => {},
                    };
                  }
                }}
              >
                {messages.map((msg) =>
                  msg.content && msg.content.trim() ? (
                    <div
                      key={msg.id}
                      className={`m-2 p-3 rounded-lg max-w-[100%] ${
                        msg.role === 'USER'
                          ? 'bg-[#f0f0f0] self-end'
                          : 'bg-gradient-to-r from-[#029794] to-[#057CC2] text-white self-start'
                      }`}
                    >
                      <ReactMarkdown
                        className="prose max-w-none"
                        components={{
                          code({ children, ...props }) {
                            return (
                              <code className="bg-gray-100 px-1 py-0.5 rounded" {...props}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                      {msg.mediaUrl && (
                        <Image src={msg.mediaUrl} alt="Uploaded" style={{ maxWidth: '100px', marginTop: '5px' }} />
                      )}
                    </div>
                  ) : null,
                )}
                {isBotThinking && <div className="p-3">Bot is typing...</div>}
              </div>
              <div className="flex flex-row py-[19px] w-full">
                <div className="w-2/3">
                  <Button
                    onClick={() => {
                      const lastResponse = messages.findLast(
                        (msg) => msg.role === 'ASSISTANT' && msg.content && msg.content.trim(),
                      )?.content;
                      if (lastResponse) {
                        console.log(lastResponse);

                        setTextValue(lastResponse);
                      }
                    }}
                  >
                    {t('text_use_prompt')}
                  </Button>
                </div>
                <div className="w-1/3 flex flex-row pl-5 justify-between">
                  <div
                    className="w-[30px] h-[30px] cursor-pointer border-solid border-[1px] border-gray-300 rounded p-[5px]"
                    onClick={() => {
                      const lastResponse = messages.findLast(
                        (msg) => msg.role === 'ASSISTANT' && msg.content && msg.content.trim(),
                      )?.content;
                      if (lastResponse) {
                        navigator.clipboard
                          .writeText(lastResponse)
                          .then(() => console.log('Copied to clipboard:', lastResponse))
                          .catch((err) => console.error('Failed to copy:', err));
                      }
                    }}
                  >
                    <Image src={CopyImg} alt="Copy" width={20} height={20} />
                  </div>
                  <div className="w-[30px] h-[30px] cursor-pointer border-solid border-[1px] border-gray-300 rounded p-[5px]">
                    <Image src={EditImg} alt="Edit" width={20} height={20} />
                  </div>
                </div>
              </div>
              <div className="relative">
                <TextArea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={t('text_type_your_message')}
                  autoSize={{
                    maxRows: 4,
                    minRows: 4,
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <div
                  className={'absolute bottom-2 right-4' + (isSendDisabled ? ' opacity-50' : '')}
                  onClick={handleSendMessage}
                >
                  <Image src={SendButton} alt="Send" width={20} height={20} />
                </div>
              </div>
            </div>
          </div>
          {/* result/history */}
          <div className={`flex-1 lg:h-full overflow-hidden ${cssModuleClasses['create-image__body']}`}>
            <div
              className={`overflow-hidden h-full relative px-3 lg:px-0 ${cssModuleClasses['create-image__tabs-wrap']}`}
            >
              {responseCreateImage && isDisabledForm.value && !isPendingCreateImage && !isLoadingCreateImage.value && (
                <div
                  className={`absolute hidden lg:block right-1 ${cssModuleClasses['create-image__create-new-image']}`}
                >
                  <Button
                    type="primary"
                    icon={<FontAwesomeIcon icon={faPlus} />}
                    onClick={handleClickBtnCreateNewImage}
                  >
                    {t('text_create_new_image')}
                  </Button>
                </div>
              )}

              <Tabs
                className={cssModuleClasses['create-image__tabs']}
                onChange={handleChangeTabs}
                items={[
                  {
                    key: KEY_TABS_CREATE_IMAGE,
                    label: t('text_result_img'),
                    children: (
                      <div
                        className={`rounded-lg border-solid border-[1px] border-[#029794] w-full h-full ${cssModuleClasses['tabs-content__wrap']}`}
                      >
                        <div className={cssModuleClasses['tabs-content__container']}>
                          {isPendingCreateImage || isLoadingCreateImage.value ? (
                            <div className="w-full h-full flex justify-center items-center">
                              <Spin spinning />
                            </div>
                          ) : (
                            <>
                              {responseCreateImage ? (
                                <div className={cssModuleClasses['history-create-image__wrap']}>
                                  <div className={cssModuleClasses['history-create-image__container']}>
                                    <div className={cssModuleClasses['history-create-image__list']}>
                                      {/* <div className='mb-2 mx-2'>{JSON.stringify(responseCreateImage)}</div> */}
                                      {getImageUrlFromPathFile(responseCreateImage.pathFile || '')?.map(
                                        ({ url }, index) => (
                                          <Fragment key={url + index}>
                                            {renderDisplayItemImage(
                                              url,
                                              responseCreateImage.width,
                                              responseCreateImage.height,
                                              responseCreateImage.prompt,
                                              responseCreateImage.id,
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
                                      <span>{t('text_the_generated_image_will_be_displayed_here')}</span>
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
                      <div
                        className={`rounded-lg border-solid border-[1px] border-[#029794] w-full h-full ${cssModuleClasses['tabs-content__wrap']}`}
                      >
                        <div className={cssModuleClasses['tabs-content__container']}>
                          {pendingGetHistoryCreateImage ? (
                            <div className="w-full h-full flex justify-center items-center">
                              <Spin spinning />
                            </div>
                          ) : (
                            <div className={`w-full h-full ${cssModuleClasses['history-create-image__wrap']}`}>
                              <div className={`w-full h-full ${cssModuleClasses['history-create-image__container']}`}>
                                {responseHistoryCreateImage &&
                                responseHistoryCreateImage.items &&
                                responseHistoryCreateImage.items.length > 0 ? (
                                  <div className={`p-5 ${cssModuleClasses['history-create-image__list']}`}>
                                    {responseHistoryCreateImage.items?.map(
                                      ({ id, pathFile, width, height, promptVi }) => (
                                        <div key={id}>
                                          <div className="mb-2 mx-2">{promptVi}</div>
                                          <div className="flex flex-wrap gap-2">
                                            {getImageUrlFromPathFile(pathFile || '')?.map(({ url }, index) => (
                                              <div key={url + index} className="w-[30%]">
                                                {renderDisplayItemImage(url, width, height, promptVi, id)}
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                        // <Fragment key={id}>
                                        //   {pathFile &&
                                        //     getImageUrlFromPathFile(pathFile)?.map(({ url }, index) => (
                                        //       <Fragment key={url + index}>
                                        //         {renderDisplayItemImage(url, width, height, prompt, id)}
                                        //       </Fragment>
                                        //     ))}
                                        // </Fragment>
                                      ),
                                    )}
                                  </div>
                                ) : (
                                  <div className="w-full h-full flex justify-center items-center">
                                    <div className="flex flex-col items-center">
                                      <div className="w-10 h-10 lg:w-32 lg:h-32">
                                        <Image src={imagePicture} alt="" className="w-full h-full object-cover" />
                                      </div>

                                      <div className="text-sm opacity-80 font-medium mt-2">
                                        <span>{t('text_the_history_of_created_images_will_be_displayed_here')}</span>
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
                    disabled: isLoadingCreateImage.value || isPendingCreateImage,
                  },
                ]}
                destroyInactiveTabPane
              />
            </div>
          </div>
        </div>
      </div>
    </Form>
  );
};

export default CreateImage;
