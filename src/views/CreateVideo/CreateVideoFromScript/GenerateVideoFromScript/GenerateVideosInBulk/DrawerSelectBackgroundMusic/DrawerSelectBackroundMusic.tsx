'use client';

import type { MenuInfo } from 'rc-menu/lib/interface';
import type { FC, MouseEvent } from 'react';

import type { BackgroundMusicRes } from '@/types/api/sound-module';
import type { SoundModuleDrawerSelectBackgroundMusicProps } from '@/types/components';

import { clsx } from 'clsx';
import { memo, useEffect, useRef, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';

import { faCircleCheck } from '@fortawesome/free-regular-svg-icons';
import { faEllipsisVertical, faPauseCircle, faPlay } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Drawer, Dropdown, Form, Input } from 'antd';
import Image from 'next/image';

import { soundModuleSelector } from '@/api/sound-module';
import { useAppSelector } from '@/hooks';
import { copyToClipboard, replaceAccents } from '@/utils';

import imageSpeechSynthesis from '@/assets/images/speech-synthesis.webp';

import cssModuleClasses from './DrawerSelectVoice.module.scss';

const DrawerSelectBackroundMusic: FC<SoundModuleDrawerSelectBackgroundMusicProps> = ({
  onSelectBackgroundMusic,
  ...props
}) => {
  const { resGetBackgroundMusic, valuesFormSettingSpeechSynthesis } = useAppSelector(soundModuleSelector);

  const [stateResVoiceElevenlab, setStateResVoiceElevenlab] = useState<BackgroundMusicRes[] | undefined>(undefined);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const debounceSearchVoice = useDebounceCallback((value) => {
    setStateResVoiceElevenlab((prev) => {
      if (resGetBackgroundMusic && resGetBackgroundMusic.items && resGetBackgroundMusic.items.length > 0) {
        return resGetBackgroundMusic.items.filter(({ name }) =>
          replaceAccents(name, true).includes(replaceAccents(value, true)),
        );
      }

      return prev;
    });
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleFormValuesChange = (changedValue: any): void => {
    debounceSearchVoice(changedValue.name);
  };

  const handleClickBtnBar = (e: MouseEvent<HTMLDivElement>): void => {
    e.stopPropagation();
  };

  const handleClickPlayAudio = (e: MouseEvent<HTMLDivElement>, audioUrl: string): void => {
    e.stopPropagation();

    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }

    audioRef.current = new Audio(audioUrl);
    audioRef.current.play();
  };

  const handleCopyVoiceID = (e: MenuInfo, voiceId: string): void => {
    e.domEvent.stopPropagation();
    copyToClipboard(voiceId);
  };

  const handleCancelAudio = (): void => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.pause();
    }
  };

  const handleCancelDrawer = (): void => {
    if (props.onClose) {
      props.onClose(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
    }

    handleCancelAudio();
  };

  const handleSelectVoice = (voice_id: string): void => {
    onSelectBackgroundMusic(voice_id);

    handleCancelAudio();
  };

  // const renderUILanguages = (labels: VoiceElevenlabRes['labels']): ReactNode => {
  //     if (labels && labels.length > 0) {
  //       if (labels.length > 4) {
  //         /**
  //          * Nếu length lớn hơn 4 thì hiển thị 3 cái đầu,
  //          * cục cuối hiển thịt tooltip những ngôn ngữ còn lại
  //          */
  //         return (
  //           <>
  //             {labels.slice(0, 3).map(({ language_id, name }) => (
  //               <div
  //                 className="inline-flex items-center justify-center text-xs px-2.5 h-6 rounded-xl overflow-hidden font-semibold whitespace-nowrap bg-slate-200"
  //                 key={language_id}
  //               >
  //                 <span>{name}</span>
  //               </div>
  //             ))}

  //             <Tooltip
  //               title={
  //                 <div className="flex flex-col gap-y-1">
  //                   {labels.slice(3).map(({ language_id, name }) => (
  //                     <div className="font-semibold" key={language_id}>
  //                       <span>{name}</span>
  //                     </div>
  //                   ))}
  //                 </div>
  //               }
  //             >
  //               <div className="inline-flex items-center justify-center text-xs px-2.5 h-6 rounded-xl overflow-hidden font-semibold whitespace-nowrap bg-slate-200">
  //                 <span>
  //                   +&nbsp;{labels.slice(3).length}&nbsp;{t('text_more')}
  //                 </span>
  //               </div>
  //             </Tooltip>
  //           </>
  //         );
  //       } else {
  //         return labels.map(({ language_id, name }) => (
  //           <div
  //             className="inline-flex items-center justify-center text-xs px-2.5 h-6 rounded-xl overflow-hidden font-semibold whitespace-nowrap bg-slate-200"
  //             key={language_id}
  //           >
  //             <span>{name}</span>
  //           </div>
  //         ));
  //       }
  //     }

  //     return null;
  //   };

  useEffect((): void => {
    setStateResVoiceElevenlab(resGetBackgroundMusic?.items);
  }, [resGetBackgroundMusic, props.open]);

  return (
    <Drawer
      {...props}
      destroyOnClose
      placement="right"
      className={cssModuleClasses['dsv__drawer']}
      classNames={{
        body: clsx(cssModuleClasses['dsv__body']),
      }}
      onClose={handleCancelDrawer}
    >
      <Form onValuesChange={handleFormValuesChange}>
        <Form.Item name="name">
          <Input placeholder="Tìm kiếm nhạc nền" className={cssModuleClasses['dsv-form__input']} />
        </Form.Item>
      </Form>

      <div className={clsx('flex flex-col gap-y-2', cssModuleClasses['voice__list'])}>
        {stateResVoiceElevenlab?.map(({ id, url, name }) => (
          <div
            className={cssModuleClasses['voice__item']}
            key={id}
            onClick={() => {
              handleSelectVoice(url);
            }}
          >
            <div
              className={clsx(
                'flex items-stretch gap-x-3 p-3 cursor-pointer overflow-hidden rounded-md',
                cssModuleClasses['item-voice__wrap'],
              )}
            >
              <div
                className={clsx('relative w-fit', cssModuleClasses['item-voice__left'])}
                onClick={(e) => {
                  handleClickPlayAudio(e, url);
                }}
              >
                <div className={clsx('w-8 h-8 overflow-hidden', cssModuleClasses['item-voice__image'])}>
                  <Image
                    src={imageSpeechSynthesis}
                    alt=""
                    className="w-full h-full object-contain"
                    width={32}
                    height={32}
                  />
                </div>
                <div
                  className={clsx(
                    'absolute inset-0 w-full h-full bg-slate-600 opacity-0 cursor-pointer',
                    cssModuleClasses['iv-image__icon-play'],
                  )}
                >
                  <div className="w-full h-full justify-center items-center text-white flex">
                    <FontAwesomeIcon icon={faPlay} className="text-xs" />
                  </div>
                </div>
                <div
                  className={clsx(
                    'absolute flex items-center justify-center -top-1 -right-1',
                    cssModuleClasses['iv-image__icon-pause'],
                  )}
                >
                  <FontAwesomeIcon icon={faPauseCircle} />
                </div>
              </div>

              <div className={clsx('flex-1 flex gap-x-1.5 h-8', cssModuleClasses['item-voice__infor'])}>
                <div className={clsx('flex flex-col gap-y-1.5 relative flex-1', cssModuleClasses[''])}>
                  <div className="font-semibold flex-1 text-white">
                    <span>{name}</span>
                  </div>

                  {/* <div className={clsx(cssModuleClasses[''])}>
                      <div className={clsx(cssModuleClasses[''])}></div>
                    </div> */}

                  {valuesFormSettingSpeechSynthesis?.id === id && (
                    <FontAwesomeIcon icon={faCircleCheck} className="absolute right-2.5 top-0" />
                  )}
                </div>

                <Dropdown
                  menu={{
                    items: [
                      {
                        key: '1',
                        label: <span className="font-semibold">Sao chép nhạc nền</span>,
                        onClick: (e) => {
                          handleCopyVoiceID(e, url);
                        },
                      },
                    ],
                  }}
                  trigger={['click']}
                >
                  <div
                    className="w-9 h-9 rounded-md overflow-hidden flex justify-center items-center font-semibold cursor-pointer bg-slate-200 hover:bg-white"
                    onClick={handleClickBtnBar}
                  >
                    <FontAwesomeIcon icon={faEllipsisVertical} className="w-4 h-4 text-black" />
                  </div>
                </Dropdown>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Drawer>
  );
};

export default memo(DrawerSelectBackroundMusic);
