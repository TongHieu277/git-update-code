'use client';
import { activePromptWorkspace, getWorkspacePromptList, workspaceSelector } from '@/api/work-space';
import { NEXT_PUBLIC_URL_IMAGE } from '@/config/constants';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { Prompt } from '@/types/api/work-space';
import { Popconfirm, Popover, Spin } from 'antd';
import { useEffect, useState } from 'react';

import { authSelector } from '@/api/auth';
import iconDefault from '@/assets/images/ic_img_avatar.svg';

import { convertToInternationalCurrencySystem } from '@/utils';
import dayjs from 'dayjs';
import { Calendar, Check, MessageCircle, MoreHorizontal, Trash2, X } from 'lucide-react';
import Image from 'next/image';
import { deletePrompt } from '@/api/prompt';

export default function AssistantManagement() {
  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});
  const dispatch = useAppDispatch();
  const { authInformation } = useAppSelector(authSelector);
  const { responseGetWorkspaceMyself, responseGetWorkspacePromptList, pendingGetWorkspacePromptList } =
    useAppSelector(workspaceSelector);

  useEffect(() => {
    if (responseGetWorkspaceMyself?.data?.id) {
      dispatch(getWorkspacePromptList({ id: responseGetWorkspaceMyself.data.id }));
    }
  }, [dispatch, responseGetWorkspaceMyself?.data]);

  const handlePopoverChange = (itemId: number, open: boolean) => {
    setOpenPopovers((prev) => ({
      ...prev,
      [itemId]: open,
    }));
  };

  const handleApprove = async (item: Prompt) => {
    await dispatch(activePromptWorkspace({ promptId: item.id, status: 1, id: responseGetWorkspaceMyself?.data?.id }));
    handlePopoverChange(item.id, false);
    if (responseGetWorkspaceMyself?.data?.id) {
      dispatch(getWorkspacePromptList({ id: responseGetWorkspaceMyself.data.id }));
    }
  };

  const handleReject = async (item: Prompt) => {
    await dispatch(activePromptWorkspace({ promptId: item.id, status: 0, id: responseGetWorkspaceMyself?.data?.id }));
    handlePopoverChange(item.id, false);
    if (responseGetWorkspaceMyself?.data?.id) {
      dispatch(getWorkspacePromptList({ id: responseGetWorkspaceMyself.data.id }));
    }
  };

  const handleDelete = (id: number) => {
    dispatch(deletePrompt({ id }));
  };

  const renderItem = (data: Prompt[] | undefined, title: string, listType: 'usingList' | 'createdList') => {
    if (!data || data.length === 0) {
      return (
        <div>
          <span className="text-[#1A1A1A] text-lg font-bold">{title}</span>
          <p className="text-center text-xl font-semibold">Chưa có dữ liệu</p>
        </div>
      );
    }

    return (
      <>
        <span className="text-[#1A1A1A] text-lg font-bold">{title}</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {data.map((item, index) => {
            return (
              <div key={index} className="flex flex-col gap-3">
                <div className="flex items-center gap-2 justify-center ">
                  <div className="bg-[#FFFEDA] rounded-full w-8 h-8 flex justify-center items-center">
                    <Image src={`${NEXT_PUBLIC_URL_IMAGE}${item.category?.imageUrl}`} alt="" width={15} height={15} />
                  </div>

                  <span className="text-[#1A1A1A] font-bold flex-1 line-clamp-1 text-left" title={item.titleVi}>
                    {item.titleVi}
                  </span>
                </div>
                <div className="cursor-pointer flex flex-col gap-3 text-start border border-solid border-[#E5E7EB] rounded-[10px] p-2 lg:p-4">
                  <span
                    className="text-[#838383] line-clamp-3 h-[63px]"
                    title={JSON.parse(item.descriptionEn).description}
                  >
                    {JSON.parse(item.descriptionEn).description}
                  </span>

                  <div className="flex justify-between items-center gap-3">
                    <Image src={iconDefault} alt="" width={15} height={15} className="rounded-full" />

                    <div className="flex gap-1 items-center">
                      <Calendar size={12} className="text-[#B9BBC1]" />
                      <span className="text-xs text-[#B9BBC1]">{dayjs(item.createdAt).format('MMM DD')}</span>
                    </div>
                    <div className="flex gap-1 items-center">
                      <MessageCircle size={12} className="text-[#B9BBC1]" />
                      <span className="text-xs text-[#B9BBC1]">
                        {convertToInternationalCurrencySystem(item.numberUse || 0)}
                      </span>
                    </div>

                    <div onClick={(e) => e.stopPropagation()}>
                      <Popover
                        open={openPopovers[item.id] || false}
                        onOpenChange={(open) => handlePopoverChange(item.id, open)}
                        content={
                          <div className="flex flex-col gap-2 min-w-[100px]">
                            {listType === 'createdList' && (
                              <Popconfirm
                                title="Bạn có chắc chắn phê duyệt trợ lý này không?"
                                onConfirm={() => handleApprove(item)}
                                okText="Đồng ý"
                                cancelText="Hủy"
                              >
                                <div className="flex gap-2 items-center hover:bg-gray-100 px-3 py-2 rounded cursor-pointer transition-colors">
                                  <Check size={14} className="text-green-600" />
                                  <span className="text-sm">Duyệt</span>
                                </div>
                              </Popconfirm>
                            )}
                            {listType === 'usingList' && (
                              <Popconfirm
                                title="Bạn có chắc chắn bỏ duyệt trợ lý này không?"
                                onConfirm={() => handleReject(item)}
                                okText="Đồng ý"
                                cancelText="Hủy"
                              >
                                <div className="flex gap-2 items-center hover:bg-gray-100 px-3 py-2 rounded cursor-pointer transition-colors">
                                  <X size={14} className="text-orange-600" />
                                  <span className="text-sm">Bỏ duyệt</span>
                                </div>
                              </Popconfirm>
                            )}
                            {item.userId === authInformation?.id && (
                              <Popconfirm
                                title="Bạn có chắc chắn xóa trợ lý này không?"
                                onConfirm={() => handleDelete(item?.id)}
                                okText="Đồng ý"
                                cancelText="Hủy"
                              >
                                <div className="flex gap-2 items-center hover:bg-gray-100 px-3 py-2 rounded cursor-pointer transition-colors">
                                  <Trash2 size={14} className="text-red-600" />
                                  <span className="text-sm">Xóa</span>
                                </div>
                              </Popconfirm>
                            )}
                          </div>
                        }
                        trigger="click"
                        placement="bottomRight"
                      >
                        <MoreHorizontal
                          size={16}
                          className="text-[#838383] cursor-pointer hover:text-[#1A1A1A] transition-colors"
                        />
                      </Popover>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  };

  return (
    <div className="overflow-y-auto h-[70vh] pb-4">
      {pendingGetWorkspacePromptList ? (
        <div className="text-center mt-7">
          <Spin />
        </div>
      ) : (
        responseGetWorkspacePromptList && (
          <div className="flex flex-col gap-5">
            {renderItem(responseGetWorkspacePromptList.data?.usingList, 'Trợ lý đang sử dụng', 'usingList')}
            {renderItem(responseGetWorkspacePromptList.data?.createdList, 'Trợ lý chờ duyệt', 'createdList')}
          </div>
        )
      )}
    </div>
  );
}
