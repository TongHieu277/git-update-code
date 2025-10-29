import { createWorkspaceGroup, getWorkspaceMyself, workspaceSelector } from '@/api/work-space';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { Button, Form, Input, Typography } from 'antd';
import { FC, memo } from 'react';
import { StepsProps } from '../../WorkSpaceSetup';

const DepartmentName: FC<StepsProps> = ({ changeStep }) => {
  const [form] = Form.useForm();
  const dispatch = useAppDispatch();
  const { responseGetWorkspaceMyself } = useAppSelector(workspaceSelector);

  const handleSubmit = (values: { name: string }) => {
    const payload = {
      name: values?.name,
      workspaceId: responseGetWorkspaceMyself?.data?.id,
    };
    dispatch(createWorkspaceGroup(payload))
      .unwrap()
      .then(() => dispatch(getWorkspaceMyself()));
    changeStep();
    form.resetFields();
  };

  return (
    <div className="max-w-md mx-auto">
      <Typography className="font-bold mb-4">Tạo không gian làm việc cho từng phòng ban</Typography>
      <Form form={form} onFinish={handleSubmit} layout="horizontal">
        <Form.Item
          label="Tên phòng ban"
          name="name"
          className="font-bold"
          required={false}
          colon={false}
          rules={[{ required: true, message: 'Vui lòng nhập tên phòng ban!' }]}
        >
          <Input disabled={!responseGetWorkspaceMyself?.data} size="large" placeholder="Nhập tên phòng ban" />
        </Form.Item>
        <Form.Item>
          <Button
            size="large"
            className="!bg-gradient-to-r from-[#029597] !font-bold !text-sm  to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
            type="primary"
            htmlType="submit"
          >
            Tạo ngay
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default memo(DepartmentName);
