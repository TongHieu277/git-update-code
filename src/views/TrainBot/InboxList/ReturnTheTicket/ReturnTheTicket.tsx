import { FC, useEffect } from 'react';

import { Form, Input } from 'antd';

import classes from './ChangeTicket.module.scss';

const ReturnTheTicket: FC<{ dataTitle: string }> = ({ dataTitle }) => {
  const [formReturnTicket] = Form.useForm();

  useEffect(() => {
    if (dataTitle) {
      const dataFormTicket = JSON.parse(dataTitle).data;

      if (Object.keys(dataFormTicket).length > 0) {
        formReturnTicket.setFieldsValue(dataFormTicket);
      } else {
        formReturnTicket.setFieldsValue({ code: JSON.parse(dataTitle).code });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataTitle]);

  return (
    <div className={classes['box_form_ticket']}>
      <div>Cảm ơn bạn! Để bắt đầu quy trình hoàn vé, bạn vui lòng cung cấp mã chuyến bay của bạn</div>
      <Form layout="vertical" form={formReturnTicket} autoComplete="off">
        <Form.Item label="Mã vé" name="code">
          <Input placeholder="Mã vé" readOnly={true} />
        </Form.Item>

        <Form.Item label="Họ và tên" name="name">
          <Input placeholder="Họ và tên" readOnly={true} />
        </Form.Item>

        <Form.Item label="Địa chỉ email" name="email">
          <Input placeholder="Email" readOnly={true} />
        </Form.Item>
      </Form>
    </div>
  );
};

export default ReturnTheTicket;
