import { KEY_CAKEAI_CHAT, NEXT_PUBLIC_BASE_URL_WEB_SOCKET } from '@/config/constants';
import { useAppDispatch, useResize } from '@/hooks';
import { MicrophoneProps } from '@/types/components';
import { faMicrophone, faMicrophoneSlash, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { message } from 'antd';
import { useRouter } from 'nextjs-toploader/app';
import { FC, useEffect, useRef, useState } from 'react';

import { getAllConversations } from '@/api/chat';
import { TypeApi } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { tripleDESEncryptText } from '@/utils';
import { createHash } from 'crypto';
import cssModuleClasses from './Microphone.module.scss';

const BUFFER_SIZE = 4800;

declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}

class Player {
  playbackNode: AudioWorkletNode | null = null;

  async init(sampleRate: number) {
    const audioContext = new AudioContext({ sampleRate });
    await audioContext.audioWorklet.addModule('/static/audio-playback-worklet.js');

    this.playbackNode = new AudioWorkletNode(audioContext, 'audio-playback-worklet');
    this.playbackNode.connect(audioContext.destination);
  }

  play(buffer: Int16Array) {
    if (this.playbackNode) {
      this.playbackNode.port.postMessage(buffer);
    }
  }

  stop() {
    if (this.playbackNode) {
      this.playbackNode.port.postMessage(null);
    }
  }
}

class Recorder {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private mediaStreamSource: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private onDataAvailable: (data: ArrayBuffer) => void;

  constructor(onDataAvailable: (data: ArrayBuffer) => void) {
    this.onDataAvailable = onDataAvailable;
  }

  async start(stream: MediaStream) {
    try {
      if (this.audioContext) {
        await this.audioContext.close();
      }

      this.audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });

      await this.audioContext.audioWorklet.addModule('/static/audio-processor-worklet.js');

      this.mediaStream = stream;
      this.mediaStreamSource = this.audioContext.createMediaStreamSource(this.mediaStream);

      this.workletNode = new AudioWorkletNode(this.audioContext, 'audio-processor-worklet');
      this.workletNode.port.onmessage = (event) => {
        this.onDataAvailable(event.data.buffer);
      };

      this.mediaStreamSource.connect(this.workletNode);
      this.workletNode.connect(this.audioContext.destination);
    } catch (error) {
      console.log(error);
      this.stop();
    }
  }

  async stop() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
    }

    this.mediaStreamSource = null;
    this.workletNode = null;
  }
}

const MicrophoneToSpeaker: FC<MicrophoneProps> = ({ handleCloseSpeech, chatIdWithAssistant }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { screenWidth } = useResize();

  const wsRef = useRef<WebSocket | null>(null);
  const playerRef = useRef<Player | null>(null);
  const recorderRef = useRef<Recorder | null>(null);
  const bufferRef = useRef<Uint8Array>(new Uint8Array());
  const barsContainerRef = useRef<HTMLDivElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  const [isMicOn, setIsMicOn] = useState<boolean>(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAudioOn, setIsAudioOn] = useState(false);

  const appendToBuffer = (newData: Uint8Array) => {
    const newBuffer = new Uint8Array(bufferRef.current.length + newData.length);
    newBuffer.set(bufferRef.current);
    newBuffer.set(newData, bufferRef.current.length);
    bufferRef.current = newBuffer;
  };

  const handleAudioData = (data: ArrayBuffer) => {
    const uint8Array = new Uint8Array(data);
    appendToBuffer(uint8Array);

    if (bufferRef.current.length >= BUFFER_SIZE) {
      const toSend = new Uint8Array(bufferRef.current.slice(0, BUFFER_SIZE));
      bufferRef.current = new Uint8Array(bufferRef.current.slice(BUFFER_SIZE));

      const regularArray = String.fromCharCode(...toSend);
      const base64 = btoa(regularArray);

      wsRef.current?.send(JSON.stringify({ type: 'input_audio_buffer.append', audio: base64 }));
    }
  };

  const startAudio = async () => {
    try {
      wsRef.current = new WebSocket(`${NEXT_PUBLIC_BASE_URL_WEB_SOCKET}/ws?id=${chatIdWithAssistant}`);

      const audioPlayer = new Player();
      playerRef.current = audioPlayer;
      await audioPlayer.init(24000);

      wsRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data?.type !== 'response.audio.delta') return;

        const binary = atob(data.delta);
        const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
        const pcmData = new Int16Array(bytes.buffer);

        audioPlayer.play(pcmData);
      };

      const audioRecorder = new Recorder(handleAudioData);
      recorderRef.current = audioRecorder;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      setStream(stream);
      setIsMicOn(true);

      await audioRecorder.start(stream);
    } catch (error) {
      console.error('Error accessing the microphone', error);
      message.error('Error accessing the microphone. Please check your settings and try again.');
    }
  };

  const handleToggleMicrophone = async () => {
    if (!isMicOn) {
      try {
        // Yêu cầu quyền truy cập microphone
        startAudio();
      } catch (error) {
        console.error('Error accessing microphone:', error);
        alert('Unable to access microphone. Please check your settings.');
      }
    } else {
      // Tắt microphone
      stream?.getTracks().forEach((track) => track.stop());
      setStream(null);
      setIsMicOn(false);
    }
  };

  const stopAudio = async () => {
    recorderRef.current?.stop();
    playerRef.current?.stop();
    wsRef.current?.close();
    wsRef.current = null;
  };

  const toggleAudio = async () => {
    if (!isAudioOn) {
      await startAudio();
    } else {
      await stopAudio();
    }
    setIsAudioOn(!isAudioOn);
  };

  const handleCancelSpeech = () => {
    if (isAudioOn) {
      toggleAudio();

      if (typeof chatIdWithAssistant === 'number') {
        const hash = createHash('sha256')
          .update(chatIdWithAssistant + KEY_CAKEAI_CHAT)
          .digest('hex');

        dispatch(
          getAllConversations({
            hash,
            page: 0,
            chatId: chatIdWithAssistant as number,
            typeApi: TypeApi.GET_NEW,
          }),
        )
          .unwrap()
          .then((data) => {
            if (data && data.items) {
              const encryptChatId = window.encodeURIComponent(
                tripleDESEncryptText(chatIdWithAssistant!.toString()) as string,
              );

              router.replace(
                `${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.INDEX}${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}?q=${encryptChatId}`,
              );

              handleCloseSpeech();
            }
          });
      } else {
        handleCloseSpeech();
      }
    } else {
      handleCloseSpeech();
    }
  };

  useEffect(() => {
    const numBars = screenWidth > 1023 ? 6 : 5;
    const barsContainer = barsContainerRef.current;

    if (barsContainer) {
      // Tạo thanh sóng
      for (let i = 0; i < numBars; i++) {
        const bar = document.createElement('div');

        bar.classList.add(cssModuleClasses['bar']);
        barsContainer.appendChild(bar);
      }
    }

    const startMicrophone = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        const source = audioContext.createMediaStreamSource(stream);

        analyser.fftSize = 32;
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        source.connect(analyser);
        audioContextRef.current = audioContext;
        analyserRef.current = analyser;
        dataArrayRef.current = dataArray;

        updateBars();
      } catch (err) {
        console.error('Không thể truy cập microphone!', err);
      }
    };

    const updateBars = () => {
      if (!analyserRef.current || !dataArrayRef.current) return;

      requestAnimationFrame(updateBars);
      analyserRef.current.getByteFrequencyData(dataArrayRef.current);

      const bars = barsContainerRef.current?.querySelectorAll<HTMLDivElement>(`div.${cssModuleClasses['bar']}`);

      if (bars) {
        bars.forEach((bar, i) => {
          const value = dataArrayRef.current?.[i] || 0;
          const height = Math.max(3, (value / 255) * 70);
          bar.style.height = `${height}px`;
        });
      }
    };

    startMicrophone();
    toggleAudio();

    return () => {
      audioContextRef.current?.close();
      wsRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col w-full h-full">
      <div className="min-h-0  w-full h-full flex justify-center items-center">
        <div className={cssModuleClasses['circle']}>
          <div id="bars" className={cssModuleClasses['bars']} ref={barsContainerRef}></div>
        </div>
        {/* {!isAudioOn ? (
          <Button onClick={toggleAudio} className="h-12" type="primary">
            Start Audio
          </Button>
        ) : (
          <div className={cssModuleClasses['audio-visualizer']}>
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className={cssModuleClasses['bar']}></div>
            ))}
          </div>
        )} */}
      </div>

      <div className="flex justify-center mb-20 lg:mb-6">
        <div className="flex gap-6">
          {isAudioOn && (
            <div
              className="w-16 h-16 bg-[#0000000d] rounded-full flex justify-center items-center cursor-pointer"
              onClick={handleToggleMicrophone}
            >
              <FontAwesomeIcon icon={isMicOn ? faMicrophone : faMicrophoneSlash} className="w-7 h-7" />
            </div>
          )}

          <div
            className="w-16 h-16 bg-[#0000000d] rounded-full flex justify-center items-center cursor-pointer"
            onClick={handleCancelSpeech}
          >
            <FontAwesomeIcon icon={faXmark} className="w-7 h-7" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MicrophoneToSpeaker;
