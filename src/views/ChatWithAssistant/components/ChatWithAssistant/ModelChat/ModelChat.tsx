import { FC, useEffect, useState } from 'react';

import {
  ChatSource,
  convertTypeModelClaudeAIToName,
  convertTypeModelClaudeAIToText,
  convertTypeModelDeepSeekFromValueToName,
  convertTypeModelDeepSeekFromValueToText,
  convertTypeModelGeminiToName,
  convertTypeModelGeminiToText,
  convertTypeModelGPTToName,
  convertTypeModelGPTToText,
  convertTypeModelGrokFromValueToName,
  convertTypeModelGrokFromValueToText,
  TypeModelClaudeAI,
  TypeModelDeepSeek,
  TypeModelGemini,
  TypeModelGPT,
  TypeModelGrok,
} from '@/config/enum';
import { Popover } from 'antd';
import cssModuleClasses from './ModelChat.module.scss';

import { deleteFileUpload } from '@/api/chat';
import iconGrok from '@/assets/icons/grok.svg';
import iconChatGPT from '@/assets/images/iconChatGpt.png';
import imageDeepSeek from '@/assets/images/image-deepspeek.png';
import iconClaudeAI from '@/assets/images/img_claudeai.png';
import iconGemini from '@/assets/images/img_gemini.png';
import { STORAGE_KEY } from '@/config/constants';
import { useAppDispatch, useEffectOnce } from '@/hooks';
import { ModelChatProps } from '@/types/components';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import clsx from 'clsx';
import Image, { StaticImageData } from 'next/image';
// import { useSearchParams } from 'next/navigation';

const sourceIcons: Record<number, StaticImageData> = {
  [ChatSource.GPT]: iconChatGPT,
  [ChatSource.GEMINI]: iconGemini,
  [ChatSource.CLAUDE]: iconClaudeAI,
  [ChatSource.GROK]: iconGrok,
  [ChatSource.DEEPSEEK]: imageDeepSeek,
};

const sourceModelsMap = {
  [ChatSource.GPT]: Object.values(TypeModelGPT),
  [ChatSource.CLAUDE]: Object.values(TypeModelClaudeAI),
  [ChatSource.GEMINI]: Object.values(TypeModelGemini),
  [ChatSource.GROK]: Object.values(TypeModelGrok),
  [ChatSource.DEEPSEEK]: Object.values(TypeModelDeepSeek),
};

const ModelChat: FC<ModelChatProps> = ({ handleSelect, isModelChat, isSourceChat }) => {
  const dispatch = useAppDispatch();
  // const nextSearchParams = useSearchParams();

  const [selectedSource, setSelectedSource] = useState<number>();
  const [selectedModel, setSelectedModel] = useState<number>();
  const [openPopover, setOpenPopover] = useState<boolean>(false);

  const handleSelectModel = (source: ChatSource, model: number) => {
    if (source !== ChatSource.GPT) {
      dispatch(deleteFileUpload(undefined));
    }
    setSelectedSource(source);
    setSelectedModel(model);
    setOpenPopover(false);

    const modelName = getModelName(source, model);

    handleSelect(source, modelName);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ source, model }));
  };

  const handleOpenChange = (newOpen: boolean): void => {
    setOpenPopover(newOpen);
  };

  const getModelText = (source?: ChatSource, model?: number | string) => {
    switch (source) {
      case ChatSource.GPT:
        return convertTypeModelGPTToText(model as number);

      case ChatSource.GEMINI:
        return convertTypeModelGeminiToText(model as number);

      case ChatSource.CLAUDE:
        return convertTypeModelClaudeAIToText(model as number);

      case ChatSource.GROK:
        return convertTypeModelGrokFromValueToText(model as number);

      case ChatSource.DEEPSEEK:
        return convertTypeModelDeepSeekFromValueToText(model as number);

      default:
        return String(model);
    }
  };

  const getModelName = (source?: ChatSource, model?: number | string) => {
    switch (source) {
      case ChatSource.GPT:
        return convertTypeModelGPTToName(model as number);

      case ChatSource.GEMINI:
        return convertTypeModelGeminiToName(model as number);

      case ChatSource.CLAUDE:
        return convertTypeModelClaudeAIToName(model as number);

      case ChatSource.GROK:
        return convertTypeModelGrokFromValueToName(model as number);

      case ChatSource.DEEPSEEK:
        return convertTypeModelDeepSeekFromValueToName(model as number);

      default:
        return String(model);
    }
  };

  const content = (
    <div
      className="flex flex-col gap-1.5"
      style={{
        maxHeight: '350px',
        overflowY: 'auto',
        paddingRight: 8,
      }}
    >
      {Object.entries(sourceModelsMap).map(([source, models]) => (
        <div key={source}>
          <div className="mb-1.5">{ChatSource[Number(source)]}</div>
          <div className="flex flex-col cursor-pointer">
            {models.map(
              (model) =>
                typeof model === 'number' && (
                  <div
                    key={model}
                    onClick={() => handleSelectModel(Number(source) as ChatSource, model)}
                    className={clsx(
                      'flex items-center gap-2 pl-2  py-2 hover:bg-[#ebeaea] rounded-md',
                      selectedSource === Number(source) && selectedModel === model ? 'bg-[#ebeaea]' : '',
                    )}
                  >
                    <Image src={sourceIcons[Number(source)]} alt="" className="w-4 h-4 object-contain rounded-full" />
                    {getModelText(Number(source), model)}
                  </div>
                ),
            )}
          </div>
        </div>
      ))}
    </div>
  );

  useEffect(() => {
    if (typeof isSourceChat === 'number' && typeof isModelChat === 'number') {
      setSelectedSource(isSourceChat);
      setSelectedModel(isModelChat);
      const modelName = getModelName(isSourceChat, isModelChat);

      handleSelect(Number(isSourceChat), modelName);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ source: isSourceChat, model: isModelChat }));
    }
  }, [isSourceChat, isModelChat]);

  useEffectOnce(() => {
    const savedKey = window.localStorage.getItem(STORAGE_KEY);
    if (savedKey) {
      const { source, model } = JSON.parse(savedKey);

      setSelectedSource(source);
      setSelectedModel(model);
      const modelName = getModelName(source, model);

      handleSelect(source, modelName);
    } else {
      setSelectedSource(ChatSource.GPT);
      setSelectedModel(TypeModelGPT.CHAT_GPT_4O_MINI);
      handleSelect(ChatSource.GPT, convertTypeModelGPTToName(TypeModelGPT.CHAT_GPT_4O_MINI));
    }
  });

  return (
    <div className={clsx(cssModuleClasses['model-chat-footer'], 'flex')}>
      <Popover
        onOpenChange={handleOpenChange}
        trigger="click"
        open={openPopover}
        content={content}
        title="Danh sách mô hình"
      >
        <div className="flex items-center gap-2">
          {typeof selectedSource === 'number' && typeof selectedModel === 'number' ? (
            <div className="flex items-center gap-2 cursor-pointer">
              <Image src={sourceIcons[Number(selectedSource)]} alt="" className="w-4 h-4 object-contain rounded-full" />
              {getModelText(selectedSource, selectedModel)}
            </div>
          ) : null}

          {!openPopover ? (
            <FontAwesomeIcon icon={faChevronDown} className="text-[10px]" />
          ) : (
            <FontAwesomeIcon icon={faChevronUp} className="text-[10px]" />
          )}
        </div>
      </Popover>

      {/* <div className="bg-[#D9D9D9] rounded-2xl px-3 text-white text-xs py-0.5">Nghĩ kĩ hơn</div>

      <div className={cssModuleClasses['deep-research']}>Deep research</div> */}
    </div>
  );
};

export default ModelChat;
