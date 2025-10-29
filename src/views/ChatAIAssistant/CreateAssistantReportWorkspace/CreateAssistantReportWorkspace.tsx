'use client';

import clsx from 'clsx';
import { FC, useState } from 'react';

import { PromptWorkflowType } from '@/config/enum';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRouter } from 'nextjs-toploader/app';
import { CreateAssistantByChat } from './CreateAssistantByChat';
import { CreateAssistantForm } from './CreateAssistantForm';
import cssModuleClasses from './CreateAssistantReportWorkspace.module.scss';
import { PreviewAssistant } from './PreviewAssistant';

const KEY_CREATE_AUTO = 'KEY_CREATE_AUTOMATICALLY';
const KEY_CREATE_BASIC = 'KEY_CREATE_BASIC_ASSISTANT';

const tabsItem = [
  { key: KEY_CREATE_AUTO, label: 'Tạo trợ lý báo cáo tự động' },
  { key: KEY_CREATE_BASIC, label: 'Tạo trợ lý báo cáo' },
];

const CreateAssistantReportWorkspace: FC = () => {
  const [promptId, setPromptId] = useState<number>();
  const [randomId, setRandomId] = useState<number>();
  const [keyTab, setKeyTab] = useState<string | undefined>(KEY_CREATE_BASIC);
  const nextRouter = useRouter();

  const handleBack = () => {
    nextRouter.back();
  };

  const handleSetKeyTab = (key: string) => {
    setKeyTab(key);
  };

  const handleSetPromptId = (id: number) => {
    setPromptId(id);
  };

  const handleRandomId = (id: number) => {
    setRandomId(id);
  };

  return (
    <div className={clsx(cssModuleClasses['main-create-assistant'], 'flex flex-col')}>
      <div
        className={`flex justify-between items-center px-5 py-2.5 border-b border-0 border-solid border-gray-200 ${cssModuleClasses['btn-back']}`}
      >
        <div className="flex items-center gap-6">
          <FontAwesomeIcon icon={faArrowLeft} className="cursor-pointer text-lg text-white" onClick={handleBack} />

          <span className="font-bold text-white">Tạo trợ lý báo cáo</span>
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
          </>
        </div>

        <div className="hidden lg:block w-full h-full">
          <PreviewAssistant promptType={PromptWorkflowType.VIDEO} promptId={promptId} randomId={randomId} />
        </div>
      </div>
    </div>
  );
};

export default CreateAssistantReportWorkspace;
