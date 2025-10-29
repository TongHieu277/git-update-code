/* eslint-disable @typescript-eslint/no-explicit-any */

import { promptDeleteSave } from '@/api/prompt';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { FC, useEffect } from 'react';

import { GetPromptAssistantRes } from '@/types/api/prompt';
import { useRouter } from 'nextjs-toploader/app';

import { getGroupPromptList, memberSelector } from '@/api/group-member';
import { PromptAssistantItem } from '@/components/PromptAssistantItem';
import { useSearchParams } from 'next/navigation';
import { Prompt } from '@/types/api/work-space';

const SuggestionPrompt: FC = () => {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const workspaceGroupId = searchParams.get('workspaceGroupId');
  const { responseGroupPromptList } = useAppSelector(memberSelector);

  useEffect(() => {
    if (workspaceGroupId) {
      dispatch(getGroupPromptList({ id: Number(workspaceGroupId) }));
    }
  }, [workspaceGroupId, dispatch]);

  const nextRouter = useRouter();

  const handleSeeDetail = (id: number) => {
    nextRouter.push(`/create-assistant-by-ai?assistant-id=${id}`);
  };

  const handleSetHeart = (e: any, item: Partial<GetPromptAssistantRes> | Partial<Prompt>) => {
    e.stopPropagation();
    if (item.id) dispatch(promptDeleteSave({ promptId: item.id }));
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {responseGroupPromptList &&
        responseGroupPromptList.data &&
        responseGroupPromptList.data.length > 0 &&
        responseGroupPromptList.data.map((item, index) => (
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
