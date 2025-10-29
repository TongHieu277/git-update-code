'use client';

import type { EffectCallback, FC } from 'react';

import { chatSelector, getAllChatBot } from '@/api/chat';

import { useTranslations } from 'next-intl';
// import Image from 'next/image';
import { clsx } from 'clsx';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  deleteFileUpload,
  detailSettingBot,
  getAllHistoryChatBot,
  getDetailChatBot,
  resetResponseAllConservation,
} from '@/api/chat/action';
import { TypeApi } from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';

import { DetailChatbot } from '../DetailChatbot';
import { EmbedPage } from '../Embed';
import { InboxList } from '../InboxList';
import { SettingChatbot } from '../SettingChatbot';
import { StatisticalView } from '../Statistical';
// import { SmartWorkflow } from './SmartWorkflow';

// import iconChatBot from '@/assets/images/iconChatBot.png';

import { Tabs } from 'antd';

import cssModuleClasses from './DetailBotAI.module.scss';

export const KEY_DETAIL = 'KEY_DETAIL';
export const KEY_HISTORY = 'KEY_HISTORY';
const KEY_DIP = 'KEY_DIP';
const KEY_SETTING = 'KEY_SETTING';
const KEY_STATISTICS = 'KEY_STATISTICS';
// const KEY_SMART_WORKFLOW = 'KEY_SMART_WORKFLOW';

// const arrayKey = [KEY_DETAIL, KEY_HISTORY, KEY_DIP, KEY_SETTING, KEY_STATISTICS];

const DetailBotAI: FC = () => {
  const t = useTranslations('TrainBot');

  const dispatch = useAppDispatch();

  const { responseDetailBot, responseTrainChatBot, responseUploadLink, responseUpdateBot } =
    useAppSelector(chatSelector);

  const [selectedTab, setSelectedTab] = useState<string>(KEY_DETAIL);
  const nextParams = useParams();
  const nextSearchParams = useSearchParams();

  const handleChangeTab = (key: string): void => {
    setSelectedTab(key);
  };

  // const convertKeyTabToText = (key: string): string => {
  //   switch (key) {
  //     case KEY_HISTORY:
  //       return t('train_bot_text_9');
  //     case KEY_DETAIL:
  //       return t('train_bot_text_10');
  //     case KEY_DIP:
  //       return t('train_bot_text_11');
  //     case KEY_SETTING:
  //       return t('train_bot_text_12');
  //     case KEY_STATISTICS:
  //       return t('train_bot_statistical');
  //     default:
  //       return '';
  //   }
  // };

  const handleGetApiBotAI = (): void => {
    if (nextParams.botCode) {
      dispatch(getDetailChatBot({ code: nextParams.botCode?.toString() }))
        .unwrap()
        .then(() => {
          if (selectedTab === KEY_HISTORY) {
            dispatch(getAllHistoryChatBot({ chatBotId: Number(String(nextSearchParams.get('botId'))) }));
          }
        });
    }
  };

  useEffect((): void => {
    handleGetApiBotAI();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTab, responseTrainChatBot, responseUploadLink, responseUpdateBot]);

  useEffectOnce((): ReturnType<EffectCallback> => {
    dispatch(detailSettingBot({ code: String(nextParams.botCode) }))
      .unwrap()
      .then(({}) => {
        // if (data && data.type === BotType.BOT_WORKFLOW) {
        //   dispatch(getWorkflowByChatbot({ chatbotId: data.id }))
        //     .unwrap()
        //     .then((res) => {
        //       if (res && res.items && res.items.length > 0) {
        //         dispatch(getDetailWorkflow({ code: res.items[0].code }));
        //       }
        //     });
        // }
      });
    dispatch(getAllChatBot({ page: 0, typeChatBot: TypeApi.GET_NEW }));

    return (): void => {
      dispatch(resetResponseAllConservation(undefined));
      dispatch(deleteFileUpload(undefined));
      window.localStorage.removeItem('chatIdBotBox');
    };
  });

  return (
    <>
      {/* <div className="flex-1 h-full text-white relative bg-[#fff] flex-row sm:flex-col overflow-hidden">
        <div className={`w-full h-full flex flex-col relative text-[#343541]`}>
          <div className={`px-2 lg:px-5 py-2.5 lg:py-4`}>
            <div className={`flex h-full items-center overflow-x-scroll md:overflow-x-hidden`}>
              <div className="items-center gap-2 hidden md:flex">
                <Image src={iconChatBot} width={30} height={30} alt="" />
                <span className="text-base">Chatbot AI</span>
              </div>

              {responseDetailBot && (
                <div className="gap-6 flex-1 flex items-center justify-center">
                  {arrayKey.map((key) => (
                    <span
                      key={key}
                      className={`${
                        styles[selectedTab === key ? 'trainbot__tabbar_text_selected' : 'trainbot__tabbar_text']
                      } font-semibold`}
                      onClick={() => {
                        handleChangeTab(key);
                      }}
                    >
                      {convertKeyTabToText(key)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {responseDetailBot && (
            <div className="flex-1 overflow-hidden">
              {selectedTab === KEY_DETAIL ? (
                <DetailChatbot recorDataChatBot={responseDetailBot} selectedTab={selectedTab} />
              ) : selectedTab === KEY_HISTORY ? (
                <InboxList recorDataChatBot={responseDetailBot} />
              ) : selectedTab === KEY_DIP ? (
                <EmbedPage recorDataChatBot={responseDetailBot} />
              ) : selectedTab === KEY_SETTING ? (
                <SettingChatbot />
              ) : (
                <StatisticalView />
              )}
            </div>
          )}
        </div>
      </div> */}

      <div className={clsx('w-full h-full relative bg-white overflow-hidden', cssModuleClasses['detial-bot-AI__wrap'])}>
        {responseDetailBot && (
          <div className={clsx('w-full h-full', cssModuleClasses['detial-bot-AI__container'])}>
            <Tabs
              centered
              defaultActiveKey={KEY_DETAIL}
              items={[
                {
                  key: KEY_DETAIL,
                  label: t('train_bot_text_10'),
                  children: <DetailChatbot recorDataChatBot={responseDetailBot} selectedTab={selectedTab} />,
                },
                {
                  key: KEY_HISTORY,
                  label: t('train_bot_text_9'),
                  children: <InboxList recorDataChatBot={responseDetailBot} />,
                },
                {
                  key: KEY_DIP,
                  label: t('train_bot_text_11'),
                  children: <EmbedPage recorDataChatBot={responseDetailBot} />,
                },
                {
                  key: KEY_SETTING,
                  label: t('train_bot_text_12'),
                  children: <SettingChatbot />,
                },
                {
                  key: KEY_STATISTICS,
                  label: t('train_bot_statistical'),
                  children: <StatisticalView />,
                },
                // {
                //   key: KEY_SMART_WORKFLOW,
                //   label: t('text_workflow'),
                //   children: <SmartWorkflow />,
                // },
              ]}
              onChange={handleChangeTab}
              className={clsx('flex flex-col h-full', cssModuleClasses['detial-bot-AI__tabs'])}
              destroyInactiveTabPane
            />
          </div>
        )}
      </div>
    </>
  );
};

export default DetailBotAI;
