'use client';

import type { StaticImageData } from 'next/image';
import type { FC } from 'react';

import type { SmartWorkflowRes } from '@/types/api/smart-workflow';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useBoolean } from 'usehooks-ts';

import { faEllipsis, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Dropdown } from 'antd';
import Image from 'next/image';

import { chatSelector } from '@/api/chat';
import { deleteWorkflow, getListWorkflow, smartWorkflowSelector } from '@/api/smart-workflow';
import { TypeApi, WorkflowStatus } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { Link } from '@/i18n/routing';
import { checkIsJson } from '@/utils';

import { ModalCreateUpdateWorkflow } from './ModalCreateUpdateWorkflow';

import iconChatBotAI from '@/assets/icons/bot_02.png';
import iconWorkflow from '@/assets/icons/icon-Workflow-v2.jpg';
import iconPrimaryCheck from '@/assets/icons/icon-primary-check.svg';

import cssModuleClasses from './SmartWorkflow.module.scss';

const SmartWorkflow: FC = () => {
  const t = useTranslations('SmartWorkflow');

  const dispatch = useAppDispatch();

  const { responseDetailBot } = useAppSelector(chatSelector);
  const { resListWorkflow, resCreateWorkflow } = useAppSelector(smartWorkflowSelector);

  const currentPage = useRef<number>(0);
  const isModalCreateUpdateWorkflow = useBoolean(false);
  const [recordSmartWorkflow, setRecordSmartWorkflow] = useState<SmartWorkflowRes>();

  const handleOpenModal = (record?: SmartWorkflowRes): void => {
    setRecordSmartWorkflow(record);
    isModalCreateUpdateWorkflow.setTrue();
  };

  const handleCancelModal = (): void => {
    setRecordSmartWorkflow(undefined);
    isModalCreateUpdateWorkflow.setFalse();
  };

  const handleDeleteWorkflow = (code: string): void => {
    dispatch(deleteWorkflow({ code }));
  };

  const handleGetListWorkflow = (): void => {
    dispatch(
      getListWorkflow({
        page: currentPage.current,
        typeApi: TypeApi.GET_NEW,
      }),
    );
  };

  const getImageBotAI = useMemo((): StaticImageData | undefined => {
    if (responseDetailBot) {
      if (
        responseDetailBot.note &&
        checkIsJson(responseDetailBot.note) &&
        JSON.parse(responseDetailBot.note).logoCompany
      ) {
        return JSON.parse(responseDetailBot.note).logoCompany;
      }

      return iconChatBotAI;
    }

    return undefined;
  }, [responseDetailBot]);

  useEffect((): void => {
    handleCancelModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resCreateWorkflow]);

  useEffectOnce((): void => {
    handleGetListWorkflow();
  });

  return (
    <>
      <div className={clsx('w-full h-full', cssModuleClasses['sw__wrap'])}>
        <div className={clsx('w-full h-full px-3 pb-3', cssModuleClasses['sw__container'])}>
          {responseDetailBot && (
            <>
              <div className={cssModuleClasses['sw-header__wrap']}>
                <div
                  className={clsx('flex justify-between items-center pb-3', cssModuleClasses['sw-header__container'])}
                >
                  <div className={clsx('flex gap-x-2 items-center', cssModuleClasses['sw-header__infor-bot'])}>
                    <div
                      className={clsx(
                        'p-2 overflow-hidden rounded w-10 h-10 lg:w-12 lg:h-12 flex justify-center items-center',
                        cssModuleClasses['infor-bot__avatar'],
                      )}
                    >
                      {getImageBotAI && <Image src={getImageBotAI} alt="" className="w-full h-full object-contain" />}
                    </div>
                    <div className={clsx('flex flex-col', cssModuleClasses['infor-bot__info'])}>
                      <div className={clsx('font-medium', cssModuleClasses['infor-bot__name'])}>
                        <span>{responseDetailBot.name}</span>
                      </div>
                      <div
                        className={clsx(
                          'whitespace-nowrap text-ellipsis w-full text-xs',
                          cssModuleClasses['infor-bot__description'],
                        )}
                      >
                        <span>{responseDetailBot.description}</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-fit h-fit">
                    <Button
                      type="primary"
                      icon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => {
                        handleOpenModal();
                      }}
                    >
                      {t('text_create')}
                    </Button>
                  </div>
                </div>
              </div>

              <div className={clsx('mt-3 lg:mt-6', cssModuleClasses['sw-body__wrap'])}>
                <div className={clsx('grid lg:grid-cols-4 lg:gap-8', cssModuleClasses['sw-workflow__list'])}>
                  {resListWorkflow?.items?.map(({ id, name, status, description, code }) => (
                    <div
                      className={clsx('bg-white rounded-lg overflow-hidden', cssModuleClasses['sw-workflow__item'])}
                      key={id}
                    >
                      <Link
                        href={`${PRIVATE_ROUTERS.SMART_WORKFLOW.INDEX}${PRIVATE_ROUTERS.SMART_WORKFLOW.DETAIL}/${code}`}
                        className={clsx('flex items-center gap-x-2 p-4 cursor-pointer', cssModuleClasses['item__link'])}
                      >
                        <div className={clsx('rounded overflow-hidden w-9 h-9', cssModuleClasses['item__logo'])}>
                          <Image
                            src={iconWorkflow}
                            alt=""
                            className="object-contain w-full h-full"
                            width={36}
                            height={36}
                          />
                        </div>
                        <div
                          className={clsx('flex-1 flex flex-col items-start gap-y-1', cssModuleClasses['item__infor'])}
                        >
                          <div
                            className={clsx('w-full flex items-center justify-between', cssModuleClasses['infor__top'])}
                          >
                            <div className="flex-1 flex items-center gap-x-1.5">
                              <div className={clsx('font-semibold', cssModuleClasses['infor__name'])}>
                                <span>{name}</span>
                              </div>
                              <div className={clsx(cssModuleClasses['infor__status'])}>
                                {status === WorkflowStatus.PUBLISH && (
                                  <div className={clsx(cssModuleClasses['infor-status__icon'])}>
                                    <Image src={iconPrimaryCheck} alt="" className="object-contain" />
                                  </div>
                                )}
                                <div className={clsx(cssModuleClasses['infor-status__text'])}>
                                  <span></span>
                                </div>
                              </div>
                            </div>

                            <Dropdown
                              menu={{
                                items: [
                                  {
                                    key: '1',
                                    label: t('text_update'),
                                    onClick: (e) => {
                                      e.domEvent.stopPropagation();
                                    },
                                  },
                                  {
                                    key: '2',
                                    label: t('text_delete'),
                                    onClick: (e) => {
                                      e.domEvent.stopPropagation();
                                      handleDeleteWorkflow(code);
                                    },
                                  },
                                ],
                              }}
                            >
                              <div
                                className={clsx(
                                  'rounded-md overflow-hidden w-8 h-8',
                                  cssModuleClasses['item-dropdown-action__wrap'],
                                )}
                              >
                                <div
                                  className={clsx(
                                    'text-slate-500 w-full h-full flex justify-center items-center',
                                    cssModuleClasses['item-dropdown-action__container'],
                                  )}
                                >
                                  <FontAwesomeIcon icon={faEllipsis} />
                                </div>
                              </div>
                            </Dropdown>
                          </div>

                          <div className={clsx('w-full text-xs inline-block', cssModuleClasses['infor__description'])}>
                            <span>{description}</span>
                          </div>

                          <div className="">
                            <div className="">
                              <span></span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <ModalCreateUpdateWorkflow
        open={isModalCreateUpdateWorkflow.value}
        onCancel={handleCancelModal}
        recordSmartWorkflow={recordSmartWorkflow}
      />
    </>
  );
};

export default SmartWorkflow;
