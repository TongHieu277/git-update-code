'use client';

import { FC, useRef } from 'react';

import { getWorkflowByChatbot } from '@/api/bot';
import { chatSelector, getAllChatBot } from '@/api/chat';
import { NEXT_PUBLIC_LINK_WORKFLOW, TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07 } from '@/config/constants';
import { TypeApi } from '@/config/enum';
import { BotType } from '@/config/enum/chatbot-ai';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { GetAllChatBotResponse } from '@/types/api/chat';
import {
  faChevronLeft,
  faChevronRight,
  faEllipsisVertical,
  faFileExport,
  faFilter,
  faSearch,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input, Select, Spin, Switch, Tabs } from 'antd';
import clsx from 'clsx';
import dayjs from 'dayjs';
import cssModuleClass from './Workflow.module.scss';

const Workflow: FC = () => {
  const dispatch = useAppDispatch();
  const { responseGetAllChatBot, pendingGetAllChatBot } = useAppSelector(chatSelector);
  const numberPage = useRef<number>(0);

  const getTimeSinceLastUpdate = (updatedAt: string) => {
    const updatedTime = new Date(updatedAt);
    const now = new Date();
    const diffMs = now.getTime() - updatedTime.getTime();

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} ngày trước`;
    if (hours > 0) return `${hours} giờ trước`;
    if (minutes > 0) return `${minutes} phút trước`;
    return `${seconds} giây trước`;
  };

  const handleDetailWorkflow = (data: GetAllChatBotResponse) => {
    dispatch(getWorkflowByChatbot({ chatbotId: data.id }))
      .unwrap()
      .then((res) => {
        if (res && res.items && res.items.length > 0) {
          window.open(`${NEXT_PUBLIC_LINK_WORKFLOW}/signin?fid=${res.items[0].code}`, '_blank');
          // dispatch(getDetailWorkflow({ code: res.items[0].code }));
        }
      });
    // nextRouter.push(`${PRIVATE_ROUTERS.CHAT_BOT_AI.INDEX}/${data.code}?t=${keyTab}&botId=${data.id}`);
    // dispatch(getDetailChatBot({ code: data.code }));
    // dispatch(detailSettingBot({ code: data.code }));
  };

  useEffectOnce(() => {
    dispatch(getAllChatBot({ type: BotType.BOT_WORKFLOW, page: numberPage.current, typeChatBot: TypeApi.GET_NEW }));
  });

  return (
    <div className={cssModuleClass['main-workflow']}>
      <div className="p-5 h-full flex flex-col">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-2xl font-bold">Tổng quan</div>
            <div>Tất cả các quy trình công việc, thông tin xác thực và thực thi mà bạn có quyền truy cập</div>
          </div>

          <Button type="primary">Tạo workflow</Button>
        </div>

        <div className={clsx('mt-3 flex-1', cssModuleClass['tab-workflow'])}>
          <Tabs
            items={[
              {
                key: '1',
                label: 'Workflow',
                children: (
                  <div className="h-full overflow-y-scroll pb-4">
                    <Form>
                      <div className="flex gap-3 justify-end">
                        <Form.Item>
                          <Input prefix={<FontAwesomeIcon icon={faSearch} />} placeholder="Tìm kiếm" />
                        </Form.Item>
                        <Form.Item initialValue={'3'} name="sort">
                          <Select
                            options={[
                              { label: 'Sort by last updated', value: '3' },
                              { label: 'Sort by last updated', value: '4' },
                            ]}
                          />
                        </Form.Item>
                        <Form.Item>
                          <Button>
                            <FontAwesomeIcon icon={faFilter} />
                          </Button>
                        </Form.Item>
                        <Form.Item>
                          <Button>
                            <FontAwesomeIcon icon={faFileExport} />
                          </Button>
                        </Form.Item>
                      </div>
                    </Form>

                    {pendingGetAllChatBot ? (
                      <div className="text-center">
                        <Spin />
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-col gap-3">
                          {responseGetAllChatBot &&
                            responseGetAllChatBot.items &&
                            responseGetAllChatBot.items.length > 0 &&
                            responseGetAllChatBot.items.map((item, index) => (
                              <div
                                key={index}
                                onClick={() => handleDetailWorkflow(item)}
                                className="flex justify-between items-center p-3 cursor-pointer rounded-lg border border-solid border-[#52649a21] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.08),_0_8px_24px_0_rgba(0,0,0,0.04)]"
                              >
                                <div>
                                  <div className="font-semibold text-base">{item.name}</div>
                                  <div>
                                    <span className="pr-2 border border-r border-solid border-[#52649a21]">
                                      Last updated {getTimeSinceLastUpdate('2025-03-27T07:41:36.694Z')}
                                    </span>
                                    <span className="pl-2">
                                      Created {dayjs(item.createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_07)}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-5">
                                  <div className="border border-solid rounded py-0.5 px-1 border-gray-300 text-gray-600">
                                    <FontAwesomeIcon icon={faUser} className="pr-1" />
                                    Personal
                                  </div>

                                  <div className="flex items-center gap-2 text-primary">
                                    Active <Switch checked={true} />
                                  </div>

                                  <div>
                                    <FontAwesomeIcon icon={faEllipsisVertical} />
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>

                        <div className="mt-5 flex gap-3 justify-end items-center">
                          <FontAwesomeIcon icon={faChevronLeft} className="cursor-pointer" />
                          <div className="flex justify-center items-center w-8 h-8 border border-solid border-gray-400 rounded">
                            {numberPage.current + 1}
                          </div>
                          <FontAwesomeIcon icon={faChevronRight} className="cursor-pointer" />
                        </div>
                      </>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default Workflow;
