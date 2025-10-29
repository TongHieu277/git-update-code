import { chatSelector, getVoiceByIdItemChat } from '@/api/chat';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { faVolumeHigh, faVolumeXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { FC, useEffect, useRef, useState } from 'react';

import { Spin } from 'antd';
import { createCipheriv } from 'crypto';
import styles from './ButtonVoice.module.scss';
const ButtonVoice: FC<{ id: number; userId: number; code: string }> = ({ id, userId, code }) => {
  const { responseVoiceByItemChat, pendingGetVoiceByItemChat, idItemChatHasAudio } = useAppSelector(chatSelector);
  const [isAudioRunning, setIsAudioRunning] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement>(new Audio());
  const dispatch = useAppDispatch();

  const handleClickGetVoice = (): void => {
    if (id !== idItemChatHasAudio) {
      const message = JSON.stringify({
        id: id,
        userId: userId,
        code: code,
      });

      const cipher = createCipheriv('des-ede3', String(process.env.NEXT_PUBLIC_CHAT_VOICE_KEY), ''); // ECB không sử dụng IV

      let encrypted = cipher.update(message, 'utf8', 'base64');
      encrypted += cipher.final('base64');
      const data = encrypted;
      dispatch(getVoiceByIdItemChat({ data, id }));
    } else if (audioRef.current && audioRef.current.src?.trim()) {
      audioRef.current.play();
      setIsAudioRunning(true);
    }
  };

  const handlePauseAudio = (): void => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    setIsAudioRunning(false);
  };
  useEffect((): void => {
    if (responseVoiceByItemChat?.trim() && id === idItemChatHasAudio) {
      audioRef.current.src = responseVoiceByItemChat?.trim();
      audioRef.current.play();
      audioRef.current.addEventListener('ended', handlePauseAudio);
      setIsAudioRunning(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseVoiceByItemChat, idItemChatHasAudio]);

  useEffect((): void => {
    if (idItemChatHasAudio !== id && isAudioRunning && audioRef.current) {
      handlePauseAudio();
      audioRef.current.removeEventListener('ended', handlePauseAudio);
      audioRef.current = new Audio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idItemChatHasAudio, isAudioRunning]);

  return (
    <>
      <div className={`ml-2 flex ${styles['icon-action']}`}>
        <div
          onClick={
            !pendingGetVoiceByItemChat
              ? () => {
                  if (isAudioRunning && id === idItemChatHasAudio) {
                    handlePauseAudio();
                  } else {
                    handleClickGetVoice();
                  }
                }
              : undefined
          }
        >
          {pendingGetVoiceByItemChat && id === idItemChatHasAudio ? (
            <Spin />
          ) : (
            <FontAwesomeIcon icon={isAudioRunning && id === idItemChatHasAudio ? faVolumeHigh : faVolumeXmark} />
          )}
        </div>
        {/* </Button> */}
      </div>
    </>
  );
};
export default ButtonVoice;
