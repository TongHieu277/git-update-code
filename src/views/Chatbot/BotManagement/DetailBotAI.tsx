'use client';

import { chatSelector, getAllChatBot } from '@/api/chat';
import { deleteFileUpload, detailSettingBot, getDetailChatBot, resetResponseAllConservation } from '@/api/chat/action';
import { CustomLabel } from '@/components/Chatbot/components/Customlabel';
import { ChatbotTitle } from '@/components/Chatbot/components/Title';
import { TypeApi } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { KEY_DETAIL, KEY_DIP, KEY_SETTING } from '@/constants/BotKeys';
import { useBotFilter } from '@/context/BotFilterContext';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { DetailInfoBot, GetAllChatBotResponse } from '@/types/api/chat';
import ChatBotBox from '@/views/TrainBot/ChatBotBox/ChatBotBox';
import DetailChatbotNew from '@/views/TrainBot/DetailChatbot/DetailChatbotNew';
import { EmbedPage } from '@/views/TrainBot/Embed';
import { SettingChatbot } from '@/views/TrainBot/SettingChatbot';
import { Segmented } from 'antd';
import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';
import type { EffectCallback, FC } from 'react';
import { useEffect, useState } from 'react';
import cssModuleClasses from './DetailBotAI.module.scss';

const DetailBotAI: FC = () => {
  const router = useRouter();
  const nextParams = useParams();
  const dispatch = useAppDispatch();
  const t = useTranslations('TrainBot');
  const { selectedBot, codeBot } = useBotFilter();
  const [selectedTab, setSelectedTab] = useState<string>(KEY_DETAIL);
  const { responseDetailBot, responseTrainChatBot, responseUploadLink, responseUpdateBot } =
    useAppSelector(chatSelector);

  useEffect(() => {
    if (codeBot && codeBot !== nextParams.botCode && selectedBot !== 'all') {
      router.push(`${PRIVATE_ROUTERS.CHAT_BOT_AI_NEW.INDEX}/${codeBot}?t=${selectedTab}&botId=${selectedBot}`);
    }
  }, [codeBot]);

  useEffect(() => {
    const currentBotCode = nextParams.botCode?.toString();
    if (currentBotCode) {
      dispatch(getDetailChatBot({ code: currentBotCode }));
      dispatch(detailSettingBot({ code: currentBotCode }));
    }
  }, [nextParams.botCode, dispatch, responseTrainChatBot, responseUploadLink, responseUpdateBot]);

  const handleChangeTab = (key: string): void => {
    setSelectedTab(key);
  };

  const renderContentTab = (recorDataChatBot: DetailInfoBot) => {
    switch (selectedTab) {
      case KEY_DETAIL:
        return <DetailChatbotNew recorDataChatBot={recorDataChatBot} />;
      case KEY_DIP:
        return <EmbedPage recorDataChatBot={recorDataChatBot} />;
      case KEY_SETTING:
        return <SettingChatbot />;
      default:
        return null;
    }
  };

  useEffectOnce((): ReturnType<EffectCallback> => {
    dispatch(detailSettingBot({ code: String(nextParams.botCode) }))
      .unwrap()
      .then(() => {});
    dispatch(getAllChatBot({ page: 0, typeChatBot: TypeApi.GET_NEW }));

    return (): void => {
      dispatch(resetResponseAllConservation(undefined));
      dispatch(deleteFileUpload(undefined));
      window.localStorage.removeItem('chatIdBotBox');
    };
  });

  const DetailIcon = () => {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        className="lucide lucide-database w-4 h-4"
      >
        <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
        <path d="M3 5V19A9 3 0 0 0 21 19V5"></path>
        <path d="M3 12A9 3 0 0 0 21 12"></path>
      </svg>
    );
  };

  const EmbedIcon = () => {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        className="lucide lucide-code w-4 h-4"
      >
        <polyline points="16 18 22 12 16 6"></polyline>
        <polyline points="8 6 2 12 8 18"></polyline>
      </svg>
    );
  };

  const SettingsIcon = () => {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        className="lucide lucide-settings w-4 h-4"
      >
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
        <circle cx="12" cy="12" r="3"></circle>
      </svg>
    );
  };

  return (
    <>
      {responseDetailBot && <ChatbotTitle data={responseDetailBot} />}
      <div className={clsx('w-full h-full relative bg-white overflow-hidden', cssModuleClasses['detail-bot-AI__wrap'])}>
        {responseDetailBot && (
          <div className={clsx('w-full h-full px-5', cssModuleClasses['detail-bot-AI__container'])}>
            <Segmented
              style={{ width: '100%' }}
              block
              shape="round"
              value={selectedTab}
              onChange={(value) => handleChangeTab(String(value))}
              options={[
                {
                  value: KEY_DETAIL,
                  label: (
                    <div className="flex flex-row gap-2 items-center justify-center">
                      <DetailIcon />
                      <CustomLabel>{t('train_bot_text_10')}</CustomLabel>
                    </div>
                  ),
                },
                {
                  value: KEY_DIP,
                  label: (
                    <div className="flex flex-row gap-2 items-center justify-center">
                      <EmbedIcon />
                      <CustomLabel>{t('train_bot_text_11')}</CustomLabel>
                    </div>
                  ),
                },
                {
                  value: KEY_SETTING,
                  label: (
                    <div className="flex flex-row gap-2 items-center justify-center">
                      <SettingsIcon />
                      <CustomLabel>{t('train_bot_text_12')}</CustomLabel>
                    </div>
                  ),
                },
              ]}
              size="small"
            />
            <div className="mt-5 w-full">{renderContentTab(responseDetailBot)}</div>
          </div>
        )}
        <ChatBotBox recorDataChatBot={responseDetailBot as GetAllChatBotResponse} selectedTab={selectedTab} />
      </div>
    </>
  );
};

export default DetailBotAI;
