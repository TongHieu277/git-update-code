/* eslint-disable @typescript-eslint/no-explicit-any */

import { promptDeleteSave, promptSelector } from '@/api/prompt';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { FC } from 'react';

import { GetPromptAssistantRes } from '@/types/api/prompt';
import { useRouter } from 'nextjs-toploader/app';

import { PromptAssistantItem } from '@/components/PromptAssistantItem';

const SuggestionPrompt: FC = () => {
  const dispatch = useAppDispatch();
  const { responseSuggestionPrompt } = useAppSelector(promptSelector);

  const nextRouter = useRouter();

  const handleSeeDetail = (id: number) => {
    nextRouter.push(`/create-assistant-by-ai?assistant-id=${id}`);
  };

  const handleSetHeart = (e: any, item: GetPromptAssistantRes) => {
    e.stopPropagation();

    dispatch(promptDeleteSave({ promptId: item.id }));
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {responseSuggestionPrompt &&
        responseSuggestionPrompt.data &&
        responseSuggestionPrompt.data.length > 0 &&
        responseSuggestionPrompt.data.map((item, index) => (
          <PromptAssistantItem
            key={index}
            item={item}
            handleSeeDetail={handleSeeDetail}
            handleSetHeart={handleSetHeart}
          />
        ))}
    </div>
  );
};

export default SuggestionPrompt;
