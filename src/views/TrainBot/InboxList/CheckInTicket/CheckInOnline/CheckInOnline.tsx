'use client';

import { FC } from 'react';

import { Form, Input } from 'antd';
import { useEffect } from 'react';

import classes from '../CheckInTicket.module.scss';

const CheckInOnline: FC<{ dataTitle: string; typeCheckIn?: string }> = ({ dataTitle, typeCheckIn }) => {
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

        {typeCheckIn && (
          <div>
            <div>Chuyến bay nội địa: </div>
            <p>
              -Nếu không mang theo hành lý ký gửi, hành khách đến thẳng khu vực an ninh soi chiếu, sau đó xuất trình
              giấy tờ tùy thân và thẻ lên tàu đã lưu trong điện thoại.
            </p>
            <p>
              - Nếu có hành lý ký gửi, hành khách đến quầy làm thủ tục tại sân bay, xuất trình giấy tờ tùy thân và thẻ
              lên tàu bay đã lưu trong điện thoại để làm thủ tục gửi hành lý.
            </p>

            <div>Chuyến bay quốc tế: </div>
            <p>
              - Đối với các chuyến bay quốc tế đến/đi từ sân bay Việt Nam và nước ngoài, cho dù có hành lý ký gửi hay
              không, hành khách cần đến quầy làm thủ tục tại sân bay để được kiểm tra các loại giấy tờ tùy thân và in
              thẻ lên máy bay. Vui lòng có mặt tại quầy làm thủ tục trước giờ đóng quầy.
            </p>
          </div>
        )}
      </Form>
    </div>
  );
};

export default CheckInOnline;
