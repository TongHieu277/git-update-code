'use client';

import { FC } from 'react';

import { Form, Input } from 'antd';
import dayjs from 'dayjs';
import { useEffect } from 'react';

import { TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH } from '@/config/constants';
import { ReturnTheTicket } from '../ReturnTheTicket';

import classes from '../ReturnTheTicket/ChangeTicket.module.scss';

const ChangeTicket: FC<{ dataTitle: string }> = ({ dataTitle }) => {
  const [formChangeTicket] = Form.useForm();

  useEffect(() => {
    if (dataTitle) {
      const dataFormTicket = JSON.parse(dataTitle).data;

      if (Object.keys(dataFormTicket).length > 0) {
        formChangeTicket.setFieldsValue({
          ...dataFormTicket,
          startDate: dayjs(dataFormTicket.startDate).format(TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH),
          endDate: dayjs(dataFormTicket.endDate).format(TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH),
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataTitle]);

  return (
    <div className="max-w-[360px] w-[360px]">
      <ReturnTheTicket dataTitle={dataTitle} />

      <div className={`${classes['box_form_ticket']} mt-3`}>
        {/* <div className="text-white mb-2">
            {convertVNATypeTicketChangeFromValueToText(valueCodeTicket.flight_info?.type_ticket)}
          </div> */}
        <Form layout="vertical" form={formChangeTicket} autoComplete="off">
          <Form.Item label="Điểm đi" name="departure">
            <Input readOnly={true} />
          </Form.Item>
          <Form.Item label="Điểm đến" name="destination">
            <Input readOnly={true} />
          </Form.Item>
          <Form.Item label="Ngày đi" name="startDate">
            <Input readOnly={true} />
          </Form.Item>
          <Form.Item label="Ngày đến" name="endDate">
            <Input readOnly={true} />
          </Form.Item>
        </Form>
      </div>

      {/* {isDisabledForm && <ListTicket />} */}
    </div>
  );
};

export default ChangeTicket;
