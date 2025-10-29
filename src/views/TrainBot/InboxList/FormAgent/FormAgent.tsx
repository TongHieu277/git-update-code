import { Form, Input } from 'antd';
import { FC, useEffect, useState } from 'react';

import classes from './FormSupport.module.scss';

const ModalSupport: FC<{ dataTitle: string }> = ({ dataTitle }) => {
  const [form] = Form.useForm();

  const [isReadOnly, setIsReadOnly] = useState<boolean>(false);

  useEffect(() => {
    if (dataTitle) {
      const dataForm = JSON.parse(dataTitle).data;

      if (Object.keys(dataForm).length > 0) {
        setIsReadOnly(true);
        const dataForm = JSON.parse(dataTitle).data;
        form.setFieldsValue(dataForm);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataTitle]);

  return (
    <div className={classes['form_support']}>
      <div className=" pb-2 ">Vui lòng cung cấp giúp AQUA thông tin Cửa hàng/Siêu thị của mình nhé:</div>
      <Form layout="vertical" form={form}>
        <Form.Item
          label="Tên Cửa hàng/Siêu Thị:"
          name="name"
          rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
        >
          <Input readOnly={isReadOnly} />
        </Form.Item>
        <Form.Item
          label="Số điện thoai:"
          name="phone"
          rules={[
            { required: true, message: 'Vui lòng không được bỏ trống' },
            { pattern: /^\d+$/, message: 'Chỉ nhập số' },
          ]}
        >
          <Input readOnly={isReadOnly} />
        </Form.Item>
        <div className="text-[#fff] pb-2">{dataTitle && JSON.parse(dataTitle).note && JSON.parse(dataTitle).note}</div>
      </Form>
    </div>
  );
};

export default ModalSupport;
