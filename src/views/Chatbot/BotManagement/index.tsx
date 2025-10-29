'use client';

import { chatSelector } from '@/api/chat';
import { deleteChatBot, detailSettingBot, getDetailChatBot, updateSettingBotAutoRep } from '@/api/chat/action';
import { chatbotDashboardSelector, getAllChatbot } from '@/api/chatbot-dashboard';
import { BotType } from '@/config/enum/chatbot-ai';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { KEY_DETAIL } from '@/constants/BotKeys';
import { useBotFilter } from '@/context/BotFilterContext';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { useChatbotPageTitle } from '@/hooks/useChatbotPageTitle';
import { GetAllChatbotRes } from '@/types/api/chatbot-dashboard';
import { ModalAddBot } from '@/views/TrainBot/ModalAddBot';
import { DeleteOutlined, MoreOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Avatar, Button, Dropdown, Image, Rate, Space, Switch, Table, Tag, Typography } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { CirclePlus } from 'lucide-react';
import { useRouter } from 'nextjs-toploader/app';
import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useBoolean } from 'usehooks-ts';
const { Text } = Typography;

const ChatBotAI: FC = () => {
  useChatbotPageTitle('Quản lý Bot', 'Tạo, cấu hình và quản lý các chatbot của bạn.');
  const router = useRouter();
  const dispatch = useAppDispatch();
  const type = BotType.GPT_ASSITANT;
  const isShowModal = useBoolean(false);
  const { setSelectedBot } = useBotFilter();
  const [botStatuses, setBotStatuses] = useState<Record<number, boolean>>({});
  const { resGetAllChatbot, pendingGetAllChatbot } = useAppSelector(chatbotDashboardSelector);
  const { responseAddNewChatBot, responseDeleteChatBot, pendingDeleteBot } = useAppSelector(chatSelector);

  useEffect(() => {
    if (responseAddNewChatBot || responseDeleteChatBot) {
      isShowModal.setFalse();
      // const apiParams = selectedBot === 'all' ? { type: 3 } : { type: 3, chatbotId: Number(selectedBot) };
      dispatch(getAllChatbot({ type: 3 }));
    }
  }, [responseAddNewChatBot, responseDeleteChatBot, dispatch, isShowModal]);

  useEffect(() => {
    // const apiParams = selectedBot === 'all' ? { type: 3 } : { type: 3, chatbotId: Number(selectedBot) };
    dispatch(getAllChatbot({ type: 3 }));
  }, [dispatch]);

  const handleShowDetail = (data: GetAllChatbotRes, keyTab: string) => {
    setSelectedBot(data.id);
    router.push(`${PRIVATE_ROUTERS.CHAT_BOT_AI_NEW.INDEX}/${data.code}?t=${keyTab}&botId=${data.id}`);
    dispatch(getDetailChatBot({ code: data.code }));
    dispatch(detailSettingBot({ code: data.code }));
  };

  const handleDeleteChatBot = (id: number): void => {
    dispatch(deleteChatBot({ id }));
  };

  useEffect(() => {
    if (resGetAllChatbot?.data) {
      const newBotStatuses = resGetAllChatbot.data.reduce((acc, bot) => {
        acc[bot.id] = bot.autoReply;
        return acc;
      }, {} as Record<number, boolean>);
      setBotStatuses(newBotStatuses);
    }
  }, [resGetAllChatbot?.data]);

  const handleChangeAutoReply = (botId: number, checked: boolean) => {
    setBotStatuses((prev) => ({
      ...prev,
      [botId]: checked,
    }));
    dispatch(updateSettingBotAutoRep({ id: botId, autoReply: checked }));
  };

  const getMenuItems = (botId: number): MenuProps['items'] => [
    // {
    //   key: 'view',
    //   label: 'Xem chi tiết',
    //   icon: <EyeOutlined />,
    //   onClick: () => handleViewBot(botId),
    // },
    // {
    //   key: 'edit',
    //   label: 'Chỉnh sửa',
    //   icon: <EditOutlined />,
    // },
    // {
    //   key: 'copy',
    //   label: 'Nhân bản',
    //   icon: <CopyOutlined />,
    // },
    // {
    //   type: 'divider',
    // },
    {
      key: 'delete',
      label: 'Xóa',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => handleDeleteChatBot(botId),
    },
  ];

  const columns: ColumnsType<GetAllChatbotRes> = [
    {
      title: 'Bot',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 rounded-full overflow-hidden">
            {record.note ? (
              <Image preview={false} src={JSON.parse(record.note).imageBot} width={40} height={40} alt="" />
            ) : (
              <Avatar size={40} className="flex-shrink-0">
                {record.name.charAt(0)}
              </Avatar>
            )}
          </div>
          <div className="min-w-0">
            <div className="font-medium text-gray-900 truncate">{record.name}</div>
            <Text type="secondary" className="text-xs">
              ID: {record.id}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      responsive: ['md'],
      width: 350,
      render: (text) => (
        <div className="max-w-xs">
          <Text className="line-clamp-2">{text}</Text>
        </div>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'autoReply',
      key: 'autoReply',
      render: (_, record) => (
        <div className="flex items-center gap-2">
          <Switch
            size="default"
            onChange={(checked) => handleChangeAutoReply(record.id, checked)}
            checked={botStatuses[record.id]}
          />
          <Tag className="!border-none" color={botStatuses[record.id] ? 'success' : 'default'}>
            {botStatuses[record.id] ? 'Hoạt động' : 'Tạm dừng'}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Hội thoại',
      dataIndex: 'numConversations',
      key: 'numConversations',
      responsive: ['md'],
      render: (value) => (value ? value?.toLocaleString() : '-'),
    },
    {
      title: 'Đánh giá',
      dataIndex: 'rate',
      key: 'rate',
      responsive: ['md'],
      render: (value) => (
        <div className="flex items-center gap-1">
          <Rate disabled defaultValue={value} count={1} className="!text-xs" />
          <span className="text-sm">{value ? value : '-'}</span>
        </div>
      ),
    },
    {
      title: 'Model',
      dataIndex: 'model',
      key: 'model',
      responsive: ['md'],
      render: (text) => (
        <Tag className="!border-none font-bold" color="blue">
          {text ? text : 'GPT-4'}
        </Tag>
      ),
    },
    {
      title: 'Hành động',
      key: 'actions',
      align: 'right',
      render: (_, record) => (
        <Space>
          <Button type="text" size="small" onClick={() => handleShowDetail(record, KEY_DETAIL)}>
            Xem
          </Button>
          <Dropdown menu={{ items: getMenuItems(record.id) }} trigger={['click']} placement="bottomRight">
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        </Space>
      ),
    },
  ];

  return (
    <div className="bg-white h-full">
      <div className="w-full flex justify-end items-center px-4 py-2">
        <Button
          size="large"
          className="!bg-gradient-to-r from-[#029597] !font-bold !rounded-md !text-sm to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
          type="primary"
          icon={<CirclePlus size={16} />}
          onClick={() => isShowModal.setTrue()}
        >
          Tạo ngay
        </Button>
      </div>

      <div className="bg-white rounded-lg h-[70vh] px-4">
        <Table
          loading={pendingGetAllChatbot || pendingDeleteBot}
          columns={columns}
          dataSource={resGetAllChatbot?.data}
          rowKey="id"
          pagination={false}
          scroll={{ x: 800 }}
        />
      </div>

      <ModalAddBot isOpen={isShowModal.value} onCancel={isShowModal.setFalse} type={type} />
    </div>
  );
};

export default ChatBotAI;
