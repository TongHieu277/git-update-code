'use client';

import type { EffectCallback, FC } from 'react';

// import type { AddAudioRequest } from 'types/api/audio';
// import type { ModalRecordProps } from 'types/components';

import { faRecordVinyl } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, message, Modal, Popconfirm, Spin } from 'antd';
import { useEffect, useRef, useState } from 'react';
// import { useTranslation } from 'react-i18next';
import RecordRTC from 'recordrtc';
import { useBoolean } from 'usehooks-ts';

// import { addCall, callSelector } from 'api/call-managent';
// import {
//   AudioSource,
//   CriteriaGroupType,
//   RoleActionGroup,
//   RoleActionKey,
//   RoleType,
//   convertAudioSourceFromValueToName,
// } from 'config/enum';
// import { useAppDispatch, useAppSelector, useBoolean } from 'hooks';
// import { cleanFormData } from '@/utils';

// import { ButtonCustom } from 'components/ButtonCustom';
// import { SelectCriteriaGroup } from 'components/Select/SelectCriteriaGroup';
import { uploadFileByChat } from '@/api/chat';
import { ChatSource } from '@/config/enum';
import { useAppDispatch } from '@/hooks';
import { ModalRecordAudioProps } from '@/types/components';
import { generateString } from '@/utils';
import { useTranslations } from 'next-intl';

const DEFAULT_MAXIMUM_SECONDS_AUDIO = 3600;

const ModalRecord: FC<ModalRecordAudioProps> = ({ isOpen, onCancel }) => {
  const t = useTranslations('ChatPage');

  const dispatch = useAppDispatch();

  const isLoading = useBoolean(false);
  const isHasAudioBlob = useBoolean(false);
  const isRecording = useBoolean(false);
  const isPauseRecording = useBoolean(false);
  const [maximumSecondsAudio] = useState<number>(DEFAULT_MAXIMUM_SECONDS_AUDIO);
  const [recordedSeconds, setRecordedSeconds] = useState<number>(0);
  const [audioBlob, setAudioBlob] = useState<Blob>();
  const timerId = useRef<ReturnType<typeof setInterval>>(null);
  const startTimeRef = useRef<number | null | undefined>(null);
  const recorderRTCRef = useRef<RecordRTC>(null);
  const [lastRecordedTime, setLastRecordedTime] = useState<number | null | undefined>(0);

  // const handleInputChangeSecondsAudio = (e: ChangeEvent<HTMLInputElement>): void => {
  //   setMaximumSecondsAudio(
  //     !Number.isNaN(Number(e.target.value)) ? Number(e.target.value) : DEFAULT_MAXIMUM_SECONDS_AUDIO,
  //   );
  // };

  const handleCancelStopRecording = () => {
    onCancel();
  };

  const handleIntervalRecord = (): void => {
    timerId.current = setInterval((): void => {
      if (startTimeRef.current !== undefined) {
        const elapsedTime = (Date.now() - Number(startTimeRef.current)) / 1000;

        setRecordedSeconds(elapsedTime);
      }
    }, 1000);
  };

  const handleClearInterval = (): void => {
    if (timerId.current) {
      clearInterval(timerId.current);
    }
  };

  const handleStopRecording = (): void => {
    if (recorderRTCRef.current) {
      recorderRTCRef.current.stopRecording(() => {
        const fileAudioBlob = recorderRTCRef.current?.getBlob();

        isHasAudioBlob.setValue(!!fileAudioBlob);
        if (fileAudioBlob) {
          isLoading.setFalse();
        }
        setAudioBlob(fileAudioBlob);
      });
      startTimeRef.current = undefined;
      isRecording.setFalse();
      isHasAudioBlob.setFalse();
      setRecordedSeconds(0);
      setAudioBlob(undefined);
    }
  };

  const handleResetDataRecorderRTC = (): void => {
    if (recorderRTCRef.current) {
      recorderRTCRef.current.reset();
    }
  };

  const handleClickStartRecord = async () => {
    handleStopRecording();

    handleResetDataRecorderRTC();

    if (window.navigator.mediaDevices && window.navigator.mediaDevices.getUserMedia) {
      window.navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then(async (stream) => {
          recorderRTCRef.current = new RecordRTC(stream, {
            type: 'audio',
            mimeType: 'audio/ogg',
            desiredSampRate: 160000,
            numberOfAudioChannels: 1,
            recorderType: RecordRTC.StereoAudioRecorder,
            disableLogs: process.env.NODE_ENV === 'production',
          });

          startTimeRef.current = Date.now();
          recorderRTCRef.current.startRecording();

          handleIntervalRecord();

          isRecording.setTrue();
        })
        .catch(() => {
          isRecording.setFalse();

          handleStopRecording();
          isLoading.setFalse();
          handleResetDataRecorderRTC();

          message.error(t('text_turn_microphone'));

          // throw new Error(error);
        });
    }
  };

  const handleClickPauseRecord = (): void => {
    if (recorderRTCRef.current && timerId.current) {
      handleClearInterval();
      recorderRTCRef.current.pauseRecording();
      isPauseRecording.setTrue();
      setLastRecordedTime(recordedSeconds * 1000);
    }
  };

  const handleClickResumeRecord = (): void => {
    isPauseRecording.setFalse();
    if (recorderRTCRef.current) {
      startTimeRef.current = Date.now() - lastRecordedTime!;

      handleIntervalRecord();

      recorderRTCRef.current.resumeRecording();
    }
  };

  const handleSubmitForm = (): void => {
    if (recorderRTCRef.current && recorderRTCRef.current.getBlob()) {
      dispatch(
        uploadFileByChat({
          file: new File([recorderRTCRef.current.getBlob()], `${generateString(5)}.ogg`, { type: 'audio/ogg' }),
          source: ChatSource.GEMINI,
        }),
      );
      recorderRTCRef.current.reset();
      handleCancelStopRecording();
    }
  };

  const formatTime = (recordedSeconds: number): string => {
    if (recordedSeconds < 60) {
      return `${recordedSeconds} ${t('text_seconds')}`;
    } else {
      const minutes = Math.floor(recordedSeconds / 60);
      const seconds = recordedSeconds % 60;
      return `${minutes} ${t('text_minutes')} ${seconds} ${t('text_seconds')}`;
    }
  };

  const handleStopAudio = () => {
    handleStopRecording();

    isLoading.setTrue();

    isPauseRecording.setFalse();
  };

  // const marksSlider = useMemo((): SliderSingleProps['marks'] => {
  //   if (typeof maximumSecondsAudio === 'number') {
  //     const days = Math.floor(maximumSecondsAudio / (3600 * 24));
  //     const hours = Math.floor((maximumSecondsAudio % (3600 * 24)) / 3600);
  //     const minutes = Math.floor((maximumSecondsAudio % 3600) / 60);
  //     const remainingSeconds = maximumSecondsAudio % 60;

  //     return {
  //       0: '0s',
  //     };
  //   }

  //   return {
  //     0: '0s',
  //     DEFAULT_MAXIMUM_SECONDS_AUDIO: {
  //       style: {
  //         left: '100%',
  //       },
  //       label: `${DEFAULT_MAXIMUM_SECONDS_AUDIO}s`,
  //     },
  //   };
  // }, [maximumSecondsAudio]);

  useEffect((): void => {
    if (isRecording.value && recordedSeconds > 0 && recordedSeconds > maximumSecondsAudio) {
      handleStopRecording();

      isLoading.setTrue();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording.value, recordedSeconds]);

  useEffect((): ReturnType<EffectCallback> => {
    return () => {
      if (isRecording.value) {
        handleClearInterval();
      }
    };
  }, [isRecording.value]);

  return (
    <Modal
      open={isOpen}
      onCancel={handleCancelStopRecording}
      width="45%"
      centered
      title={
        <div className="flex justify-center items-center font-semibold text-xl">
          <FontAwesomeIcon icon={faRecordVinyl} />
          <span className="ml-2">{t('text_title_record_audio')}</span>
        </div>
      }
      footer={
        null
        // <>
        //   <Button onClick={handleCancelStopRecording}>{t('text_cancel')}</Button>

        //   <Button type="primary" disabled={!isHasAudioBlob.value} onClick={handleSubmitForm}>
        //     {t('confirm')}
        //   </Button>
        // </>
      }
      destroyOnClose
    >
      <div className="flex justify-between gap-6">
        <div className="border rounded border-stone-300 border-solid p-4 flex-1 flex flex-col justify-between">
          {isRecording.value && (
            <div className="my-3 text-center font-medium text-xl">{formatTime(Number(recordedSeconds.toFixed(0)))}</div>
          )}

          {isLoading.value && (
            <div className="mb-7 text-center">
              <div className="mb-2">{t('text_processing')}</div>
              <Spin />
            </div>
          )}

          {isHasAudioBlob.value && audioBlob && (
            <div className="flex justify-center items-center my-4">
              <audio controls>
                <source src={URL.createObjectURL(audioBlob)} type="audio/ogg" />
                {t('text_support')}
              </audio>
            </div>
          )}

          <div className="flex justify-center gap-4">
            {isRecording.value && (
              <Button
                type="primary"
                className="h-auto flex justify-center items-center"
                onClick={isPauseRecording.value ? handleClickResumeRecord : handleClickPauseRecord}
              >
                {isPauseRecording.value ? t('text_continute') : t('text_pause')}
                {/* <FontAwesomeIcon icon={isPauseRecording.value ? faPlayCircle : faPauseCircle} className="text-lg" /> */}
              </Button>
            )}

            {isRecording.value ? (
              <Popconfirm title={t('text_title_confirm_stop_audio')} onConfirm={handleStopAudio} placement="top">
                <Button type="primary" className="h-auto" disabled={!isRecording.value} loading={isLoading.value}>
                  {t('text_stop')}
                </Button>
              </Popconfirm>
            ) : (
              !isLoading.value && (
                <>
                  <Button type="primary" className="h-auto" onClick={handleClickStartRecord}>
                    {t('text_record')}
                  </Button>

                  <Button type="primary" disabled={!isHasAudioBlob.value} onClick={handleSubmitForm}>
                    {t('text_confirm')}
                  </Button>

                  <Button onClick={handleCancelStopRecording}>{t('text_cancel')}</Button>
                </>
              )
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ModalRecord;
