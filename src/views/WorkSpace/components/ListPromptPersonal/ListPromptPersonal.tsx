/* eslint-disable @typescript-eslint/no-explicit-any */

import { FC } from 'react';

import {
  deletePrompt,
  getPromptPersonalWorkSpace,
  promptDeleteSave,
  promptSelector,
  promptUserSave,
} from '@/api/prompt';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { GetPromptAssistantRes } from '@/types/api/prompt';
import { Spin } from 'antd';
import cssModuleClasses from './ListPromptPersonal.module.scss';

import { TypePromptPersonal } from '@/config/enum';
import { useRouter } from 'nextjs-toploader/app';

import { PromptAssistantItem } from '@/components/PromptAssistantItem';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

const ListPromptPersonal: FC = () => {
  const t = useTranslations('ListPromptPersonal');
  const dispatch = useAppDispatch();
  const { resGetPromptPersonal, pendingGetPromptCommunities } = useAppSelector(promptSelector);

  const nextRouter = useRouter();

  const handleDeletePrompt = (id: number) => {
    dispatch(deletePrompt({ id }));
  };

  const handleSeeDetail = (id: number) => {
    nextRouter.push(`/create-assistant-by-ai?assistant-id=${id}`);
  };

  const handleSetHeart = (e: any, item: GetPromptAssistantRes, type?: TypePromptPersonal) => {
    e.stopPropagation();

    if (!item.saved) {
      dispatch(promptUserSave({ promptId: item.id, typeWordSpace: type }));
    } else {
      dispatch(promptDeleteSave({ promptId: item.id, typeWordSpace: type }));
    }
  };

  const renderItem = (data: GetPromptAssistantRes[], title: string, type: TypePromptPersonal) => {
    return (
      <div>
        <div className="mb-5">
          <span className="text-[#1A1A1A] text-base lg:text-lg font-bold">{title}</span>
        </div>

        {data.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.map((item, index) => (
              <PromptAssistantItem
                key={index}
                type={type}
                item={item}
                handleSeeDetail={handleSeeDetail}
                handleSetHeart={handleSetHeart}
                handleDelete={handleDeletePrompt}
              />
            ))}
          </div>
        ) : (
          <div className="text-center font-medium text-lg">Chưa có dữ liệu</div>
        )}
      </div>
    );
  };

  useEffectOnce(() => {
    dispatch(getPromptPersonalWorkSpace({}));
  });

  return (
    <>
      <div className="block md:hidden fixed top-0 w-full h-10 bg-[#029697]"></div>

      <div className={clsx(cssModuleClasses['section-prompt-community'], 'mt-12 lg:mt-0 px-2 lg:px-0')}>
        <div className={cssModuleClasses['section-prompt-header-title']}>
          <div className={clsx(cssModuleClasses['title-welcome'], 'my-2 lg:my-0')}>
            <span>
              &quot;{t('text_title_1')}
            <br /> {t('text_title_2')}&quot;
          </span>
        </div>

        <div className="flex justify-center gap-2.5 items-center mb-5 lg:mb-0">
          <div className="bg-[#FFFEDA] rounded-[5px] text-[#047CC0] py-2 px-2 text-xs md:text-sm lg:text-base">{t('text_title_3')}</div>
          <div className="bg-[#F4F4F6] rounded-[5px] py-2 px-2 text-xs md:text-sm lg:text-base">
            <span className="text-[#1A1A1A] font-bold ">41.80 M</span>
            <span className="text-[#1A1A1A] ml-1">{t('text_title_4')}</span>
          </div>
        </div>

        <div className="text-[#1A1A1A] font-semibold text-base">{t('text_title_5')}</div>
      </div>

      {pendingGetPromptCommunities ? (
        <div className="text-center mt-10">
          <Spin />
        </div>
      ) : (
        resGetPromptPersonal && (
          <>
            <div className="flex flex-col gap-5 mt-2">
              {renderItem(resGetPromptPersonal.myList, t('text_created_assistant'), TypePromptPersonal.myList)}
              {renderItem(resGetPromptPersonal.savedList, t('text_saved_assistant'), TypePromptPersonal.savedList)}
              {renderItem(resGetPromptPersonal.recentList, t('text_recent_assistant'), TypePromptPersonal.recentList)}
            </div>
          </>
        )
      )}
    </div>
    </>
  );
};

export default ListPromptPersonal;
