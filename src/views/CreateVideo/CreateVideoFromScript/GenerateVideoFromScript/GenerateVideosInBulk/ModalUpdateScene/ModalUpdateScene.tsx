'use client';

import type { FC, MouseEvent } from 'react';

import type { ModalUpdateSceneVideoToBuildChannelsProps } from '@/types/components';

import { clsx } from 'clsx';
import { memo, useEffect } from 'react';
import { useBoolean } from 'usehooks-ts';

import { faEye } from '@fortawesome/free-regular-svg-icons';
import { faArrowsRotate, faDownload, faPhotoVideo } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input, Modal } from 'antd';
import Image from 'next/image';

import { createImageSelector } from '@/api/create-image';
import { createVideoSelector } from '@/api/create-video';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getImageUrlFromPathFile } from '@/views/CreaterImage/action';

import { ModalOverviewVideo } from '../ModalOverviewVideo';

import { downloadFileZip } from '@/api/sound-module';
import cssModuleClasses from './ModalUpdateScene.module.scss';

const ModalUpdateScene: FC<ModalUpdateSceneVideoToBuildChannelsProps> = ({
  scene,
  onConfirmSaveScene,
  onGenerateImage,
  ...props
}) => {
  const dispatch = useAppDispatch();
  const [formUS] = Form.useForm();

  const {
    pendingGenerateVideoKling,
    pendingUpload: pendingGetVideoHailuo,
    resUpdateSceneInPart,
    loadingSocketVideo,
  } = useAppSelector(createVideoSelector);
  const { pendingGeneratePromptToImageWithLeonardo, pendingUpload } = useAppSelector(createImageSelector);

  const isModalOverviewVideo = useBoolean(false);

  const handleRegenerateImage = async (): Promise<void> => {
    try {
      const values = await formUS.validateFields();
      if (scene) {
        onGenerateImage(
          {
            ...scene,
            imagePrompt: values['imagePrompt']?.trim(),
            videoPrompt: values['videoPrompt']?.trim(),
            content: values['subTitle']?.trim(),
          },
          true,
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  // const handleDownload = async (
  //   dataFile: { url: string; thumb: string; id: number }[],
  //   defaultFileName: string,
  // ): Promise<void> => {
  //   const res = await axios.get(dataFile[0].url, {
  //     responseType: 'blob',
  //     withCredentials: false,
  //   });

  //   const url = URL.createObjectURL(new Blob([res as unknown as Blob]));

  //   const link = document.createElement('a');
  //   link.href = url;
  //   link.download = dataFile[0].url?.split('/').pop() || defaultFileName;
  //   document.body.appendChild(link);
  //   link.click();

  //   document.body.removeChild(link);
  //   URL.revokeObjectURL(url);
  // };

  // const handleDownloadVideo = async (): Promise<void> => {
  //   try {
  //     if (scene && scene.video && scene.video.pathFile) {
  //       const dataFile = getImageUrlFromPathFile(scene.video.pathFile);

  //       if (dataFile && dataFile.length > 0) {
  //         handleDownload(dataFile, dayjs().valueOf() + 'video.mp4');
  //       }
  //     }
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  const handleDownloadImg = (sceneId: number) => {
    dispatch(downloadFileZip({ sceneId }));
  };

  const handlePreviewVideo = (): void => {
    isModalOverviewVideo.setTrue();
  };

  const handleOk = (): void => {
    if (scene) {
      onConfirmSaveScene({
        ...scene,
      });

      if (props.onCancel) {
        props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
      }
    }
  };

  useEffect((): void => {
    if (!props.open) {
      formUS.resetFields();
    } else if (scene) {
      formUS.setFieldsValue({
        imagePrompt: scene.imagePrompt,
        videoPrompt: scene.videoPrompt,
        subTitle: scene.content,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open, scene]);

  return (
    <Modal
      {...props}
      centered
      destroyOnClose
      title={
        <div className="flex justify-center items-center gap-x-2 text-base lg:text-lg xl:text-xl">
          <FontAwesomeIcon icon={faPhotoVideo} />
          <span>Cập nhật bối cảnh</span>
        </div>
      }
      className={clsx(cssModuleClasses['mus__wrap'])}
      classNames={{
        body: clsx(
          'flex flex-col gapy-y-3 md:gap-y-4 lg:flex-row lg:gap-y-0 lg:gap-x-6 2xl:gap-x-8',
          cssModuleClasses['mus__body'],
        ),
        content: cssModuleClasses['mus__content'],
        header: cssModuleClasses['mus__header'],
      }}
      onOk={handleOk}
      okButtonProps={{
        loading:
          pendingGeneratePromptToImageWithLeonardo ||
          pendingGenerateVideoKling ||
          pendingGetVideoHailuo ||
          pendingUpload ||
          loadingSocketVideo,
      }}
      cancelButtonProps={{
        disabled:
          pendingGeneratePromptToImageWithLeonardo ||
          pendingGenerateVideoKling ||
          pendingGetVideoHailuo ||
          pendingUpload ||
          loadingSocketVideo,
      }}
    >
      {scene &&
        scene.image &&
        getImageUrlFromPathFile(scene.image.pathFile) &&
        getImageUrlFromPathFile(scene.image.pathFile)!.length > 0 && (
          <>
            <div className={clsx('flex flex-row items-center gap-x-3 lg:gap-x-4', cssModuleClasses['mus-img__wrap'])}>
              <div
                className={clsx('rounded h-fit lg:rounded-md overflow-hidden', cssModuleClasses['mus-img__content'])}
                style={{
                  aspectRatio:
                    (resUpdateSceneInPart?.width || scene.image.width) /
                    (resUpdateSceneInPart?.height || scene.image.height),
                }}
              >
                <Image
                  src={getImageUrlFromPathFile(resUpdateSceneInPart?.pathFile || scene.image.pathFile)![0].url}
                  alt=""
                  width={resUpdateSceneInPart?.width || scene.image.width || 512}
                  height={resUpdateSceneInPart?.height || scene.image.height || 512}
                  className="w-full block h-full transition-transform hover:scale-110"
                  unoptimized
                />
              </div>

              <div className={clsx('flex flex-col justify-center gap-y-3', cssModuleClasses['mus-img__list-action'])}>
                <Button
                  disabled={
                    pendingGeneratePromptToImageWithLeonardo ||
                    pendingGenerateVideoKling ||
                    pendingGetVideoHailuo ||
                    pendingUpload ||
                    loadingSocketVideo
                  }
                  className={clsx('w-8', cssModuleClasses['mus-img__item-action'])}
                  onClick={handlePreviewVideo}
                >
                  <FontAwesomeIcon icon={faEye} />
                </Button>
                <Button
                  className={clsx('w-8', cssModuleClasses['mus-img__item-action'])}
                  onClick={handleRegenerateImage}
                  loading={
                    pendingGeneratePromptToImageWithLeonardo ||
                    pendingGenerateVideoKling ||
                    pendingGetVideoHailuo ||
                    pendingUpload ||
                    loadingSocketVideo
                  }
                >
                  {pendingGeneratePromptToImageWithLeonardo ||
                  pendingGenerateVideoKling ||
                  pendingGetVideoHailuo ||
                  pendingUpload ||
                  loadingSocketVideo ? null : (
                    <FontAwesomeIcon icon={faArrowsRotate} />
                  )}
                </Button>
                <Button
                  className={clsx('w-8', cssModuleClasses['mus-img__item-action'])}
                  onClick={() => handleDownloadImg(scene.id)}
                >
                  <FontAwesomeIcon icon={faDownload} />
                </Button>
              </div>
            </div>

            <div className={clsx('flex-auto', cssModuleClasses['mus-prompt__wrap'])}>
              <Form form={formUS} layout="vertical" className={clsx(cssModuleClasses['mus-prompt__form'])}>
                <Form.Item
                  name="subTitle"
                  label="Phụ đề:"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: 'Vui lòng nhập phụ đề!',
                    },
                  ]}
                >
                  <Input.TextArea autoSize={{ minRows: 3, maxRows: 8 }} placeholder="Nhập prompt video" />
                </Form.Item>

                <Form.Item
                  name="imagePrompt"
                  label="Prompt hình ảnh:"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: 'Vui lòng nhập prompt hình ảnh!',
                    },
                  ]}
                >
                  <Input.TextArea autoSize={{ minRows: 3, maxRows: 8 }} placeholder="Nhập prompt hình ảnh" />
                </Form.Item>

                <Form.Item
                  name="videoPrompt"
                  label="Prompt video:"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: 'Vui lòng nhập prompt video!',
                    },
                  ]}
                >
                  <Input.TextArea autoSize={{ minRows: 3, maxRows: 8 }} placeholder="Nhập prompt video" />
                </Form.Item>
              </Form>
            </div>

            <ModalOverviewVideo
              dataVideoOverview={scene}
              open={isModalOverviewVideo.value}
              onCancel={isModalOverviewVideo.setFalse}
            />
          </>
        )}
    </Modal>
  );
};

export default memo(ModalUpdateScene);
