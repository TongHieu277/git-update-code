'use client';

import type { FormProps, SelectProps } from 'antd';
import type { EffectCallback, FC, MouseEvent, ReactNode } from 'react';
import type { Socket } from 'socket.io-client';

import type { GeneratePromptToImageLeonardoRes } from '@/types/api/create-image';
import type { GeneratePromptVideoHailuoRes, GetGenScenesScriptRes } from '@/types/api/create-video';
import type { GenerateVideosInBulkVideoToBuildChannelsProps } from '@/types/components';

import { clsx } from 'clsx';
import { Fragment, memo, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useBoolean } from 'usehooks-ts';

import { faPenAlt, faPlayCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Collapse, ConfigProvider, Form, Radio, Select } from 'antd';
import Image from 'next/image';

import { createImageSelector, generatePromptToImageLeonardo, getImageLeonardo } from '@/api/create-image';
import {
  createVideoSelector,
  generateAudioAndSubtitleVideo,
  generateImageToVideoHailuo,
  genMediaScriptFinalVideo,
  pendingSocketVideo,
  updateMediaScript,
  updateScene,
  updateSceneInPart,
} from '@/api/create-video';
import { getBackgoundMusic, getModelElevenlab, getVoiceElevenlab, soundModuleSelector } from '@/api/sound-module';
import { convertImageStatusFromValueToName, ImageStatus } from '@/config/enum';
import { TypeCreateVideo } from '@/config/enum/create-video';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getImageUrlFromPathFile } from '@/views/CreaterImage/action';
import { ModalUpdateScene } from './ModalUpdateScene';

import { DrawerSelectModel } from '@/views/SoundModule/SpeechSynthesis/ChildrenTab/ChildrenTabSetting/DrawerSelectModel';
import { DrawerSelectVoice } from '@/views/SoundModule/SpeechSynthesis/ChildrenTab/ChildrenTabSetting/DrawerSelectVoice';
import { ModalOverviewVideo } from './ModalOverviewVideo';

import { NEXT_PUBLIC_BASE_URL_SOCKET } from '@/config/constants';
import { DrawerSelectBackroundMusic } from './DrawerSelectBackgroundMusic';
import cssModuleClasses from './GenerateVideosInBulk.module.scss';

// const formatter: NonNullable<SliderSingleProps['tooltip']>['formatter'] = (value) => `${Number(value) * 100}%`;

const initialFormValues: FormProps['initialValues'] = {
  stability: 0.5,
  similarityBoost: 0.75,
  style: 0,
  useSpeakerBoost: true,
  removeBackgroundNoise: false,
  speed: 1,
};

const SIZE_CREATE_IMAGE = ['512x512', '768x512', '512x768'];

const GenerateVideosInBulk: FC<GenerateVideosInBulkVideoToBuildChannelsProps> = ({ onBackStep, onNextStep }) => {
  const [formGVIB] = Form.useForm();

  const dispatch = useAppDispatch();

  const {
    resGenScenes,
    resGetDetailMedia,
    pendingGenerateVideoKling,
    pendingUpdateScene,
    pendingUpload: pendingGetVideoHailuo,
    pendingGenScenes,
    pendingGenMediaScriptFinalVideo,
    resMediaCreateScript,
  } = useAppSelector(createVideoSelector);
  const { pendingGeneratePromptToImageWithLeonardo, pendingUpload } = useAppSelector(createImageSelector);
  const {
    pendingGetModelElevenlab,
    pendingGetVoiceElevenlab,
    resModelElevenlab,
    resVoiceElevenlab,
    resGetBackgroundMusic,
    pendingGetBackgroundMusic,
  } = useAppSelector(soundModuleSelector);

  const timerIntervalImageId = useRef<ReturnType<typeof setTimeout>>(undefined);
  // const timerIntervalVideoId = useRef<ReturnType<typeof setTimeout>>(undefined);
  const indexResGenScenes = useRef<number>(-1);
  const isUpdateMediaScriptCalled = useRef<boolean>(false);
  const socketRef = useRef<Socket>(null);

  const isOpenDrawerSelectVoice = useBoolean(false);
  const isOpenDrawerSelectBackgroundMusic = useBoolean(false);
  const isOpenDrawerSelectModel = useBoolean(false);
  const isModalOverviewVideoOpen = useBoolean(false);
  const isModalUpdateSceneOpen = useBoolean(false);
  const [dataScene, setDataScene] = useState<GetGenScenesScriptRes | undefined>(undefined);
  const [selectedSizeCreateImage, setSelectedSizeCreateImage] = useState<string | undefined>(SIZE_CREATE_IMAGE[0]);

  const handleClearIntervalImage = (): void => {
    if (typeof timerIntervalImageId.current !== 'undefined') {
      clearTimeout(timerIntervalImageId.current);
    }
  };

  // const handleClearIntervalVideo = (): void => {
  //   if (typeof timerIntervalVideoId.current !== 'undefined') {
  //     clearInterval(timerIntervalVideoId.current);
  //   }
  // };

  const handleUpdateScene = (
    { videoPrompt, imagePrompt, id }: GetGenScenesScriptRes,
    imageId?: number,
    videoId?: number,
  ): void => {
    dispatch(
      updateScene({
        videoId,
        imageId,
        videoPrompt,
        id,
        imagePrompt,
        /**
         * Không rõ @param checkType là gì
         * Chỉ biết trong API được người làm trước đó định nghĩa
         */
        checkType: resGetDetailMedia ? 2 : 1,
      }),
    );
  };

  const handleStartOrNextStepGenerate = (): void => {
    if ((resGetDetailMedia || resMediaCreateScript) && !isUpdateMediaScriptCalled.current) {
      dispatch(
        updateMediaScript({
          scriptId: resMediaCreateScript?.id || resGetDetailMedia?.id,
          voiceId: formGVIB.getFieldValue('voiceId'),
          voiceModel: formGVIB.getFieldValue('modelId'),
          size: formGVIB.getFieldValue('size'),
          backgroundMusic: formGVIB.getFieldValue('backgroundMusic'),
        }),
      );

      isUpdateMediaScriptCalled.current = true;
    }

    if (
      resGetDetailMedia &&
      resGetDetailMedia.scenes &&
      resGetDetailMedia.scenes.length > 0 &&
      indexResGenScenes.current < resGetDetailMedia.scenes.length - 1
    ) {
      indexResGenScenes.current += 1;
      handleGenerateImage(resGetDetailMedia.scenes[indexResGenScenes.current]);
    } else if (
      resGenScenes &&
      resGenScenes.data &&
      resGenScenes.data.length > 0 &&
      indexResGenScenes.current < resGenScenes.data.length - 1
    ) {
      indexResGenScenes.current += 1;
      handleGenerateImage(resGenScenes.data[indexResGenScenes.current]);
    }
  };

  // const handleIntervalLoadVideo = async (
  //   scene: GetGenScenesScriptRes,
  //   resGenerateImage: GeneratePromptToImageLeonardoRes,
  //   resGenerateVideo: GeneratePromptVideoHailuoRes,
  //   isRegenerate?: boolean,
  // ): Promise<void> => {
  //   try {
  //     const { data } = await dispatch(getVideoHailuo({ id: resGenerateVideo.id })).unwrap();

  //     if (data && data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
  //       handleClearIntervalVideo();

  //       if (!isRegenerate) {
  //         handleUpdateScene(scene, undefined, data.id);
  //         handleStartOrNextStepGenerate();
  //       } else {
  //         setDataScene({
  //           ...scene,
  //           image: resGenerateImage,
  //           imageId: resGenerateImage.id,
  //           video: data,
  //           videoId: data.id,
  //         });
  //       }
  //     } else {
  //       timerIntervalVideoId.current = setTimeout(() => {
  //         handleIntervalLoadVideo(scene, resGenerateImage, resGenerateVideo, isRegenerate);
  //       }, 3000);
  //     }
  //   } catch (error) {
  //     handleClearIntervalVideo();
  //     console.error(error);
  //   }
  // };

  const handleIntervalLoadImage = async (
    scene: GetGenScenesScriptRes,
    resGenerateImage: GeneratePromptToImageLeonardoRes,
    isRegenerate?: boolean,
  ): Promise<void> => {
    try {
      const { data } = await dispatch(getImageLeonardo({ id: resGenerateImage!.id })).unwrap();

      if (data && data.status === convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
        handleClearIntervalImage();

        handleGenerateVideo(scene, data, isRegenerate);

        if (!isRegenerate) {
          handleUpdateScene(scene, data.id);
          handleStartOrNextStepGenerate();
        } else {
          dispatch(updateSceneInPart(data));
        }
      } else {
        timerIntervalImageId.current = setTimeout(() => {
          handleIntervalLoadImage(scene, resGenerateImage, isRegenerate);
        }, 2000);
      }
    } catch (error) {
      handleIntervalLoadImage(scene, resGenerateImage, isRegenerate);
      console.error(error);
    }
  };

  const handleGenerateVideo = async (
    scene: GetGenScenesScriptRes,
    resGenerateImage: GeneratePromptToImageLeonardoRes,
    isRegenerate?: boolean,
  ): Promise<void> => {
    try {
      socketRef.current?.connect();
      const { data } = await dispatch(
        generateImageToVideoHailuo({
          type: TypeCreateVideo.ImageToVideo,
          imageId: resGenerateImage.id,
          model: 'I2V-01-Director',
          prompt: scene.videoPrompt,
          sourceImage: 1,
          sceneId: scene.id,
        }),
      ).unwrap();

      if (data) {
        handleGenerateAudioAndSubtitleVideo(scene);

        if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
          dispatch(pendingSocketVideo(true));
          // handleIntervalLoadVideo(scene, resGenerateImage, data, isRegenerate);

          if (socketRef.current) {
            socketRef.current.on(`gen-video-hailuoai-${data.id}`, (res: GeneratePromptVideoHailuoRes) => {
              if (!isRegenerate) {
                console.log('scene', scene);
                console.log('data', data);
                handleUpdateScene(scene, undefined, data.id);
              } else {
                dispatch(pendingSocketVideo(false));
                console.log('2______scene', scene);
                console.log('2______data', data);
                console.log('2______image', resGenerateImage);
                console.log('2______video', res);
                console.log('2______message', res.data);
                console.log('3______video', res.data ? res.data : res);

                setDataScene({
                  ...scene,
                  image: resGenerateImage,
                  imageId: resGenerateImage.id,
                  video: res.data ? res.data.message : res,
                  videoId: Number(res.data?.id),
                });
              }
            });
          }
        } else {
          if (!isRegenerate) {
            handleUpdateScene(scene, undefined, data.id);
          } else {
            setDataScene({
              ...scene,
              image: resGenerateImage,
              imageId: resGenerateImage.id,
              video: data,
              videoId: data.id,
            });
          }
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleGenerateImage = async (scene: GetGenScenesScriptRes, isRegenerate?: boolean): Promise<void> => {
    try {
      const { data } = await dispatch(
        generatePromptToImageLeonardo({
          n: 1,
          width: Number(formGVIB.getFieldValue('size')?.split('x')[0]),
          height: Number(formGVIB.getFieldValue('size')?.split('x')[1]),
          model: 'Leonardo Phoenix 1.0',
          modelId: 'de7d3faf-762f-48e0-b3b7-9d0ac3a3fcf3',
          prompt: scene.imagePrompt,
          promptVi: scene.imagePrompt,
        }),
      ).unwrap();

      if (data) {
        if (data.status !== convertImageStatusFromValueToName(ImageStatus.COMPLETE)) {
          handleIntervalLoadImage(scene, data, isRegenerate);
        } else {
          handleGenerateVideo(scene, data, isRegenerate);

          if (!isRegenerate) {
            handleUpdateScene(scene, data.id);

            handleStartOrNextStepGenerate();
          }
        }
      } else {
        handleGenerateImage(scene, isRegenerate);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenModalOverviewVideo = (dataVideo: GetGenScenesScriptRes): void => {
    if (dataVideo) {
      setDataScene(dataVideo);
      isModalOverviewVideoOpen.setTrue();
    }
  };

  const handleOpenModalUpdateScene = (e: MouseEvent<HTMLElement>, scene: GetGenScenesScriptRes): void => {
    e.stopPropagation();
    setDataScene(scene);
    isModalUpdateSceneOpen.setTrue();
  };

  const handleGetVoiceElevenlab = async (): Promise<void> => {
    try {
      const res = await dispatch(getVoiceElevenlab({})).unwrap();

      if (res && res.data && res.data.length > 0) {
        formGVIB.setFieldValue('voiceId', res.data[0].voice_id);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleGetBackgroundMusic = async (): Promise<void> => {
    try {
      const res = await dispatch(getBackgoundMusic({ page: 0 })).unwrap();

      if (res && res.items && res.items.length > 0) {
        formGVIB.setFieldValue('backgroundMusic', res.items[0].url);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleGetModelElevenlab = async (): Promise<void> => {
    try {
      const res = await dispatch(getModelElevenlab({})).unwrap();

      if (res && res.data && res.data.length > 0) {
        const filterModelCanDoTTS = res.data.filter(({ can_do_text_to_speech }) => can_do_text_to_speech);
        if (filterModelCanDoTTS && filterModelCanDoTTS.length >= 2) {
          formGVIB.setFieldValue('modelId', filterModelCanDoTTS[2].model_id);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSelectModel = (modelId: string): void => {
    formGVIB.setFieldValue('modelId', modelId);
    isOpenDrawerSelectModel.setFalse();
  };

  const handleSelectVoice = (voiceId: string): void => {
    formGVIB.setFieldValue('voiceId', voiceId);
    isOpenDrawerSelectVoice.setFalse();
  };

  const handleSelectBackgroundMusic = (url: string): void => {
    formGVIB.setFieldValue('backgroundMusic', url);
    isOpenDrawerSelectBackgroundMusic.setFalse();
  };

  const handleGenerateAudioAndSubtitleVideo = async (scene: GetGenScenesScriptRes): Promise<void> => {
    try {
      const res = await dispatch(
        generateAudioAndSubtitleVideo({
          prompt: scene.content,
          model: formGVIB.getFieldValue('modelId'),
          stability: formGVIB.getFieldValue('stability') || initialFormValues.stability,
          similarityBoost: formGVIB.getFieldValue('similarityBoost') || initialFormValues.similarityBoost,
          style: formGVIB.getFieldValue('style') || initialFormValues.style,
          useSpeakerBoost: formGVIB.getFieldValue('useSpeakerBoost') || initialFormValues.useSpeakerBoost,
          speed: Number(formGVIB.getFieldValue('speed')) || initialFormValues.speed,
          removeBackgroundNoise:
            formGVIB.getFieldValue('removeBackgroundNoise') || initialFormValues.removeBackgroundNoise,
          voiceId: formGVIB.getFieldValue('voiceId'),
        }),
      ).unwrap();

      if (res && res.data) {
        dispatch(
          updateScene({
            audioId: res.data.audio?.id,
            ass: res.data.subTitle?.content,
            id: scene.id,
          }),
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleConfirmSaveScene = async ({
    content,
    videoId,
    videoPrompt,
    imageId,
    id,
    imagePrompt,
  }: GetGenScenesScriptRes): Promise<void> => {
    try {
      const res = await dispatch(
        updateScene({
          content,
          videoId,
          imageId,
          videoPrompt,
          id,
          imagePrompt,
          /**
           * Không rõ @param checkType là gì
           * Chỉ biết trong API được người làm trước đó định nghĩa
           */
          checkType: resGetDetailMedia ? 2 : 1,
        }),
      ).unwrap();

      if (
        res &&
        res.data &&
        res.data.data &&
        resGetDetailMedia &&
        resGetDetailMedia.videoUrl &&
        resGetDetailMedia.scenes &&
        resGetDetailMedia.scenes.length > 0
      ) {
        const scriptId = resGetDetailMedia.scenes.find(({ scriptId }) => typeof scriptId === 'number')?.scriptId;

        if (scriptId) {
          await dispatch(
            genMediaScriptFinalVideo({
              scriptId,
            }),
          ).unwrap();
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSelectSizeCreateImage = (value: string): void => {
    formGVIB.setFieldValue('size', value);
    setSelectedSizeCreateImage(value);
  };

  const getLoadingBtnUpdate = (scene: GetGenScenesScriptRes, indexScene: number): boolean => {
    if (isModalUpdateSceneOpen.value) {
      if (
        dataScene &&
        dataScene.id === scene.id &&
        (pendingGeneratePromptToImageWithLeonardo ||
          pendingGenerateVideoKling ||
          pendingGetVideoHailuo ||
          pendingUpload)
      ) {
        return true;
      }

      return false;
    } else if (
      indexResGenScenes.current <= indexScene &&
      (pendingGeneratePromptToImageWithLeonardo || pendingGenerateVideoKling || pendingGetVideoHailuo || pendingUpload)
    ) {
      return true;
    }

    return false;
  };

  const renderItemAspectRatio = (value: string): ReactNode => {
    return (
      <div
        className={clsx(
          'cursor-pointer rounded-md overflow-hidden',
          cssModuleClasses['aspect-ratio__item'],
          selectedSizeCreateImage === value ? cssModuleClasses['aspect-ratio__item--selected'] : undefined,
        )}
        onClick={() => {
          handleSelectSizeCreateImage(value);
        }}
      >
        <div className={clsx('flex flex-col py-2 px-1.5 h-full justify-between', cssModuleClasses['item__container'])}>
          <div className={cssModuleClasses['item__size-wrap']}>
            <div className={clsx('flex justify-center h-full items-end', cssModuleClasses['item__size-container'])}>
              <div
                className={clsx('max-h-full max-w-full h-full rounded', cssModuleClasses['item__size-image'])}
                style={{
                  aspectRatio: `${value.split('x')[0]}/${value.split('x')[1]}`,
                }}
              ></div>
            </div>
          </div>
          <div className="text-center mt-1">
            <div className="text-xs font-medium ">
              <span>{value}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const listImgScenes = useMemo(() => {
    if (resGetDetailMedia && resGetDetailMedia.scenes && resGetDetailMedia.scenes.length > 0) {
      return resGetDetailMedia.scenes;
    } else if (resGenScenes && resGenScenes.data && resGenScenes.data.length > 0) {
      return resGenScenes.data;
    }

    return [];
  }, [resGetDetailMedia, resGenScenes]);

  useEffect(() => {
    if ((!resGetDetailMedia || !resGetDetailMedia.scenes || resGetDetailMedia.scenes.length < 0) && !resGenScenes) {
      onBackStep();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resGenScenes, resGetDetailMedia]);

  useEffect((): ReturnType<EffectCallback> => {
    if (!socketRef.current) {
      socketRef.current = io(NEXT_PUBLIC_BASE_URL_SOCKET);
    }

    handleGetBackgroundMusic();
    handleGetVoiceElevenlab();
    handleGetModelElevenlab();

    return () => {
      handleClearIntervalImage();
      // handleClearIntervalVideo();

      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div
        className={clsx(
          'flex flex-col gap-y-6 md:gap-y-6 lg:gap-y-8 xl:gap-y-12 overflow-hidden p-3 lg:p-4 rounded md:rounded-md lg:rounded-lg xl:rounded-xl',
          cssModuleClasses['gvib__wrap'],
        )}
      >
        <div
          className={clsx(
            'overflow-hidden p-3 rounded md:rounded-md lg:p-4 lg:rounded-lg xl:rounded-xl',
            cssModuleClasses['gvib__wrap-form'],
          )}
        >
          <Form
            layout="vertical"
            form={formGVIB}
            initialValues={{ ...initialFormValues }}
            onFinish={handleStartOrNextStepGenerate}
            disabled={
              pendingGeneratePromptToImageWithLeonardo || pendingUpload || pendingGenerateVideoKling || pendingGenScenes
            }
          >
            <Collapse
              expandIconPosition="end"
              className={cssModuleClasses['collapse-form']}
              items={[
                {
                  key: '1',
                  label: 'Cấu hình nâng cao',
                  children: (
                    <>
                      <Form.Item name="voiceId" label="Tiếng nói">
                        <Select
                          open={false}
                          options={resVoiceElevenlab?.data?.reduce(
                            (prev, { name, voice_id }) =>
                              [
                                ...prev!,
                                {
                                  value: voice_id,
                                  label: <span className="font-semibold">{name}</span>,
                                },
                              ] as SelectProps['options'],
                            [] as SelectProps['options'],
                          )}
                          loading={pendingGetVoiceElevenlab}
                          onClick={isOpenDrawerSelectVoice.setTrue}
                        />
                      </Form.Item>

                      <Form.Item name="modelId" label="Mẫu giọng nói">
                        <Select
                          open={false}
                          options={resModelElevenlab?.data?.reduce(
                            (prev, { name, model_id }) =>
                              [
                                ...prev!,
                                {
                                  value: model_id,
                                  label: <span className="font-semibold">{name}</span>,
                                },
                              ] as SelectProps['options'],
                            [] as SelectProps['options'],
                          )}
                          loading={pendingGetModelElevenlab}
                          onClick={isOpenDrawerSelectModel.setTrue}
                        />
                      </Form.Item>

                      <Form.Item name="backgroundMusic" label="Nhạc nền">
                        <Select
                          open={false}
                          options={resGetBackgroundMusic?.items?.reduce(
                            (prev, { name, url }) =>
                              [
                                ...prev!,
                                {
                                  value: url,
                                  label: <span className="font-semibold">{name}</span>,
                                },
                              ] as SelectProps['options'],
                            [] as SelectProps['options'],
                          )}
                          loading={pendingGetBackgroundMusic}
                          onClick={isOpenDrawerSelectBackgroundMusic.setTrue}
                        />
                      </Form.Item>

                      <div className="flex flex-col mb-6">
                        <div className=" mb-1.5">
                          <span>Kích thước</span>
                        </div>

                        <div
                          className={clsx(
                            'overflow-hidden flex w-full flex-wrap gap-3 lg:gap-4',
                            cssModuleClasses['aspect-ratio__list'],
                          )}
                        >
                          {SIZE_CREATE_IMAGE.map((value, index) => (
                            <Fragment key={value + index}>{renderItemAspectRatio(value)}</Fragment>
                          ))}
                        </div>
                      </div>
                    </>
                  ),
                },
              ]}
            />

            <Form.Item name="size" className="hidden" initialValue={SIZE_CREATE_IMAGE[0]}>
              <Radio.Group>
                {SIZE_CREATE_IMAGE.map((value, index) => (
                  <Radio key={value + index} value={value}>
                    {value}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>

            <div className="flex justify-center">
              <Button
                htmlType="submit"
                type="primary"
                loading={
                  pendingGenerateVideoKling ||
                  pendingUpdateScene ||
                  pendingGeneratePromptToImageWithLeonardo ||
                  pendingUpload ||
                  pendingGetVideoHailuo ||
                  pendingGenScenes
                }
                disabled={pendingGenMediaScriptFinalVideo || listImgScenes.some((scene) => scene.videoId)}
              >
                Tạo video hàng loạt
              </Button>
            </div>
          </Form>
        </div>

        {listImgScenes && listImgScenes.length > 0 && (
          <div className="flex flex-col gapy-3 md:gap-y-4 lg:gap-y-6">
            <div className="text-base lg:text-lg xl:text-xl">
              <span>Danh sách bối cảnh</span>
            </div>

            <div
              className={clsx(
                'w-full flex flex-col gap-y-3 md:gap-y-4 lg:gap-y-6 2xl:gap-y-8',
                cssModuleClasses['gvibv__list'],
              )}
            >
              {listImgScenes.map((scene, index) => (
                <div
                  className={clsx(
                    'flex items-center rounded gap-x-2 p-2 md:rounded-md md:gap-x-3 md:p-3 lg:rounded-lg lg:gap-x-4 lg:p-4 xl:rounded-xl xl:gap-x-5 xl:p-5 2xl:rounded-2xl 2xl:gap-x-6 2xl:p-6',
                    cssModuleClasses['gvibv__item'],
                  )}
                  key={scene.id}
                >
                  <div
                    className={clsx(
                      'relative overflow-hidden rounded w-24 md:w-40',
                      cssModuleClasses['gvibv-item__img-group'],
                    )}
                    style={{
                      aspectRatio: scene.image ? scene.image.width / scene.image.height : undefined,
                    }}
                  >
                    {scene.image &&
                      getImageUrlFromPathFile(scene.image.pathFile) &&
                      getImageUrlFromPathFile(scene.image.pathFile)!.length > 0 && (
                        <Image
                          src={getImageUrlFromPathFile(scene.image.pathFile)![0].url}
                          width={scene.image.width || 512}
                          height={scene.image.height || 512}
                          alt=""
                          unoptimized
                          className={clsx(
                            'object-contain block overflow-hidden w-full h-full rounded md:rounded-md lg:rounded-lg',
                            cssModuleClasses['gvibv-item__img'],
                          )}
                        />
                      )}

                    {scene.video &&
                      scene.video.pathFile &&
                      getImageUrlFromPathFile(scene.video.pathFile) &&
                      getImageUrlFromPathFile(scene.video.pathFile)!.length > 0 && (
                        <div
                          className={clsx(
                            'hidden absolute top-0 left-0 right-0 bottom-0 justify-center items-center cursor-pointer',
                            cssModuleClasses['gvibv-item__mask'],
                          )}
                          onClick={() => {
                            handleOpenModalOverviewVideo(scene);
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faPlayCircle}
                            className="md:text-base lg:text-lg xl:text-xl 2xl:text-2xl"
                          />
                        </div>
                      )}
                  </div>

                  <div
                    className={clsx(
                      'flex-auto flex flex-col gap-y-1.5 lg:gap-y-2 2xl:gap-y-3',
                      cssModuleClasses['gvibv-item__content'],
                    )}
                  >
                    <div
                      className={clsx(
                        'w-full font-semibold text-base md:text-lg lg:text-xl xl:text-2xl',
                        cssModuleClasses['gvibv-item__scene-title'],
                      )}
                    >
                      <span>Bối cảnh {index + 1}</span>
                    </div>
                    {scene.content && (
                      <div
                        dangerouslySetInnerHTML={{ __html: scene.content }}
                        className={clsx(
                          'w-full line-clamp-2 md:line-clamp-3 lg:line-clamp-4',
                          cssModuleClasses['gvibv-item__scene-content'],
                        )}
                      ></div>
                    )}
                  </div>

                  <div className={clsx(cssModuleClasses['gvibv-item__btn-wrap'])}>
                    <ConfigProvider>
                      <Button
                        type="primary"
                        onClick={(e) => {
                          handleOpenModalUpdateScene(e, scene);
                        }}
                        className={cssModuleClasses['gvibv-item__btn']}
                        loading={getLoadingBtnUpdate(scene, index)}
                      >
                        <FontAwesomeIcon icon={faPenAlt} />
                      </Button>
                    </ConfigProvider>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="w-full flex justify-center">
          <Button
            type="primary"
            onClick={() => {
              onNextStep();
            }}
            loading={
              pendingGenerateVideoKling ||
              pendingUpdateScene ||
              pendingGeneratePromptToImageWithLeonardo ||
              pendingUpload ||
              pendingGetVideoHailuo ||
              pendingGenScenes ||
              pendingGenMediaScriptFinalVideo
            }
            disabled={!listImgScenes.length || listImgScenes.some((scene) => scene.videoId === null)}
          >
            Tạo video tổng hợp
          </Button>
        </div>
      </div>

      <ModalOverviewVideo
        open={isModalOverviewVideoOpen.value}
        onCancel={isModalOverviewVideoOpen.setFalse}
        dataVideoOverview={dataScene}
      />

      <ModalUpdateScene
        open={isModalUpdateSceneOpen.value}
        scene={dataScene}
        onCancel={isModalUpdateSceneOpen.setFalse}
        onGenerateImage={handleGenerateImage}
        onConfirmSaveScene={handleConfirmSaveScene}
      />

      <DrawerSelectModel
        open={isOpenDrawerSelectModel.value}
        onClose={isOpenDrawerSelectModel.setFalse}
        onSelectModel={handleSelectModel}
      />

      <DrawerSelectVoice
        open={isOpenDrawerSelectVoice.value}
        onClose={isOpenDrawerSelectVoice.setFalse}
        onSelectVoice={handleSelectVoice}
      />

      <DrawerSelectBackroundMusic
        open={isOpenDrawerSelectBackgroundMusic.value}
        onClose={isOpenDrawerSelectBackgroundMusic.setFalse}
        onSelectBackgroundMusic={handleSelectBackgroundMusic}
      />
    </>
  );
};

export default memo(GenerateVideosInBulk);
