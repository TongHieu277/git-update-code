'use client';

import { discoverSelector, getHistoryAll } from '@/api/discover';
import { ChatSource } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { Link } from '@/i18n/routing';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Form, Input, Spin } from 'antd';
import clsx from 'clsx';
import Image from 'next/image';
import { FC } from 'react';

import iconGrok from '@/assets/icons/grok.svg';
import iconChatBot from '@/assets/images/iconChatBot.png';
import iconChatGPT from '@/assets/images/iconChatGpt.png';
import imageDeepSeek from '@/assets/images/image-deepspeek.png';
import iconClaudeAI from '@/assets/images/img_claudeai.png';
import iconGemini from '@/assets/images/img_gemini.png';
import { NEXT_PUBLIC_URL_IMAGE, TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07 } from '@/config/constants';
import { tripleDESEncryptText } from '@/utils';
import dayjs from 'dayjs';
import { useRouter } from 'nextjs-toploader/app';

const { CHAT_WITH_ASSISTANT } = PRIVATE_ROUTERS;

const AllHistory: FC = () => {
  const nextRouter = useRouter();
  const dispatch = useAppDispatch();
  const { resGetHistory, pendingGetHistory } = useAppSelector(discoverSelector);

  const renderIcon = (source: number) => {
    switch (source) {
      case ChatSource.GPT:
        return iconChatGPT;

      case ChatSource.GEMINI:
        return iconGemini;

      case ChatSource.CLAUDE:
        return iconClaudeAI;

      case ChatSource.GROK:
        return iconGrok;

      case ChatSource.DEEPSEEK:
        return imageDeepSeek;

      default:
        return '';
    }
  };

  const renderNameChatHistory = (source: number) => {
    switch (source) {
      case ChatSource.GPT:
        return 'Chat GPT';

      case ChatSource.GEMINI:
        return 'Gemini';

      case ChatSource.CLAUDE:
        return 'Claude AI';

      case ChatSource.GROK:
        return 'Grok';

      case ChatSource.DEEPSEEK:
        return 'DeepSeek';

      default:
        return '';
    }
  };

  const handleNextChat = (source: number, chatId: number) => {
    const encryptChatId = window.encodeURIComponent(tripleDESEncryptText(Number(chatId).toString()) as string);

    switch (source) {
      case ChatSource.GPT:
        nextRouter.push(`${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}?q=${encryptChatId}`);
        break;

      case ChatSource.GEMINI:
        nextRouter.push(`${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_GEMINI}?q=${encryptChatId}`);
        break;

      case ChatSource.CLAUDE:
        nextRouter.push(`${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_CLAUDE_AI}?q=${encryptChatId}`);
        break;

      case ChatSource.GROK:
        nextRouter.push(`${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_GROK}?q=${encryptChatId}`);
        break;

      case ChatSource.DEEPSEEK:
        nextRouter.push(`${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.CHAT_WITH_DEEP_SEEK}?q=${encryptChatId}`);
        break;

      default:
        break;
    }
  };

  const handleNextChatPrompt = (promptId: number, chatId: number) => {
    const encryptChatId = window.encodeURIComponent(tripleDESEncryptText(Number(chatId).toString()) as string);
    const encryptPromptId = window.encodeURIComponent(tripleDESEncryptText(promptId.toString())!);

    nextRouter.push(
      `${CHAT_WITH_ASSISTANT.INDEX}${CHAT_WITH_ASSISTANT.SMART_ASSISTANT}/${encryptPromptId}?q=${encryptChatId}`,
    );
  };

  const handleNextChatBot = (code: string, id: number) => {
    nextRouter.push(`${PRIVATE_ROUTERS.CHAT_BOT_AI.INDEX}/${code}?t='KEY_DETAIL'&botId=${id}`);
  };

  useEffectOnce(() => {
    dispatch(getHistoryAll());
  });

  return (
    <div className="h-full overflow-y-auto">
      {pendingGetHistory ? (
        <div className="h-full flex justify-center items-center">
          <Spin />
        </div>
      ) : (
        resGetHistory && (
          <div className="p-3 lg:p-6 flex flex-col gap-5">
            <div>
              <Form>
                <Form.Item style={{ marginBottom: 0 }}>
                  <Input placeholder="Tìm kiếm" prefix={<FontAwesomeIcon icon={faSearch} />} className="h-10" />
                </Form.Item>
              </Form>
            </div>
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="text-xl font-semibold">
                  <span>Lịch sử chat</span>
                </div>

                <div className="w-fit inline-block">
                  <Link href={PRIVATE_ROUTERS.HISTORY.ALL_HISTORY_CHAT} className="no-underline text-black">
                    Xem thêm
                  </Link>
                </div>
              </div>

              <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                {resGetHistory.chatHistory &&
                  resGetHistory.chatHistory.length > 0 &&
                  resGetHistory.chatHistory.map((item) => (
                    <div
                      className={clsx(
                        'cursor-pointer flex px-4 py-1 items-center gap-3 rounded-lg border border-solid border-[#52649a21] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.08),_0_8px_24px_0_rgba(0,0,0,0.04)]',
                      )}
                      onClick={() => handleNextChat(item.source, item.id)}
                      key={item.id}
                    >
                      <Image src={renderIcon(item.source)} alt="" className="w-12 h-12 rounded-full" />
                      <div className="flex flex-col">
                        <div className="font-medium text-base">{renderNameChatHistory(item.source)}</div>
                        <div title={item.title} className="line-clamp-1">
                          {item.title}
                        </div>
                        <div className="text-xs">
                          {dayjs(item.createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="text-xl font-semibold">
                  <span>Trợ lý đã tạo</span>
                </div>

                <div className="w-fit inline-block">
                  <Link href={PRIVATE_ROUTERS.CHAT_BOT_AI_V2.INDEX} className="no-underline text-black">
                    Xem thêm
                  </Link>
                </div>
              </div>

              <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                {resGetHistory.chatbotHistory &&
                  resGetHistory.chatbotHistory.length > 0 &&
                  resGetHistory.chatbotHistory.map((item) => (
                    <div
                      className={clsx(
                        'cursor-pointer flex px-4 py-1 items-center gap-3 rounded-lg border border-solid border-[#52649a21] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.08),_0_8px_24px_0_rgba(0,0,0,0.04)]',
                      )}
                      onClick={() => handleNextChatBot(item.code, item.id)}
                      key={item.id}
                    >
                      <Image src={iconChatBot} alt="" className="w-12 h-12 rounded-full" />
                      <div className="flex flex-col">
                        <p title={item.name} className="font-medium text-base line-clamp-1">
                          {item.name}
                        </p>
                        <p title={item.description} className="line-clamp-1">
                          {item.description}
                        </p>
                        <div className="text-xs">
                          {dayjs(item.createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <div className="text-xl font-semibold mb-4">Trợ lý mới sử dụng</div>

              <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
                {resGetHistory.assistantHistory &&
                  resGetHistory.assistantHistory.length > 0 &&
                  resGetHistory.assistantHistory.map((item) => (
                    <div
                      className={clsx(
                        'cursor-pointer flex px-4 py-1 items-center gap-3 rounded-lg border border-solid border-[#52649a21] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.08),_0_8px_24px_0_rgba(0,0,0,0.04)]',
                      )}
                      onClick={() => handleNextChatPrompt(item.promptId, item.chatId)}
                      key={item.chatId}
                    >
                      <Image
                        src={`${NEXT_PUBLIC_URL_IMAGE}${item.icon}`}
                        width={20}
                        height={20}
                        alt=""
                        className="w-12 h-12 rounded-full"
                        unoptimized
                      />
                      <div className="flex flex-col justify-between">
                        <p title={item.chatTitle} className="font-medium text-base line-clamp-1">
                          {item.chatTitle}
                        </p>
                        <p title={JSON.parse(item.promptDescription).description} className="line-clamp-1">
                          {JSON.parse(item.promptDescription).description}
                        </p>
                        <p className="text-xs">
                          {dayjs(item.createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default AllHistory;
