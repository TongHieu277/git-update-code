import { useSpeechRecognition } from 'react-speech-recognition';

import iconClose from '@/assets/icons/icon-close.svg';
import iconVoice from '@/assets/icons/Voice.svg';
import Image from 'next/image';
import { FC } from 'react';

const VoiceToText: FC<{ handleStop: () => void; handleStart: () => void }> = ({ handleStop, handleStart }) => {
  const { listening } = useSpeechRecognition();

  return (
    <div
      onClick={() => (listening ? handleStop() : handleStart())}
      className="w-8 h-8 flex items-center justify-center hover:cursor-pointer hover:bg-gray-200 rounded-full"
    >
      {listening ? <Image src={iconClose} alt="" /> : <Image src={iconVoice} alt="" />}
    </div>
  );
};

export default VoiceToText;
