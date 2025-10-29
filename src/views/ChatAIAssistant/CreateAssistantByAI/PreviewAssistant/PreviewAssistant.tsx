import { FC, useEffect, useState } from 'react';

import { promptSelector } from '@/api/prompt';
import iconBox from '@/assets/icons/box.png';
import { PromptWorkflowType } from '@/config/enum';
import { useAppSelector } from '@/hooks';
import { SmartAssistantAnsweredView } from '@/views/ChatWithAssistant/SmartAssistant/SmartAssistantAnswered';
import { SmartAssistantByAI } from '@/views/ChatWithAssistant/SmartAssistant/SmartAssistantByAI';
import clsx from 'clsx';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import cssModuleClasses from './PreviewAssistant.module.scss';

const PreviewAssistant: FC<{
  promptType: PromptWorkflowType;
  promptId?: number;
  randomId?: number;
}> = ({ promptType, promptId, randomId }) => {
  const { resCreatePrompt, resUpdatePrompt } = useAppSelector(promptSelector);

  const searchParams = useSearchParams();
  const [assistantId, setAssistantId] = useState<number>();

  useEffect(() => {
    if (promptId) {
      setAssistantId(promptId);
    }
  }, [promptId]);

  useEffect(() => {
    if (searchParams.has('assistant-id') && searchParams.get('assistant-id')) {
      setAssistantId(Number(searchParams.get('assistant-id')));
    } else {
      setAssistantId(undefined);
    }
  }, [searchParams.get('assistant-id'), resCreatePrompt, resUpdatePrompt]);

  return (
    <div className={clsx('flex flex-col p-4 h-full', cssModuleClasses['main-preview-component'])}>
      <div className="py-2.5 text-center font-medium">Kết quả</div>

      {assistantId ? (
        promptType === PromptWorkflowType.GPT ? (
          <SmartAssistantByAI assistantIdRent={assistantId} randomId={randomId} />
        ) : (
          <SmartAssistantAnsweredView assistantIdRent={assistantId} randomId={randomId} />
        )
      ) : (
        <div className={clsx(cssModuleClasses['preview-image'], 'flex-1 flex justify-center items-center')}>
          <Image src={iconBox} alt="" width={60} height={60} />
        </div>
      )}
    </div>
  );
};

export default PreviewAssistant;
