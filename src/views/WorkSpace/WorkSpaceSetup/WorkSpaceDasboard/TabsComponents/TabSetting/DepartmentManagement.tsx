'use client';
import { deleteWorkspaceGroup, getWorkspaceGroupList, getWorkspaceMyself, workspaceSelector } from '@/api/work-space';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { GetWorkspaceGroupListRes } from '@/types/api/work-space';
import { DeleteOutlined, UsergroupAddOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal, Spin, Typography } from 'antd';
import { useRouter } from 'nextjs-toploader/app';
import { useEffect, useState } from 'react';
import { useBoolean } from 'usehooks-ts';
import { ModalAddMember } from './ModalAddMember';

export default function DepartmentManagement() {
  const [form] = Form.useForm();
  const nextRouter = useRouter();
  const dispatch = useAppDispatch();
  const { responseGetWorkspaceMyself, responseGetWorkspaceGroupList, pendingGetWorkspaceGroupList } =
    useAppSelector(workspaceSelector);

  const [recordDepartment, setRecordDepartment] = useState<GetWorkspaceGroupListRes>();
  const isShowModalAddMember = useBoolean(false);

  const handleShowModal = (data?: GetWorkspaceGroupListRes) => {
    setRecordDepartment(data);
    isShowModalAddMember.setTrue();
  };

  const handleCloseModal = () => {
    setRecordDepartment(undefined);
    isShowModalAddMember.setFalse();
  };

  useEffect(() => {
    if (responseGetWorkspaceMyself?.data?.id) {
      dispatch(getWorkspaceGroupList({ workspaceId: responseGetWorkspaceMyself.data.id }));
    }
  }, [dispatch, responseGetWorkspaceMyself?.data]);

  useEffect(() => {
    if (responseGetWorkspaceGroupList?.data) {
      const groupNames = responseGetWorkspaceGroupList.data.map((group: GetWorkspaceGroupListRes) => group.name);
      form.setFieldsValue({ groups: groupNames.length > 0 ? groupNames : [''] });
    }
  }, [responseGetWorkspaceGroupList, form]);

  const handleSubmit = (values: { groups: string[] }) => {
    console.log(values);
    form.resetFields();
  };

  return pendingGetWorkspaceGroupList ? (
    <div className="text-center mt-7">
      <Spin />
    </div>
  ) : (
    <>
      <div className="max-w-md mx-auto">
        <Typography className="font-bold mb-4">Phòng ban</Typography>
        <Form form={form} layout="horizontal" onFinish={handleSubmit}>
          <Form.List name="groups" initialValue={['']}>
            {(fields, { remove }) => (
              <>
                <div className="overflow-y-auto max-h-[350px]">
                  {fields.map(({ key, name, ...restField }, index) => (
                    <div key={key} className="flex items-center gap-2">
                      <Form.Item
                        {...restField}
                        name={[name]}
                        rules={[{ required: true, message: 'Vui lòng nhập phòng ban!' }]}
                        className="flex-1 !mb-2"
                      >
                        <Input
                          readOnly
                          size="large"
                          placeholder="Tên phòng ban"
                          suffix={(responseGetWorkspaceGroupList?.data?.[index]?.memberCount ?? 0) + ' Người'}
                        />
                      </Form.Item>
                      {fields.length > 1 && (
                        <Button
                          className="mb-2"
                          size="large"
                          type="dashed"
                          icon={<DeleteOutlined size={68} />}
                          onClick={() => {
                            Modal.confirm({
                              title: 'Xác nhận xóa',
                              content: `Bạn có chắc chắn muốn xóa nhóm "${responseGetWorkspaceGroupList?.data?.[name]?.name}"?`,
                              okText: 'Xóa',
                              okButtonProps: { danger: true },
                              cancelText: 'Hủy',
                              onOk: () => {
                                const groupId = responseGetWorkspaceGroupList?.data?.[name]?.id;
                                if (typeof groupId === 'number') {
                                  dispatch(deleteWorkspaceGroup({ ids: [groupId] }))
                                    .unwrap()
                                    .then(() => {
                                      dispatch(getWorkspaceMyself());
                                      remove(name);
                                    });
                                }
                              },
                            });
                          }}
                        />
                      )}
                      <Button
                        className="mb-2"
                        onClick={() => handleShowModal(responseGetWorkspaceGroupList?.data?.[index])}
                        size="large"
                        type="dashed"
                        icon={<UsergroupAddOutlined size={68} />}
                      />
                    </div>
                  ))}
                </div>
                {/* <Form.Item className="flex justify-start">
                <Button className="!w-fit" type="default" onClick={() => add()} size="large">
                  Thêm
                </Button>
              </Form.Item> */}
              </>
            )}
          </Form.List>
          <Form.Item>
            <Button
              block
              size="large"
              className="!bg-gradient-to-r from-[#029597] !font-bold !text-sm mx-auto to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
              type="primary"
              onClick={() =>
                nextRouter.push(`${PRIVATE_ROUTERS.WORK_SPACE.INDEX}${PRIVATE_ROUTERS.WORK_SPACE.WORK_SPACE_SETUP}`)
              }
            >
              Thêm
            </Button>
          </Form.Item>
        </Form>
      </div>

      <ModalAddMember
        open={isShowModalAddMember.value}
        onCancel={handleCloseModal}
        recordDepartment={recordDepartment}
      />
    </>
  );
}
