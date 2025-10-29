import { FC } from 'react';

import { Button } from 'antd';

import classes from './TicketCondition.module.scss';

const TicketRefundConditions: FC<{ dataTitle: string; typeTicketRefund?: string }> = ({ typeTicketRefund }) => {
  return (
    <div className={classes['form_ticket_condition']}>
      {typeTicketRefund ? (
        <>
          <div>Quý khách muốn xem điều kiện hoàn:</div>
          <div className="flex flex-row gap-2 mt-2">
            <Button disabled={true}>Vé nội địa</Button>
            <Button disabled={true}>Vé quốc tế</Button>
          </div>
        </>
      ) : (
        <>
          <div>Quý khách vui lòng cho tôi biết quý khách mua vé qua hình thức nào?</div>
          <div className="flex flex-col gap-2 mt-2">
            <Button disabled={true}>Mua vé qua website/app</Button>
            <Button disabled={true} className="h-auto">
              <span className="whitespace-pre-line">Mua vé qua đại lý của Vietnam Airline/ phòng vé/ khác</span>
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default TicketRefundConditions;
