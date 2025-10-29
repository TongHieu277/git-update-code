import { createGroupMember } from '@/api/group-member';
import { workspaceSelector } from '@/api/work-space';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { DeleteOutlined } from '@ant-design/icons';
import { Button, Form, Input, Typography } from 'antd';
import { FC, memo, useState } from 'react';
import { StepsProps } from '../../WorkSpaceSetup';

const AddStaff: FC<StepsProps> = ({ changeStep, onAddMoreDepartment }) => {
  const [form] = Form.useForm();
  const dispatch = useAppDispatch();
  const [isComplete, setComplete] = useState<boolean>(false);
  const { responseCreateWorkspaceGroup } = useAppSelector(workspaceSelector);

  const handleSubmit = (values: { emails: string[] }) => {
    if (responseCreateWorkspaceGroup?.data?.workspaceGroup?.id) {
      dispatch(
        createGroupMember({ emails: values.emails, groupId: responseCreateWorkspaceGroup?.data?.workspaceGroup?.id }),
      );
      setComplete(true);
      form.resetFields();
    }
  };

  return (
    <div className="max-w-md mx-auto ">
      <Typography className="font-bold mb-4">Thêm nhân sự</Typography>
      <Form form={form} layout="horizontal" onFinish={handleSubmit}>
        <Form.List name="emails" initialValue={['']}>
          {(fields, { add, remove }) => (
            <>
              <div className="overflow-y-auto max-h-[350px]">
                {fields.map(({ key, name, ...restField }) => (
                  <div key={key} className="flex items-center gap-2">
                    <Form.Item
                      {...restField}
                      name={[name]}
                      rules={[
                        { required: true, message: 'Vui lòng nhập email!' },
                        { type: 'email', message: 'Email không hợp lệ!' },
                      ]}
                      className="flex-1 !mb-2"
                    >
                      <Input size="large" placeholder="Nhập email" />
                    </Form.Item>
                    {fields.length > 1 && (
                      <Button
                        className="mb-2"
                        size="large"
                        type="dashed"
                        icon={<DeleteOutlined size={68} />}
                        onClick={() => remove(name)}
                      />
                    )}
                  </div>
                ))}
              </div>
              <Form.Item className="flex justify-start">
                <Button className="!w-fit" type="default" onClick={() => add()} size="large">
                  Thêm
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
        <Form.Item>
          <div className="flex gap-2">
            <Button
              block
              size="large"
              className="!bg-gradient-to-r from-[#029597] !font-bold !text-sm mx-auto to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
              type="primary"
              onClick={onAddMoreDepartment}
            >
              Tạo thêm phòng ban
            </Button>

            {isComplete ? (
              <Button
                onClick={() => changeStep()}
                block
                size="large"
                className="!bg-gradient-to-r from-[#029597] !font-bold !text-sm mx-auto to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
                type="primary"
              >
                Tiếp tục
              </Button>
            ) : (
              <Button
                block
                size="large"
                className="!bg-gradient-to-r from-[#029597] !font-bold !text-sm mx-auto to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
                type="primary"
                htmlType="submit"
              >
                Tạo ngay
              </Button>
            )}
          </div>
        </Form.Item>
      </Form>
    </div>
  );
};

export default memo(AddStaff);
