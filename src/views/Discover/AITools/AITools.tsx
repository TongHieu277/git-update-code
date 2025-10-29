import { FC } from 'react';

import imageChangeBackground from '@/assets/icons/change_background.jpg';
import iconGrok from '@/assets/icons/grok.svg';
import iconChatPdf from '@/assets/images/ChatPDF.png';
import imageHailuo from '@/assets/images/Hailuo-ai.webp';
import iconChatBot from '@/assets/images/iconChatBot.png';
import imageDeepSeek from '@/assets/images/image-deepspeek.png';
import imageCanvaDallE from '@/assets/images/img_canva.001b8061.png';
import iconClaudeAI from '@/assets/images/img_claudeai.png';
import iconGemini from '@/assets/images/img_gemini.png';
import imageLeonardo from '@/assets/images/img_leonardo.9d67810f.png';
import textToSpeech from '@/assets/images/logo_text-to-speech.png';
import iconChatGPT from '@/assets/images/logoGpt.gif';
import imageMidjourney from '@/assets/images/midgourney.gif';
import imageRunway from '@/assets/images/runway.gif';
import speechToSpeech from '@/assets/images/speech-to-speech.png';
import { PRIVATE_ROUTERS } from '@/config/routers';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'nextjs-toploader/app';

import cssModuleClasses from './AITools.module.scss';

const { CHAT_WITH_ASSISTANT, CREATE_IMAGE, CHAT_BOT_AI_V2, CREATE_VIDEO, SOUND_MODULE } = PRIVATE_ROUTERS;

const ITEMS_AI_TOOLS = [
  {
    key: `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}`,
    label: 'text_chat_gpt',
    title: 'text_description_chat_gpt',
    icon: iconChatGPT,
  },
  {
    key: `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_CLAUDE_AI}`,
    label: 'text_claude',
    title: 'text_description_chat_claude_ai',
    icon: iconClaudeAI,
  },
  {
    key: `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_GEMINI}`,
    label: 'text_gemini',
    title: 'text_description_chat_gemini',
    icon: iconGemini,
  },
  {
    key: `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_GROK}`,
    label: 'text_grok',
    title: 'text_description_chat_grok',
    icon: iconGrok,
  },
  {
    key: `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_DEEP_SEEK}`,
    label: 'text_deepseek',
    title: 'text_description_chat_deepseek',
    icon: imageDeepSeek,
  },
  {
    key: CREATE_IMAGE.CREATE_IMAGE_WITH_DALL_E.INDEX,
    label: 'text_dall_e',
    title: 'text_description_dall_e',
    icon: imageCanvaDallE,
  },
  {
    key: CREATE_IMAGE.GPT_IMAGE.INDEX,
    label: 'text_gpt_image',
    title: 'text_description_gpt_image',
    icon: iconChatGPT,
  },
  {
    key: CREATE_IMAGE.CREATE_IMAGE_WITH_LEONARDO.INDEX,
    label: 'text_leonardo',
    title: 'text_description_leonardo',
    icon: imageLeonardo,
  },
  {
    key: CREATE_IMAGE.CREATE_IMAGE_WITH_MID_JOURNEY.INDEX,
    label: 'text_midjourney',
    title: 'text_description_midjourney',
    icon: imageMidjourney,
  },
  {
    key: CREATE_IMAGE.REMOVE_BACKGROUND.INDEX,
    label: 'text_take_product_photo',
    title: 'text_description_remove_background',
    icon: imageChangeBackground,
  },
  // {
  //   key: CREATE_IMAGE.POWER_POINT.INDEX,
  //   label: 'text_power_point',
  //   title: 'text_description_create_slide',
  //   icon: imagePowerPoint,
  // },
  // {
  //   key: `${CREATE_VIDEO.INDEX}${CREATE_VIDEO.CREATE_VIDEO_WITH_KLING.INDEX}`,
  //   label: 'text_kling_ai',
  //   title: 'text_description_kling_ai',
  //   icon: imageKling,
  // },
  {
    key: `${CREATE_VIDEO.INDEX}${CREATE_VIDEO.CREATE_VIDEO_WITH_RUNWAY.INDEX}`,
    label: 'text_runway',
    title: 'text_description_runway',
    icon: imageRunway,
  },
  {
    key: `${CREATE_VIDEO.INDEX}${CREATE_VIDEO.CREATE_VIDEO_WITH_HAILUO.INDEX}`,
    label: 'text_hialuo_ai',
    title: 'text_description_kling_ai',
    icon: imageHailuo,
  },
  {
    key: CHAT_BOT_AI_V2.INDEX,
    label: 'text_virtual_assistant',
    title: 'text_description_virtual_assistant',
    icon: iconChatBot,
  },
  {
    key: `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.SMART_PDF_ASSISTANT}`,
    label: 'text_internal_training',
    title: 'text_description_internal_training',
    icon: iconChatPdf,
  },
  {
    key: `${SOUND_MODULE.SPEECH_SYNTHESIS.INDEX}${SOUND_MODULE.SPEECH_SYNTHESIS.TEXT_TO_SPEECH}`,
    label: 'text_text_to_speech',
    title: 'text_description_text_to_speech',
    icon: textToSpeech,
  },
  {
    key: `${SOUND_MODULE.SPEECH_SYNTHESIS.INDEX}${SOUND_MODULE.SPEECH_SYNTHESIS.SPEECH_TO_SPEECH}`,
    label: 'text_speech_to_speech',
    title: 'text_description_speech_to_speech',
    icon: speechToSpeech,
  },

  // {
  //   key: `${CREATE_VIDEO.INDEX}${CREATE_VIDEO.LIST_VIDEO_SCRIPT.INDEX}`,
  //   label: 'text_create_video_script',
  //   title: 'text_description_create_video_script',
  //   icon: iconMediaScript,
  // },
];

const AITools: FC = () => {
  const t = useTranslations('AppSiderbar');
  const nextRouter = useRouter();

  const handleNextPage = (key: string) => {
    nextRouter.push(key);
  };

  return (
    <div>
      <div className="font-semibold text-xl mb-4">Top công cụ AI tốt nhất thế giới </div>

      <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-x-4">
        {ITEMS_AI_TOOLS.map((item, index) => (
          <div key={index}>
            <div
              className={clsx(
                cssModuleClasses['assistant-item'],
                'flex items-center gap-3 rounded-lg border border-solid border-[#52649a21]',
              )}
              onClick={() => handleNextPage(item.key)}
            >
              <Image src={item.icon} alt="" className="w-16 h-16 rounded-full" />
              <div className="h-[74px] flex flex-col gap-1">
                <div className="font-medium text-lg">{t(item.label)}</div>
                <p className="line-clamp-2" title={t(item.title)}>
                  {t(item.title)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AITools;
