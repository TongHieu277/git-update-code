'use client';
import { deleteGroupMember } from '@/api/group-member';
import { getWorkspaceMemberList, workspaceSelector } from '@/api/work-space';
import { PAGE_SIZE_TABLE } from '@/config/constants';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { DeleteOutlined } from '@ant-design/icons';
import { Avatar, Button, Modal, Table, Tag } from 'antd';
import { TablePaginationConfig } from 'antd/lib';
import dayjs from 'dayjs';
import { useEffect, useRef } from 'react';

export default function UserManagement() {
  const dispatch = useAppDispatch();
  const { responseGetWorkspaceMyself, responseGetWorkspaceMemberList, pendingGetWorkspaceMemberList } =
    useAppSelector(workspaceSelector);

  const currentPage = useRef<number>(1);

  const handleGetListWorkSpace = (page: number = currentPage.current) => {
    if (responseGetWorkspaceMyself?.data?.id) {
      dispatch(getWorkspaceMemberList({ page: page - 1, id: responseGetWorkspaceMyself.data.id }));
    }
  };

  useEffect(() => {
    if (responseGetWorkspaceMyself?.data?.id) {
      currentPage.current = 1;
      handleGetListWorkSpace(1);
    }
  }, [dispatch, responseGetWorkspaceMyself?.data?.id]);

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const page = pagination.current || 1;
    currentPage.current = page;
    handleGetListWorkSpace(page);
  };

  return (
    <div className="overflow-hidden h-[75vh]">
      <Table
        bordered
        loading={pendingGetWorkspaceMemberList}
        dataSource={responseGetWorkspaceMemberList?.data}
        rowKey={({ id }) => id}
        columns={[
          {
            title: 'STT',
            dataIndex: 'index',
            key: 'index',
            align: 'center',
            width: 60,
            fixed: 'left',
            render: (_, __, index) => (
              <span className="font-medium text-gray-600">{++index + PAGE_SIZE_TABLE * (currentPage.current - 1)}</span>
            ),
          },
          {
            title: 'Thông tin người dùng',
            key: 'userInfo',
            width: 280,
            render: (_, { user }) => (
              <div className="flex items-center gap-3">
                <Avatar
                  src={user?.avatar?.originUrl || ''}
                  size={40}
                  className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold flex-shrink-0"
                />

                <div className="flex flex-col min-w-0">
                  <span className="text-gray-900 font-semibold text-sm truncate" title={user.name}>
                    {user.name}
                  </span>
                  <a
                    href={`mailto:${user.email}`}
                    className="text-blue-600 hover:text-blue-800 text-xs truncate transition-colors"
                    title={user.email}
                  >
                    {user.email}
                  </a>
                </div>
              </div>
            ),
          },
          {
            title: 'Vai trò',
            dataIndex: 'role',
            key: 'role',
            align: 'center',
            width: 100,
            render: (role) => (
              <Tag
                color={role === 0 ? 'blue' : 'green'}
                className="px-3 py-1 rounded-full text-xs font-semibold border-0"
              >
                {role === 0 ? 'Admin' : 'Member'}
              </Tag>
            ),
          },
          {
            title: 'Phòng ban',
            dataIndex: 'groupName',
            key: 'groupName',
            align: 'center',
            width: 150,
            render: (groupName) => (
              <span className="text-gray-700 font-medium" title={groupName}>
                {groupName || 'Chưa phân công'}
              </span>
            ),
          },
          {
            title: 'Ngày tham gia',
            dataIndex: 'createdAt',
            key: 'createdAt',
            align: 'center',
            width: 130,
            render: (createdAt) => (
              <div className="flex flex-col">
                <span className="text-gray-700 text-sm font-medium">
                  {createdAt && dayjs(createdAt).format('DD/MM/YYYY')}
                </span>
                <span className="text-gray-500 text-xs">{createdAt && dayjs(createdAt).format('HH:mm')}</span>
              </div>
            ),
          },
          {
            title: 'Hành động',
            key: 'actions',
            align: 'center',
            width: 100,
            fixed: 'right',
            render: (_, record) => (
              <Button
                type="text"
                danger
                size="small"
                icon={<DeleteOutlined />}
                className="hover:bg-red-50 border border-red-200 hover:border-red-300 transition-all"
                onClick={() => {
                  Modal.confirm({
                    title: 'Xác nhận xóa thành viên',
                    content: (
                      <div className="py-2">
                        <p>Bạn có chắc chắn muốn xóa thành viên:</p>
                        <p className="font-semibold text-gray-900 mt-1">{record?.user?.name}</p>
                        <p className="text-gray-600 text-sm mt-1">Hành động này không thể hoàn tác.</p>
                      </div>
                    ),
                    okText: 'Xóa',
                    okButtonProps: { danger: true },
                    cancelText: 'Hủy',
                    onOk: () => {
                      dispatch(deleteGroupMember({ groupId: record?.groupId, userIds: [record?.userId] }));
                    },
                  });
                }}
              >
                Xóa
              </Button>
            ),
          },
        ]}
        pagination={{
          // current: currentPage.current,
          pageSize: PAGE_SIZE_TABLE,
          total: responseGetWorkspaceMemberList?.total_record,
          showSizeChanger: false,
          onChange: (page) => handleTableChange({ current: page }),
        }}
        scroll={{ y: 'calc(75vh - 120px)' }}
      />
    </div>
  );
}
