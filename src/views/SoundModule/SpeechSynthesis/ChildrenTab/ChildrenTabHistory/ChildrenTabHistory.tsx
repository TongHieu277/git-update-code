'use client';

import type { FC, MouseEvent, UIEvent } from 'react';

import type { HistoryGeneratedSpeechSynthesisRes } from '@/types/api/sound-module';

import { clsx } from 'clsx';
import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';
import { useBoolean, useDebounceCallback } from 'usehooks-ts';

import { faBarsStaggered, faDownload, faPlay } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import {
  changeSelectedHistorySpeechSynthesis,
  getHistoryGeneratedSpeechSynthesis,
  soundModuleSelector,
} from '@/api/sound-module';
import { PAGE_SIZE_TABLE, TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07 } from '@/config/constants';
import { GenFileType, TypeApi } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { usePathname } from '@/i18n/routing';
import { getDataAudioFromPathFileRes } from './DrawerHistoryDetail/DrawerHistoryDetail';

import { DrawerHistoryDetail } from './DrawerHistoryDetail';

import { generateString } from '@/utils';
import { Spin } from 'antd';
import { getVideoUrlFromPathFile } from '../../action';
import cssModuleClasses from './ChildrenTabHistory.module.scss';

const ChildrenTabHistory: FC = () => {
  // const t = useTranslations('SpeechSynthesis');
  // const [formCTH] = Form.useForm();
  const nextPathName = usePathname();

  const dispatch = useAppDispatch();

  const { resHistoryGeneratedSpeechSynthesis, resVoiceElevenlab } = useAppSelector(soundModuleSelector);

  const currentPage = useRef<number>(0);
  const isShowDrawerDetailHistory = useBoolean(false);
  const isLaodingDownloadVideo = useBoolean(false);
  const [selectedHistoryId, setSelectedHistoryId] = useState<number | undefined>();
  const debounceGetHistoryGeneratedSpeechSynthesis = useDebounceCallback((typeApi: TypeApi) => {
    currentPage.current += 1;
    handleGetHistoryGeneratedSpeechSynthesis(typeApi);
  });

  const handleGetHistoryGeneratedSpeechSynthesis = (typeApi: TypeApi): void => {
    dispatch(
      getHistoryGeneratedSpeechSynthesis({
        page: currentPage.current,
        type: nextPathName.includes(PRIVATE_ROUTERS.SOUND_MODULE.SPEECH_SYNTHESIS.TEXT_TO_SPEECH)
          ? GenFileType.TTS
          : GenFileType.STS,
        typeApi,
      }),
    );
  };

  // const handleSelectOrPlayAudio = (id: number): void => {};

  const getVoiceByVoiceId = (voiceId: string) => {
    if (resVoiceElevenlab && resVoiceElevenlab.data && resVoiceElevenlab.data.length > 0) {
      return resVoiceElevenlab.data.find(({ voice_id }) => voice_id === voiceId);
    }

    return null;
  };

  const handleLoadMoreHistory = (e: UIEvent<HTMLDivElement>): void => {
    if (
      e.currentTarget.scrollTop + e.currentTarget.offsetHeight >= e.currentTarget.scrollHeight - 30 &&
      resHistoryGeneratedSpeechSynthesis &&
      resHistoryGeneratedSpeechSynthesis.total &&
      resHistoryGeneratedSpeechSynthesis.total > PAGE_SIZE_TABLE * (currentPage.current + 1)
    ) {
      debounceGetHistoryGeneratedSpeechSynthesis(TypeApi.GET_MORE);
    }
  };

  const handleShowDetailHistory = (e: MouseEvent<HTMLDivElement>, selectedId: number): void => {
    e.stopPropagation();

    isShowDrawerDetailHistory.setTrue();
    setSelectedHistoryId(selectedId);
  };

  const handlePlayAudioOfHistory = (e: MouseEvent<HTMLDivElement>, data: HistoryGeneratedSpeechSynthesisRes): void => {
    e.stopPropagation();
    dispatch(changeSelectedHistorySpeechSynthesis(data));
  };

  const handleDownload = async (pathFile: string) => {
    const videoUrl: { url: string }[] | undefined = getVideoUrlFromPathFile(pathFile);

    if (!videoUrl || !videoUrl[0]) return;

    isLaodingDownloadVideo.setTrue();

    try {
      const response = await fetch(videoUrl[0].url);
      const blob = await response.blob();

      const a = document.createElement('a');
      document.body.appendChild(a);
      a.setAttribute('style', 'display: none');

      const url = window.URL.createObjectURL(blob);
      a.href = url;
      a.download = `${generateString(5)}.mp3`;
      a.click();

      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Lỗi tải file:', error);
    } finally {
      isLaodingDownloadVideo.setFalse();
    }
  };

  useEffect((): void => {
    handleGetHistoryGeneratedSpeechSynthesis(TypeApi.GET_NEW);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className={clsx('w-full h-full overflow-hidden', cssModuleClasses['cth__wrap'])}>
        <div
          className={clsx('px-3 w-full h-full overflow-x-hidden overflow-y-auto', cssModuleClasses['cth__container'])}
          onScroll={handleLoadMoreHistory}
        >
          {/* <Form form={formCTH}>
          <Form.Item name="q">
            <Input placeholder={t('text_search_history')} />
          </Form.Item>
        </Form> */}

          <div className={clsx('flex flex-col gap-y-2', cssModuleClasses['cth__list-history'])}>
            {resHistoryGeneratedSpeechSynthesis?.items?.map((item) => (
              <div
                className={clsx(
                  'flex items-center gap-x-2 p-3 rounded-md overflow-hidden cursor-pointer',
                  cssModuleClasses['cth-item__history'],
                )}
                key={item.id}
              >
                <div className="flex-1 flex flex-col gap-y-1.5">
                  <div className="line-clamp-1 font-medium w-full">
                    <span>{item.prompt}</span>
                  </div>
                  <div className="w-full text-xs line-clamp-1 text-slate-400">
                    <span>
                      {getDataAudioFromPathFileRes(item.pathFile)
                        ? getVoiceByVoiceId(getDataAudioFromPathFileRes(item.pathFile)!.data.voiceId)?.name
                        : null}
                      &nbsp;{dayjs(item.createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
                    </span>
                  </div>
                </div>

                <div className={clsx('hidden items-center gap-x-1', cssModuleClasses['item-action__wrap'])}>
                  {isLaodingDownloadVideo.value ? (
                    <Spin />
                  ) : (
                    <>
                      <div
                        className={clsx(
                          'cursor-pointer w-9 h-9 rounded-md overflow-hidden flex items-center justify-center',
                          cssModuleClasses['item-action__icon'],
                        )}
                        onClick={(e) => {
                          handlePlayAudioOfHistory(e, item);
                        }}
                      >
                        <FontAwesomeIcon icon={faPlay} />
                      </div>
                      <div
                        className={clsx(
                          'cursor-pointer w-9 h-9 rounded-md overflow-hidden flex items-center justify-center',
                          cssModuleClasses['item-action__icon'],
                        )}
                        onClick={(e) => {
                          handleShowDetailHistory(e, item.id);
                        }}
                      >
                        <FontAwesomeIcon icon={faBarsStaggered} />
                      </div>
                      <div
                        className={clsx(
                          'cursor-pointer w-9 h-9 rounded-md overflow-hidden flex items-center justify-center',
                          cssModuleClasses['item-action__icon'],
                        )}
                      >
                        <FontAwesomeIcon icon={faDownload} onClick={() => handleDownload(item.pathFile)} />
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DrawerHistoryDetail
        open={isShowDrawerDetailHistory.value}
        selectedHistoryId={selectedHistoryId}
        onClose={isShowDrawerDetailHistory.setFalse}
      />
    </>
  );
};

export default ChildrenTabHistory;
