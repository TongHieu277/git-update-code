'use client';

import type { UploadFile, UploadProps } from 'antd';
import type { EffectCallback, FC } from 'react';

import type { GenerateSpeechToSpeechReq } from '@/types/api/sound-module';
import type { SpeechSynthesisSpeechToSpeechProps } from '@/types/components';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { memo, useEffect, useRef, useState } from 'react';
// import RecordRTC from 'recordrtc';
import { useBoolean } from 'usehooks-ts';

import { faFile } from '@fortawesome/free-regular-svg-icons';
import { faArrowLeft, faDownload, faMicrophone, faMicrophoneSlash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, message, Progress, Select, Tooltip, Upload } from 'antd';

import {
  generateSpeechToSpeechElevenlab,
  resetResGenerateSpeechToSpeechElevenlab,
  soundModuleSelector,
} from '@/api/sound-module';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { cleanFormData } from '@/utils';

import cssModuleClasses from './SpeechToSpeech.module.scss';

const MAXIMUM_SECOND_RECORD_AUDIO = 60 * 5;

const checkMicrophonePermission = async () => {
  if (!navigator.permissions) {
    return 'unknown';
  }

  try {
    const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return permissionStatus.state; // "granted" | "denied" | "prompt"
  } catch (error) {
    console.error('Lỗi kiểm tra quyền microphone:', error);
    return 'unknown';
  }
};

const SpeechToSpeech: FC<SpeechSynthesisSpeechToSpeechProps> = () => {
  const t = useTranslations('SpeechSynthesis');
  const [formSTS] = Form.useForm();

  const dispatch = useAppDispatch();

  const { valuesFormSettingSpeechSynthesis, pendingGenerateSpeechToSpeechElevenlab } =
    useAppSelector(soundModuleSelector);

  const isShowInteractiveBoxRecordAudio = useBoolean(false);
  const isHasPermissionMicrophone = useBoolean(false);
  const isRecordingAudio = useBoolean(false);
  // const recorderRTCRef = useRef<RecordRTC | undefined>(undefined);
  const startTimeRef = useRef<number | null | undefined>(null);
  const timerId = useRef<ReturnType<typeof setInterval>>(null);
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  // const handleClickRecordAudio = (e: MouseEvent<HTMLDivElement>): void => {
  //   e.stopPropagation();
  //   isShowInteractiveBoxRecordAudio.setTrue();
  // };

  const handleClickBack = (): void => {
    isShowInteractiveBoxRecordAudio.setFalse();
  };

  const handleEnableMicroPhone = (): void => {
    window.navigator.mediaDevices.getUserMedia({ audio: true }).then(() => {
      isHasPermissionMicrophone.setTrue();
    });
  };

  const handleStopRecordingAudio = (): void => {
    // if (recorderRTCRef.current) {
    //   recorderRTCRef.current.stopRecording(() => {
    //     const fileAudioBlob = recorderRTCRef.current!.getBlob();
    // isHasAudioBlob.setValue(!!fileAudioBlob);
    // if (fileAudioBlob) {
    // isLoading.setFalse();
    // }
    // setAudioBlob(fileAudioBlob);
    // });
    // startTimeRef.current = undefined;
    // isRecordingAudio.setFalse();
    // isHasAudioBlob.setFalse();
    // setRecordedSeconds(0);
    // setAudioBlob(undefined);
    // }
  };

  const handleIntervalRecordAudio = (): void => {
    timerId.current = setInterval((): void => {
      if (startTimeRef.current !== undefined) {
        const elapsedTime = (Date.now() - Number(startTimeRef.current)) / 1000;

        if (elapsedTime >= MAXIMUM_SECOND_RECORD_AUDIO) {
          handleStopRecordingAudio();
        }
      }
    }, 1000);
  };

  const handleStartRecordAudio = (): void => {
    window.navigator.mediaDevices.getUserMedia({ audio: true }).then(async (stream) => {
      console.log('🚀 ~ window.navigator.mediaDevices.getUserMedia ~ stream:', stream);
      // recorderRTCRef.current = new RecordRTC(stream, {
      //   type: 'audio',
      //   mimeType: 'audio/ogg',
      //   desiredSampRate: 160000,
      //   numberOfAudioChannels: 1,
      //   recorderType: RecordRTC.StereoAudioRecorder,
      //   disableLogs: process.env.NODE_ENV === 'production',
      // });

      startTimeRef.current = Date.now();
      // recorderRTCRef.current.startRecording();

      handleIntervalRecordAudio();

      isRecordingAudio.setTrue();
    });
  };

  const handleChangeFileList: UploadProps['onChange'] = ({ file }) => {
    if (file.status === 'removed') {
      setFileList([]);
      return;
    }

    if (file.type === 'audio/mpeg') {
      setFileList([file]);
    } else {
      message.error('Chỉ cho phép tải lên file MP3');
    }
  };

  const handleGenerateSpeechToSpeech = (): void => {
    if (valuesFormSettingSpeechSynthesis && fileList.length > 0) {
      const { modelId } = valuesFormSettingSpeechSynthesis;

      if (modelId) {
        dispatch(
          generateSpeechToSpeechElevenlab({
            ...(cleanFormData({
              ...valuesFormSettingSpeechSynthesis,
              modelId: undefined,
              model: modelId,
            }) as GenerateSpeechToSpeechReq),
            file: fileList[0].originFileObj as File,
          }),
        );
      }
    }
  };

  useEffect((): ReturnType<EffectCallback> => {
    (async function checkPermission() {
      const status = await checkMicrophonePermission();

      if (status === 'granted') {
        isHasPermissionMicrophone.setTrue();
      }
    })();

    return () => {
      dispatch(resetResGenerateSpeechToSpeechElevenlab(undefined));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={clsx('w-full h-full', cssModuleClasses['sts__wrap'])}>
      <div className={clsx('flex flex-col h-full', cssModuleClasses['sts__container'])}>
        <div className={clsx('flex-1 flex justify-center items-center', cssModuleClasses['sts__above'])}>
          <div
            className={clsx('w-full lg:w-3/5 rounded-lg overflow-hidden p-4', cssModuleClasses['sts__interactive-box'])}
          >
            <Form autoComplete="off" form={formSTS}>
              {isShowInteractiveBoxRecordAudio.value ? (
                <div className="">
                  <div className="">
                    <Button size="small" icon={<FontAwesomeIcon icon={faArrowLeft} />} onClick={handleClickBack}>
                      <span className="font-medium"> {t('text_back')}</span>
                    </Button>
                  </div>

                  <div className="my-3">
                    {isHasPermissionMicrophone.value ? (
                      <>
                        {isRecordingAudio.value ? (
                          <div className="w-full flex justify-center">
                            <Button type="primary" onClick={handleStopRecordingAudio}>
                              <FontAwesomeIcon icon={faMicrophoneSlash} />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-x-1.5">
                            <Form.Item
                              name="selectAudioType"
                              className="w-48 "
                              style={{
                                marginBottom: 0,
                              }}
                              initialValue={0}
                            >
                              <Select
                                popupMatchSelectWidth={360}
                                prefix={<FontAwesomeIcon icon={faMicrophone} />}
                                options={[
                                  {
                                    value: 0,
                                    label: 'Default - Microphone (Readtek(R) Audio)',
                                  },
                                  {
                                    value: 1,
                                    label: 'Communications - Microphone (Readtek(R) Audio)',
                                  },
                                  {
                                    value: 2,
                                    label: 'Microphone (Readtek(R) Audio)',
                                  },
                                ]}
                              />
                            </Form.Item>

                            <Button type="primary" onClick={handleStartRecordAudio}>
                              {t('text_start')}
                            </Button>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex items-center justify-center">
                        <Button
                          className="flex items-center"
                          icon={<FontAwesomeIcon icon={faMicrophone} />}
                          type="primary"
                          onClick={handleEnableMicroPhone}
                        >
                          {t('text_enable_microphone')}
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end">
                    <div className="flex items-center">
                      <div className="font-medium">
                        <span>00:00</span>
                      </div>
                      <div className="">
                        <span>&nbsp;/&nbsp;</span>
                      </div>
                      <div className="font-medium">
                        <span>05:00</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Form.Item name="file">
                  <Upload.Dragger
                    fileList={fileList}
                    onChange={handleChangeFileList}
                    maxCount={1}
                    className={clsx('w-full', cssModuleClasses['upload-dragger__wrap'])}
                  >
                    <div className="ant-upload-drag-icon flex justify-center">
                      <div
                        className={clsx(
                          'rounded overflow-hidden bg-white w-9 h-9 p-2 flex justify-center items-center',
                          cssModuleClasses['upload-dragger__drag-icon'],
                        )}
                      >
                        <FontAwesomeIcon icon={faFile} />
                      </div>
                    </div>
                    <p className="ant-upload-text font-medium">{t('text_click_or_drag_file_to_this_area_to_upload')}</p>
                    <p className="ant-upload-hint">{t('text_audio_or_video_file_up_to_50MB')}</p>

                    <div
                      className={clsx(
                        'my-3 flex justify-center items-center',
                        cssModuleClasses['upload-dragger__drag-text-or'],
                      )}
                    >
                      {/* <div className="font-medium bg-white flex justify-center items-center rounded-xl overflow-hidden p-2 cursor-default pointer-events-none text-xs">
                        <span>{t('text_or')}</span>
                      </div> */}
                    </div>

                    {/* <div className={clsx('flex justify-center', cssModuleClasses['upload-dragger__record-audio'])}>
                      <div
                        className={clsx(
                          'flex items-center gap-x-2 bg-white px-3 whitespace-nowrap rounded overflow-hidden h-8',
                          cssModuleClasses['record-audio__wrap'],
                        )}
                        onClick={handleClickRecordAudio}
                      >
                        <FontAwesomeIcon icon={faMicrophone} />

                        <div className="font-medium">
                          <span>{t('text_record_audio')}</span>
                        </div>
                      </div>
                    </div> */}
                  </Upload.Dragger>
                </Form.Item>
              )}
            </Form>
          </div>
        </div>

        <div className="flex items-center flex-wrap lg:flex-nowrap flex-col-reverse lg:flex-row lg:gap-x-1.5 gap-y-2">
          <div className="w-full flex-1 flex items-center justify-between">
            <div className="flex gap-x-1.5 items-center">
              <div className="text-xs overflow-hidden">
                <Progress type="circle" size={24} percent={5} />
              </div>
              <div className="text-xs text-gray-500">
                <span>9,809</span>
                <span>&nbsp;credits remaining</span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <div className={clsx('text-xs text-gray-500', cssModuleClasses[''])}>
                <span>0</span>
                <span>&nbsp;/&nbsp;5000&nbsp;{t('text_characters')}</span>
              </div>
              <div className="">
                <Tooltip trigger={['hover', 'focus']} title={t('text_download_previous_in_history_tab')}>
                  <Button>
                    <FontAwesomeIcon icon={faDownload} className="text-xs text-gray-500" />
                  </Button>
                </Tooltip>
              </div>
            </div>
          </div>
          <div className="flex items-center w-full lg:w-fit">
            <Button
              type="primary"
              block
              disabled={!valuesFormSettingSpeechSynthesis || fileList.length <= 0}
              loading={pendingGenerateSpeechToSpeechElevenlab}
              onClick={handleGenerateSpeechToSpeech}
            >
              {t('text_generate_speech')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(SpeechToSpeech);
