'use client';

import type { FC } from 'react';

import { Form, Input } from 'antd';
import { useEffect } from 'react';

import classes from '../CheckInTicket.module.scss';

const RemoveCheckIn: FC<{ dataTitle: string }> = ({ dataTitle }) => {
  const [formCheckIn] = Form.useForm();

  useEffect(() => {
    if (dataTitle) {
      const dataFormTicket = JSON.parse(dataTitle).data;

      if (Object.keys(dataFormTicket).length > 0) {
        formCheckIn.setFieldsValue(dataFormTicket);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataTitle]);

  return (
    <div className={`${classes['box_form_ticket']} mt-3`}>
      <Form layout="vertical" form={formCheckIn} autoComplete="off">
        <Form.Item label="Mã vé" name="code">
          <Input placeholder="Mã vé" readOnly={true} />
        </Form.Item>
        <Form.Item label="Họ và tên" name="name">
          <Input placeholder="Họ và tên" readOnly={true} />
        </Form.Item>
      </Form>
    </div>
  );
};

export default RemoveCheckIn;
