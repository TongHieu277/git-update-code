'use client';

import { WorkSpaceComponentProps } from '@/types/components';
import { FC } from 'react';

import cssModuleClasses from './WorkSpace.module.scss';

import { getListCategoryPrompt } from '@/api/category-prompt';
import { CategoryPromptType, WorkSpaceType } from '@/config/enum';
import { useAppDispatch, useEffectOnce } from '@/hooks';
import { ListPromptCommunity } from './components/ListPromptCommunity';
import { ListPromptPersonal } from './components/ListPromptPersonal';

const WorkSpace: FC<WorkSpaceComponentProps> = ({ typeView }) => {
  const dispatch = useAppDispatch();

  useEffectOnce(() => {
    dispatch(getListCategoryPrompt({ type: CategoryPromptType.GPT }));
  });

  return (
    <div className={cssModuleClasses['main-workspace']}>
      {typeView === WorkSpaceType.Personal ? <ListPromptPersonal /> : <ListPromptCommunity />}
    </div>
  );
};

export default WorkSpace;
