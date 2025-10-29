'use client';

import { FC, useRef, useState } from 'react';

import clsx from 'clsx';

import { getMyProfile } from '@/api/auth';
import {
  getDetailPrompt,
  promptSelector,
  resetResponseCreatePrompt,
  resetResponseDetail,
  updatePrompt,
} from '@/api/prompt';
import { ChatSource, PromptWorkflowType } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { CreatePromptReq } from '@/types/api/prompt';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';
import cssModuleClasses from './CreateAssistantByAI.module.scss';
import { CreateAssistantByChat } from './CreateAssistantByChat';
import { CreateAssistantForm } from './CreateAssistantForm';
import { CreateAssistantFormAdvanced } from './CreateAssistantFormAdvanced';
import { PreviewAssistant } from './PreviewAssistant';

const KEY_CREATE_AUTO = 'KEY_CREATE_AUTOMATICALLY';
const KEY_CREATE_BASIC = 'KEY_CREATE_BASIC_ASSISTANT';
const KEY_CREATE_ADVANCED = 'KEY_CREATE_ADVANCED_ASSISTANT';

const tabsItem = [
  { key: KEY_CREATE_AUTO, label: 'Tạo tự động' },
  { key: KEY_CREATE_BASIC, label: 'Tạo trợ lý cơ bản' },
  { key: KEY_CREATE_ADVANCED, label: 'Tạo trợ lý nâng cao' },
];

const CreateAssistantByAI: FC = () => {
  const dispatch = useAppDispatch();
  const { resDetailPrompt } = useAppSelector(promptSelector);

  const nextRouter = useRouter();
  const searchParams = useSearchParams();

  const [promptId, setPromptId] = useState<number>();
  const [randomId, setRandomId] = useState<number>();
  const [keyTab, setKeyTab] = useState<string | undefined>(undefined);
  const firstLoadOnly = useRef<boolean>(false);

  const handleBack = () => {
    nextRouter.push(`${PRIVATE_ROUTERS.WORK_SPACE.INDEX}${PRIVATE_ROUTERS.WORK_SPACE.WORK_SPACE_PERSONAL}`);
  };

  const handleSetPromptId = (id: number) => {
    setPromptId(id);
  };

  const handleRandomId = (id: number) => {
    setRandomId(id);
  };

  const handleDeleteParam = () => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('q')) {
      url.searchParams.delete('q');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleSetKeyTab = (key: string) => {
    if (resDetailPrompt && resDetailPrompt.data) {
      const mergeddescriptionVi = JSON.stringify({
        ...(resDetailPrompt ? JSON.parse(resDetailPrompt.data.descriptionVi!) : {}),
        name: resDetailPrompt.data.titleVi,
      });

      const payload: CreatePromptReq = {
        titleVi: resDetailPrompt.data.titleVi,
        titleEn: resDetailPrompt.data.titleVi,
        categoryId: resDetailPrompt.data.categoryId,
        descriptionVi: mergeddescriptionVi,
        descriptionEn: mergeddescriptionVi,
        sourceChat: ChatSource.GPT,
        guide: resDetailPrompt.data.guide,
        type: key === KEY_CREATE_ADVANCED ? PromptWorkflowType.PROMPT_WORKFLOW : PromptWorkflowType.GPT,
      };

      if (key === KEY_CREATE_ADVANCED || resDetailPrompt.data.type === PromptWorkflowType.PROMPT_WORKFLOW) {
        dispatch(updatePrompt({ ...payload, id: resDetailPrompt.data.id }))
          .unwrap()
          .then(() => {
            setKeyTab(key);
            handleDeleteParam();
          });
      } else {
        setKeyTab(key);
      }
    } else {
      setKeyTab(key);
    }
  };

  useEffectOnce(() => {
    if (!firstLoadOnly.current) {
      if (searchParams.has('assistant-id') && searchParams.get('assistant-id')) {
        dispatch(getDetailPrompt({ id: Number(searchParams.get('assistant-id')) }))
          .unwrap()
          .then(({ data }) => {
            if (data) {
              setKeyTab(data.type === PromptWorkflowType.PROMPT_WORKFLOW ? KEY_CREATE_ADVANCED : KEY_CREATE_BASIC);
            }
          });
      } else {
        setKeyTab(KEY_CREATE_BASIC);
      }

      firstLoadOnly.current = true;
    }
    dispatch(getMyProfile());

    return () => {
      dispatch(resetResponseCreatePrompt(undefined));
      dispatch(resetResponseDetail(undefined));
    };
  });

  return (
    <div className={clsx(cssModuleClasses['main-create-assistant'], 'flex flex-col')}>
      <div
        className={`flex justify-between items-center px-5 py-2.5 border-b border-0 border-solid border-gray-200 ${cssModuleClasses['btn-back']}`}
      >
        <div className="flex items-center gap-6">
          <FontAwesomeIcon icon={faArrowLeft} className="cursor-pointer text-lg text-white" onClick={handleBack} />

          <span className="font-bold text-white">Tạo trợ lý cá nhân hoá</span>
        </div>
      </div>
      <div className="flex flex-1 overflow-auto">
        <div className="w-full h-full border-r border-0 border-solid border-gray-200 pt-3 flex flex-col">
          <div
            className={`flex h-11 justify-center items-center bg-[#ececec] rounded-full w-fit mx-auto ${cssModuleClasses['select-tab']}`}
          >
            {tabsItem.map((tab) => (
              <div
                key={tab.key}
                className={clsx(
                  'h-full flex justify-center items-center font-medium px-6 text-[#838383]',
                  keyTab === tab.key ? cssModuleClasses['seleted-tabs'] : 'cursor-pointer ',
                )}
                onClick={() => handleSetKeyTab(tab.key)}
              >
                {tab.label}
              </div>
            ))}
            {/* <div
              className={clsx(
                'py-2 w-[110px] lg:w-[119px] h-full flex justify-center items-center font-semibold lg:hidden',
                keyTab === KEY_PREVIEW ? 'bg-white rounded-full shadow-sm' : 'cursor-pointer text-[#8f8f8f]',
              )}
              onClick={() => setKeyTab(KEY_PREVIEW)}
            >
              Xem trước
            </div> */}
          </div>

          <>
            <div className={keyTab === KEY_CREATE_AUTO ? 'block flex-1 overflow-hidden' : 'hidden'}>
              <CreateAssistantByChat
                keyTab={KEY_CREATE_AUTO}
                handleSetPromptId={handleSetPromptId}
                handleCallBack={handleRandomId}
              />
            </div>
            <div className={keyTab === KEY_CREATE_BASIC ? 'block flex-1 overflow-hidden' : 'hidden'}>
              <div className="py-3 px-4 h-full overflow-auto">
                <CreateAssistantForm />
              </div>
            </div>
            <div className={keyTab === KEY_CREATE_ADVANCED ? 'block flex-1 overflow-hidden' : 'hidden'}>
              <CreateAssistantFormAdvanced />
            </div>
            {/* <div
          className={clsx(
            'block lg:hidden w-full h-full',
            keyTab === KEY_PREVIEW ? 'block flex-1 overflow-hidden' : 'hidden',
          )}
        >
          <PreviewComponent promptType={promptType} promptId={promptId} randomId={randomId} />
        </div> */}
            {/* {keyTab === KEY_CREATE ? (
        <ChatCreateAssistant handleSetPromptId={handleSetPromptId} handleCallBack={handleRandomId} />
      ) : keyTab === KEY_CONFIGURE ? (
        <div className="py-3 px-4 flex-1 overflow-auto">
          <FormAssistantAnswered />
        </div>
      ) : (
        keyTab === KEY_PREVIEW && (
          <div className="block lg:hidden w-full h-full">
            <PreviewComponent promptType={promptType} promptId={promptId} randomId={randomId} />
          </div>
        )
      )} */}
          </>
        </div>

        <div className="hidden lg:block w-full h-full">
          <PreviewAssistant
            promptType={
              keyTab === KEY_CREATE_BASIC || keyTab === KEY_CREATE_AUTO
                ? PromptWorkflowType.GPT
                : PromptWorkflowType.PROMPT_WORKFLOW
            }
            promptId={promptId}
            randomId={randomId}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateAssistantByAI;
