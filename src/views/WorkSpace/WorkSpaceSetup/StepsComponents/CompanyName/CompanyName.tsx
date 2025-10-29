import { createWorkspace, getWorkspaceMyself, workspaceSelector } from '@/api/work-space';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { Button, Form, Input, Typography } from 'antd';
import { FC, memo, useEffect } from 'react';
import { StepsProps } from '../../WorkSpaceSetup';

const CompanyName: FC<StepsProps> = ({ changeStep }) => {
  const [form] = Form.useForm();
  const dispatch = useAppDispatch();
  const { responseGetWorkspaceMyself } = useAppSelector(workspaceSelector);

  useEffect(() => {
    if (responseGetWorkspaceMyself?.data) {
      changeStep();
    }
  }, [responseGetWorkspaceMyself, changeStep]);

  const handleSubmit = (values: { name: string }) => {
    dispatch(createWorkspace(values))
      .unwrap()
      .then(() => dispatch(getWorkspaceMyself()));
    changeStep();
    form.resetFields();
  };

  return (
    <div className="max-w-md mx-auto">
      <Typography className="font-bold mb-4">Tạo không gian làm việc cho công ty của bạn</Typography>
      <Form form={form} onFinish={handleSubmit} layout="horizontal">
        <Form.Item
          label="Tên công ty"
          className="font-bold"
          name="name"
          required={false}
          colon={false}
          rules={[{ required: true, message: 'Vui lòng nhập tên công ty!' }]}
        >
          <Input size="large" placeholder="Nhập tên công ty" />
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

export default memo(CompanyName);
