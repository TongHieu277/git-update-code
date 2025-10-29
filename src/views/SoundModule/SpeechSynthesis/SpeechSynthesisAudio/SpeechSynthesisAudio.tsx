'use client';

import type { FC, MouseEvent, ReactNode } from 'react';

import type { SpeechSynthesisPathFileType } from '@/types/api/sound-module';

import { clsx } from 'clsx';
import dayjs from 'dayjs';
import { memo, useEffect, useMemo, useRef } from 'react';
import { useBoolean } from 'usehooks-ts';

import { faDownload, faPauseCircle, faPlayCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Slider } from 'antd';

import { soundModuleSelector } from '@/api/sound-module';
import { useAppSelector } from '@/hooks';
import { usePathname } from '@/i18n/routing';

import { TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_02 } from '@/config/constants';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { checkIsJson } from '@/utils';

import cssModuleClasses from './SpeechSynthesisAudio.module.scss';

enum ACTIONS_AUDIO {
  PLAY,
  PAUSE,
  REWIND,
  FAST,
}

const formatTime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return [
    hours.toString().padStart(2, '0'),
    minutes.toString().padStart(2, '0'),
    remainingSeconds.toString().padStart(2, '0'),
  ].join(':');
};

const SpeechSynthesisAudio: FC = () => {
  const nextPathName = usePathname();

  const {
    resGenerateSpeechToSpeechElevenlab,
    resGenerateTextToSpeechElevenlab,
    resModelElevenlab,
    selectedHisstorySpeechSynthesis,
  } = useAppSelector(soundModuleSelector);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isAudioPaused = useBoolean(true);

  const handleActionAudio = (e: MouseEvent<HTMLButtonElement>, action: ACTIONS_AUDIO): void => {
    e.stopPropagation();

    if (audioRef.current) {
      switch (action) {
        case ACTIONS_AUDIO.PLAY:
          if (audioRef.current.currentTime === audioRef.current.duration) {
            audioRef.current.currentTime = 0;
          }

          audioRef.current.play();
          isAudioPaused.setFalse();
          break;

        case ACTIONS_AUDIO.PAUSE:
          audioRef.current.pause();
          isAudioPaused.setTrue();
          break;

        case ACTIONS_AUDIO.REWIND:
        case ACTIONS_AUDIO.FAST:
          if (action === ACTIONS_AUDIO.REWIND) {
            audioRef.current.currentTime = Math.max(audioRef.current.currentTime - 10, 0);
          } else {
            audioRef.current.currentTime = Math.min(audioRef.current.currentTime + 10, audioRef.current.duration);
          }

          const audioSliderTrackElement: HTMLDivElement | null = document.querySelector(
            `div.${cssModuleClasses['audio-slider']} div.ant-slider-track`,
          );
          const audioSliderHandleElement: HTMLDivElement | null = document.querySelector(
            `div.${cssModuleClasses['audio-slider']} div.ant-slider-handle`,
          );

          if (audioSliderTrackElement && audioSliderHandleElement) {
            const percentTime = (audioRef.current.currentTime / audioRef.current.duration) * 100;

            if (action === ACTIONS_AUDIO.REWIND) {
              audioSliderTrackElement.style.width = Math.max(percentTime - 10, 0) + '%';
              audioSliderHandleElement.style.left = Math.max(percentTime - 10, 0) + '%';
            } else {
              audioSliderHandleElement.style.left = Math.min(percentTime + 10, 100) + '%';
              audioSliderTrackElement.style.width = Math.min(percentTime + 10, 100) + '%';
            }
          }
          break;

        default:
          break;
      }
    }
  };

  const handleAudioSliderChange = (value: number): void => {
    if (audioRef.current) {
      audioRef.current.currentTime = (value / 100) * audioRef.current.duration;
    }
  };

  const handleAudioTimeUpdate = (): void => {
    if (audioRef.current) {
      const audioSliderTrackElement: HTMLDivElement | null = document.querySelector(
        `div.${cssModuleClasses['audio-slider']} div.ant-slider-track`,
      );
      const audioSliderHandleElement: HTMLDivElement | null = document.querySelector(
        `div.${cssModuleClasses['audio-slider']} div.ant-slider-handle`,
      );

      if (audioSliderTrackElement && audioSliderHandleElement) {
        const percentTime = (audioRef.current.currentTime / audioRef.current.duration) * 100;

        audioSliderTrackElement.style.width = percentTime + '%';
        audioSliderHandleElement.style.left = percentTime + '%';
      }

      const audioCurrentTimeElement: HTMLSpanElement | null = document.querySelector(
        `div.${cssModuleClasses['time-line__start']} span`,
      );

      if (audioCurrentTimeElement) {
        audioCurrentTimeElement.textContent = formatTime(audioRef.current.currentTime);
      }

      if (audioRef.current.ended) {
        isAudioPaused.setTrue();
      }
    }
  };

  const resSpeechSynthesisByPathname = useMemo(() => {
    if (selectedHisstorySpeechSynthesis) {
      return selectedHisstorySpeechSynthesis;
    }

    return nextPathName.includes(PRIVATE_ROUTERS.SOUND_MODULE.SPEECH_SYNTHESIS.TEXT_TO_SPEECH)
      ? resGenerateTextToSpeechElevenlab
      : resGenerateSpeechToSpeechElevenlab;
  }, [
    resGenerateSpeechToSpeechElevenlab,
    resGenerateTextToSpeechElevenlab,
    nextPathName,
    selectedHisstorySpeechSynthesis,
  ]);

  const dataGeneratedFromRes = useMemo(() => {
    if (resSpeechSynthesisByPathname && checkIsJson(resSpeechSynthesisByPathname.pathFile)) {
      return JSON.parse(resSpeechSynthesisByPathname.pathFile) as SpeechSynthesisPathFileType;
    }

    return undefined;
  }, [resSpeechSynthesisByPathname]);

  const dataGeneratedAudio = useMemo(() => {
    if (
      dataGeneratedFromRes &&
      dataGeneratedFromRes.generated_audios &&
      dataGeneratedFromRes.generated_audios.length > 0
    ) {
      return dataGeneratedFromRes.generated_audios[0];
    }

    return undefined;
  }, [dataGeneratedFromRes]);

  const modelSpeechSynthesis = useMemo((): ReactNode => {
    if (
      resModelElevenlab &&
      resModelElevenlab.data &&
      resModelElevenlab.data.length > 0 &&
      resSpeechSynthesisByPathname
    ) {
      return (
        resModelElevenlab.data.find(({ model_id }) => model_id === resSpeechSynthesisByPathname?.model)?.name || null
      );
    }

    return null;
  }, [resSpeechSynthesisByPathname, resModelElevenlab]);

  useEffect((): void => {
    if (selectedHisstorySpeechSynthesis && audioRef.current) {
      if (audioRef.current.currentTime === audioRef.current.duration) {
        audioRef.current.currentTime = 0;
      }

      audioRef.current.play();
      isAudioPaused.setFalse();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHisstorySpeechSynthesis]);

  return (
    <>
      {resSpeechSynthesisByPathname && (
        <div className={cssModuleClasses['ssa__wrap']}>
          <div className={clsx('flex items-start gap-x-2 justify-between p-3', cssModuleClasses['ssa__container'])}>
            <div className={clsx('flex flex-col gap-y-1 basis-1/4', cssModuleClasses['ssa__general-infor'])}>
              <div className={clsx('line-clamp-1 font-medium', cssModuleClasses['general-infor__prompt'])}>
                <span>{resSpeechSynthesisByPathname?.prompt}</span>
              </div>

              <div
                className={clsx(
                  'flex items-center gap-x-1.5 line-clamp-1 text-xs',
                  cssModuleClasses['general-infor__other-infor'],
                )}
              >
                <span>{modelSpeechSynthesis}</span>
                <span>-</span>
                <span>
                  {dayjs(resSpeechSynthesisByPathname?.createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_02)}
                </span>
              </div>
            </div>

            <div className={clsx('flex flex-col flex-1 overflow-hidden', cssModuleClasses['ssa__audio-action'])}>
              <div
                className={clsx(
                  'items-center hidden lg:flex gap-x-2 justify-center',
                  cssModuleClasses['audio-action__wrap'],
                )}
              >
                <button
                  className={clsx(
                    'cursor-pointer bg-transparent outline-none border-none w-9 h-9',
                    cssModuleClasses['audio-action__rewind'],
                  )}
                  onClick={(e) => {
                    handleActionAudio(e, ACTIONS_AUDIO.REWIND);
                  }}
                >
                  <svg
                    height="1.1rem"
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M4.33386 10C4.34525 10.0003 4.35662 10.0003 4.36795 10H8.25C8.66421 10 9 9.66421 9 9.25C9 8.83579 8.66421 8.5 8.25 8.5H5.43993C6.58986 6.11553 9.20412 4.5 12.0053 4.5C15.1589 4.5 17.8842 6.55843 18.9892 9.51275C19.1343 9.90072 19.5665 10.0976 19.9544 9.95247C20.3424 9.80735 20.5393 9.37521 20.3941 8.98725C19.0902 5.50112 15.8407 3 12.0053 3C8.96442 3 6.05937 4.59129 4.5 7.09919V4.75C4.5 4.33579 4.16421 4 3.75 4C3.33579 4 3 4.33579 3 4.75V9.25C3 9.66421 3.33579 10 3.75 10H4.33386Z"
                      fill="currentColor"
                    ></path>
                    <path
                      d="M7.66406 20.1558V13.9858H7.62598L6.75635 14.6016C6.4834 14.7793 6.32471 14.8364 6.14062 14.8364C5.7915 14.8364 5.53125 14.5762 5.53125 14.2271C5.53125 13.9604 5.69629 13.7256 6.02002 13.5098L7.15625 12.7163C7.61328 12.4053 7.9751 12.2783 8.33057 12.2783C8.94629 12.2783 9.35889 12.7036 9.35889 13.3447V20.1558C9.35889 20.7397 9.04785 21.0762 8.5083 21.0762C7.9751 21.0762 7.66406 20.7334 7.66406 20.1558Z"
                      fill="currentColor"
                    ></path>
                    <path
                      d="M10.8569 16.8804V16.4741C10.8569 13.8716 12.1011 12.1704 14.1641 12.1704C16.2334 12.1704 17.4522 13.8525 17.4522 16.4741V16.8804C17.4522 19.4766 16.1953 21.1841 14.1387 21.1841C12.0821 21.1841 10.8569 19.4956 10.8569 16.8804ZM12.5708 16.4805V16.8677C12.5708 18.6958 13.1675 19.7876 14.1514 19.7876C15.1353 19.7876 15.7319 18.6958 15.7319 16.8677V16.4805C15.7319 14.6587 15.1353 13.5669 14.1514 13.5669C13.1675 13.5669 12.5708 14.6523 12.5708 16.4805Z"
                      fill="currentColor"
                    ></path>
                  </svg>
                </button>
                <button
                  className={clsx(
                    'cursor-pointer bg-transparent outline-none border-none w-10 h-10',
                    cssModuleClasses['audio-action__play-pause'],
                  )}
                  onClick={(e) => {
                    handleActionAudio(e, isAudioPaused.value ? ACTIONS_AUDIO.PLAY : ACTIONS_AUDIO.PAUSE);
                  }}
                >
                  <div className={clsx('w-full h-full', cssModuleClasses['play-pause__icon'])}>
                    <FontAwesomeIcon
                      icon={isAudioPaused.value ? faPlayCircle : faPauseCircle}
                      style={{ width: 40, height: 40 }}
                    />
                  </div>
                </button>
                <button
                  className={clsx(
                    'cursor-pointer bg-transparent outline-none border-none w-9 h-9',
                    cssModuleClasses['audio-action__fast-forward'],
                  )}
                  onClick={(e) => {
                    handleActionAudio(e, ACTIONS_AUDIO.FAST);
                  }}
                >
                  <svg
                    height="1.1rem"
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M3.60615 8.98725C4.91012 5.50112 8.15961 3 11.995 3C15.0359 3 17.9409 4.59129 19.5003 7.09919V4.75C19.5003 4.33579 19.8361 4 20.2503 4C20.6645 4 21.0003 4.33579 21.0003 4.75V9.25C21.0003 9.66421 20.6645 10 20.2503 10H15.7503C15.3361 10 15.0003 9.66421 15.0003 9.25C15.0003 8.83579 15.3361 8.5 15.7503 8.5H18.5604C17.4104 6.11553 14.7962 4.5 11.995 4.5C8.84135 4.5 6.11613 6.55843 5.01108 9.51275C4.86597 9.90072 4.43382 10.0976 4.04586 9.95247C3.6579 9.80735 3.46103 9.37521 3.60615 8.98725Z"
                      fill="currentColor"
                    ></path>
                    <path
                      d="M8.16408 20.1558V13.9858H8.126L7.25637 14.6016C6.98342 14.7793 6.82473 14.8364 6.64065 14.8364C6.29152 14.8364 6.03127 14.5762 6.03127 14.2271C6.03127 13.9604 6.19631 13.7256 6.52004 13.5098L7.65627 12.7163C8.1133 12.4053 8.47512 12.2783 8.83059 12.2783C9.44631 12.2783 9.85891 12.7036 9.85891 13.3447V20.1558C9.85891 20.7397 9.54787 21.0762 9.00832 21.0762C8.47512 21.0762 8.16408 20.7334 8.16408 20.1558Z"
                      fill="currentColor"
                    ></path>
                    <path
                      d="M11.357 16.8804V16.4741C11.357 13.8716 12.6011 12.1704 14.6641 12.1704C16.7334 12.1704 17.9522 13.8525 17.9522 16.4741V16.8804C17.9522 19.4766 16.6953 21.1841 14.6387 21.1841C12.5821 21.1841 11.357 19.4956 11.357 16.8804ZM13.0708 16.4805V16.8677C13.0708 18.6958 13.6675 19.7876 14.6514 19.7876C15.6353 19.7876 16.232 18.6958 16.232 16.8677V16.4805C16.232 14.6587 15.6353 13.5669 14.6514 13.5669C13.6675 13.5669 13.0708 14.6523 13.0708 16.4805Z"
                      fill="currentColor"
                    ></path>
                  </svg>
                </button>
              </div>

              <div className={clsx('flex items-center gap-x-1.5', cssModuleClasses['audio-action__time-line'])}>
                <div className={clsx('text-xs', cssModuleClasses['time-line__start'])}>
                  <span>00:00</span>
                </div>
                <div className={clsx('flex-1 flex flex-col', cssModuleClasses['time-line__audio-slider'])}>
                  <Slider
                    min={0}
                    max={100}
                    onChange={handleAudioSliderChange}
                    className={clsx('w-full', cssModuleClasses['audio-slider'])}
                  />

                  <audio
                    src={dataGeneratedAudio?.url}
                    ref={audioRef}
                    className="hidden"
                    onTimeUpdate={handleAudioTimeUpdate}
                    controls
                  />
                </div>
                <div className={clsx('text-xs', cssModuleClasses['time-line__duration'])}>
                  {dataGeneratedAudio && <span>{formatTime(dataGeneratedAudio?.duration)}</span>}
                </div>
              </div>
            </div>

            <div
              className={clsx('basis-1/4 flex justify-end items-center gap-x-2', cssModuleClasses['ssa__other-action'])}
            >
              <div className="font-medium inline-flex justify-center items-center text-sm rounded-lg overflow-hidden w-9 h-9 cursor-pointer hover:bg-[rgba(0,0,23,.043)]">
                <FontAwesomeIcon icon={faDownload} />
              </div>

              <div className={clsx(cssModuleClasses[''])}></div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default memo(SpeechSynthesisAudio);
