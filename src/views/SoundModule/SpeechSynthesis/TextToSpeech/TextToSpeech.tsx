'use client';

import type { EffectCallback, FC, MouseEvent } from 'react';

import type { SpeechSynthesisTextToSpeechProps } from '@/types/components';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { memo, useEffect } from 'react';
import { useBoolean } from 'usehooks-ts';

import { faClockRotateLeft, faDownload, faGear } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input, Progress, Tooltip } from 'antd';

import {
  generateTextToSpeechElevenlab,
  resetResGenerateTextToSpeechElevenlab,
  soundModuleSelector,
} from '@/api/sound-module';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { cleanFormData } from '@/utils';

import cssModuleClasses from './TextToSpeech.module.scss';

const FAKE_LIST_PROMPT = [
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="1rem"
        height="1rem"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5 text-foreground"
      >
        <path d="M10 17.5l-.0834-.1251c-.5789-.8683-.8683-1.3024-1.2507-1.6167-.3385-.2783-.7286-.487-1.1479-.6144-.4736-.1438-.9954-.1438-2.039-.1438h-1.1457c-.9334 0-1.4-.5-1.7565-.6817-.3136-.1598-.5686-.4148-.7284-.7284-.1816-.3565-.1816-.8232-.1816-1.7567V5.1667c0-.9334 0-1.4.1816-1.7565.1598-.3136.4148-.5686.7284-.7284.3565-.1817.8232-.1817 1.7565-.1817h.3334c1.8668 0 2.8002 0 3.5133.3633.6272.3196 1.1371.8295 1.4567 1.4567.3633.713.3633 1.6465.3633 3.5133M10 17.5V7.8333M10 17.5l.0833-.1251c.5792-.8683.8686-1.3024 1.251-1.6167.3386-.2783.7287-.487 1.148-.6144.4736-.1438.9954-.1438 2.0389-.1438h1.1457c.9334 0 1.4-.5 1.7565-.6817.3136-.1598.5685-.4148.7283-.7284.1817-.3565.1817-.8232.1817-1.7567V5.1667c0-.9334 0-1.4-.1817-1.7565-.1598-.3136-.4149-.5686-.7283-.7284-.3565-.1817-.8232-.1817-1.7565-.1817h-.3333c-1.8668 0-2.8003 0-3.5134.3633-.6272.3196-1.1371.8295-1.4567 1.4567-.3633.713-.3633 1.6465-.3633 3.5133"></path>
      </svg>
    ),
    keyLabel: 'text_narrate_a_story',
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-smile w-3.5 h-3.5 text-foreground"
      >
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
        <line x1="9" x2="9.01" y1="9" y2="9"></line>
        <line x1="15" x2="15.01" y1="9" y2="9"></line>
      </svg>
    ),
    keyLabel: 'text_tell_a_silly_joke',
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-mic w-3.5 h-3.5 text-foreground"
      >
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        <line x1="12" x2="12" y1="19" y2="22"></line>
      </svg>
    ),
    keyLabel: 'text_record_an_advertisement',
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="1rem"
        height="1rem"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5 text-foreground"
      >
        <path d="M5 8l5 5m-1 1l6-6 2-3M2 5h12m-7-3h1m5.913 15h7.174m-7.174 0l-1.913 4m1.913-4l2.865-5.991c.231-.482.346-.724.504-.8.137-.066.297-.066.434 0 .158.076.273.318.504.8L20.087 17m0 0l1.913 4"></path>
      </svg>
    ),
    keyLabel: 'text_speak_in_different_languages',
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-film w-3.5 h-3.5 text-foreground"
      >
        <rect width="18" height="18" x="3" y="3" rx="2"></rect>
        <path d="M7 3v18"></path>
        <path d="M3 7.5h4"></path>
        <path d="M3 12h18"></path>
        <path d="M3 16.5h4"></path>
        <path d="M17 3v18"></path>
        <path d="M17 7.5h4"></path>
        <path d="M17 16.5h4"></path>
      </svg>
    ),
    keyLabel: 'text_direct_a_dramatic_movie_scene',
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-gamepad w-3.5 h-3.5 text-foreground"
      >
        <line x1="6" x2="10" y1="12" y2="12"></line>
        <line x1="8" x2="8" y1="10" y2="14"></line>
        <line x1="15" x2="15.01" y1="13" y2="13"></line>
        <line x1="18" x2="18.01" y1="11" y2="11"></line>
        <rect width="20" height="12" x="2" y="6" rx="2"></rect>
      </svg>
    ),
    keyLabel: 'text_hear_from_a_video_game_character',
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-podcast w-3.5 h-3.5 text-foreground"
      >
        <path d="M16.85 18.58a9 9 0 1 0-9.7 0"></path>
        <path d="M8 14a5 5 0 1 1 8 0"></path>
        <circle cx="12" cy="11" r="1"></circle>
        <path d="M13 17a1 1 0 1 0-2 0l.5 4.5a.5.5 0 1 0 1 0Z"></path>
      </svg>
    ),
    keyLabel: 'text_introduce_your_podcast',
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-brain w-3.5 h-3.5 text-foreground"
      >
        <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"></path>
        <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"></path>
        <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"></path>
        <path d="M17.599 6.5a3 3 0 0 0 .399-1.375"></path>
        <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"></path>
        <path d="M3.477 10.896a4 4 0 0 1 .585-.396"></path>
        <path d="M19.938 10.5a4 4 0 0 1 .585.396"></path>
        <path d="M6 18a4 4 0 0 1-1.967-.516"></path>
        <path d="M19.967 17.484A4 4 0 0 1 18 18"></path>
      </svg>
    ),
    keyLabel: 'text_guide_a_meditation_class',
  },
];

const TextToSpeech: FC<SpeechSynthesisTextToSpeechProps> = ({ onOpenHistoryDrawer, onOpenSettingDrawer }) => {
  const t = useTranslations('SpeechSynthesis');
  const [formTTS] = Form.useForm();

  const dispatch = useAppDispatch();

  const { valuesFormSettingSpeechSynthesis, pendingGenerateTextToSpeechElevenlab } =
    useAppSelector(soundModuleSelector);

  const isShowSuggestPrompt = useBoolean(true);
  const isShowActionGroup = useBoolean(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleFormValuesChange = (_: any, values: any): void => {
    if (values.prompt?.trim()) {
      isShowActionGroup.setTrue();
      isShowSuggestPrompt.setFalse();
    } else {
      isShowSuggestPrompt.setTrue();
      isShowActionGroup.setValue(document.documentElement.clientWidth < 1024);
    }
  };

  const handleMouseEnterSuggestionPrompt = (e: MouseEvent<HTMLDivElement>): void => {
    const titlePromptElement = (e.target as HTMLDivElement).querySelector('div:last-child');

    const formInputTextareaElement: HTMLTextAreaElement | null = document.querySelector(
      `.${cssModuleClasses['tt-form__input']}`,
    );

    if (titlePromptElement && formInputTextareaElement) {
      formInputTextareaElement.placeholder =
        titlePromptElement.textContent ||
        t('text_start_typing_here_or_paste_any_text_you_want_to_turn_into_lifelike_speech');
    }
  };

  const handleMouseLeaveSuggestionPrompt = (): void => {
    const formInputTextareaElement: HTMLTextAreaElement | null = document.querySelector(
      `.${cssModuleClasses['tt-form__input']}`,
    );

    if (formInputTextareaElement) {
      formInputTextareaElement.placeholder = t(
        'text_start_typing_here_or_paste_any_text_you_want_to_turn_into_lifelike_speech',
      );
    }
  };

  const handleGenerateTextToSpeech = (): void => {
    if (valuesFormSettingSpeechSynthesis && formTTS.getFieldValue('prompt')?.trim()) {
      const { modelId } = valuesFormSettingSpeechSynthesis;

      if (modelId) {
        dispatch(
          generateTextToSpeechElevenlab(
            cleanFormData({
              ...valuesFormSettingSpeechSynthesis,
              modelId: undefined,
              model: modelId,
              prompt: formTTS.getFieldValue('prompt')?.trim(),
            }),
          ),
        );
      }
    }
  };

  const handleSelectPrompt = (prompt: string): void => {
    formTTS.setFieldValue('prompt', prompt);
    handleGenerateTextToSpeech();
    isShowSuggestPrompt.setFalse();
    isShowActionGroup.setTrue();
  };

  useEffect((): ReturnType<EffectCallback> => {
    isShowActionGroup.setValue(document.documentElement.clientWidth < 1024);

    return () => {
      dispatch(resetResGenerateTextToSpeechElevenlab(undefined));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={clsx('w-full h-full', cssModuleClasses['tts__wap'])}>
      <div className={clsx('h-full flex flex-col', cssModuleClasses['tts__container'])}>
        <div className={clsx('w-full flex-1', cssModuleClasses['tts__above'])}>
          <Form
            form={formTTS}
            onValuesChange={handleFormValuesChange}
            className={clsx('h-full', cssModuleClasses['tts__form'])}
          >
            <Form.Item name="prompt" className={clsx('h-full', cssModuleClasses['tts__form-item'])}>
              <Input.TextArea
                className={clsx(cssModuleClasses['tt-form__input'])}
                autoSize={false}
                placeholder={t('text_start_typing_here_or_paste_any_text_you_want_to_turn_into_lifelike_speech')}
              />
            </Form.Item>
          </Form>
        </div>

        <div className={clsx('w-full mt-3', cssModuleClasses['tts__under'])}>
          {isShowSuggestPrompt.value && (
            <div className={clsx('mb-8', cssModuleClasses['tts-suggestion-prompt__wrap'])}>
              <div className="font-medium text-gray-500 text-sm">
                <span>{t('text_get_started_with')}</span>
              </div>

              <div className={clsx('flex flex-wrap gap-2 mt-3', cssModuleClasses['suggestion-prompt__list-prompt'])}>
                {FAKE_LIST_PROMPT.map(({ keyLabel, icon }) => (
                  <div
                    className={clsx(
                      'flex items-center gap-x-1.5 px-2 h-8 rounded overflow-hidden cursor-pointer',
                      cssModuleClasses['item__prompt'],
                    )}
                    key={keyLabel}
                    onMouseEnter={handleMouseEnterSuggestionPrompt}
                    onMouseLeave={handleMouseLeaveSuggestionPrompt}
                    onClick={() => {
                      handleSelectPrompt(t(keyLabel));
                    }}
                  >
                    <div className="w-5 h-5 overflow-hidden rounded flex items-center justify-center">{icon}</div>
                    <div className="font-medium text-xs">
                      <span>{t(keyLabel)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isShowActionGroup.value && (
            <>
              <div className="flex lg:hidden lg:pointer-events-none justify-end mb-2">
                {/* <div className="flex-1"></div> */}

                <div className="flex items-center gap-x-1">
                  <div className={clsx(cssModuleClasses[''])}>
                    <Button onClick={onOpenSettingDrawer}>
                      <FontAwesomeIcon icon={faGear} />
                    </Button>
                  </div>
                  <div className={clsx(cssModuleClasses[''])}>
                    <Button onClick={onOpenHistoryDrawer}>
                      <FontAwesomeIcon icon={faClockRotateLeft} />
                    </Button>
                  </div>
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
                    <div className={clsx(cssModuleClasses[''])}>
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
                    onClick={handleGenerateTextToSpeech}
                    disabled={!valuesFormSettingSpeechSynthesis}
                    loading={pendingGenerateTextToSpeechElevenlab}
                  >
                    {t('text_generate_speech')}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(TextToSpeech);
