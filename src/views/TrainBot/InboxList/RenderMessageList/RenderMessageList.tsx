import { MarkdownMessage } from '@/components/MarkdownMessage';
import {
  KEY_AQUA_AGENT_TYPE,
  KEY_AQUA_REPAIR_TYPE,
  KEY_FASHION_PRODUCTION,
  KEY_FLIGHT_TICKET_PRODUCTION,
  KEY_ORDER,
  KEY_VNA_BUY_BAGGAGE_TYPE,
  KEY_VNA_CANCEL_TYPE,
  KEY_VNA_CHANGE_TYPE,
  KEY_VNA_CHECKIN_TYPE,
  KEY_VNA_REMOVE_CHECKIN_TYPE,
  KEY_VNA_TICKET_CONDITION_TYPE,
  KEY_VNA_TICKET_PROCESS_TYPE,
} from '@/config/constants';
import { DataClothers } from '@/types/components';
import { formatNumber } from '@/utils';
import Image from 'next/image';
import { FC } from 'react';
import { ChangeTicket } from '../ChangeTicket';
import { CheckInOnline } from '../CheckInTicket/CheckInOnline';
import { FlightTicket } from '../FlightTicket';
import { FormAgentView } from '../FormAgent';
import { FormSupportView } from '../FormSupport';
import styles from '../InboxList.module.scss';
import { ReturnTheTicket } from '../ReturnTheTicket';
import { TicketRefund } from '../TicketRefund';

const RenderMessageList: FC<{ content: string; type: number }> = ({ content }) => {
  try {
    const dataMessage = JSON.parse(content);

    if (dataMessage.data) {
      switch (dataMessage.type) {
        case KEY_FLIGHT_TICKET_PRODUCTION:
          <FlightTicket dataMessage={dataMessage} />;
        case KEY_FASHION_PRODUCTION || 'PRODUCTION':
          return (
            <div className="flex">
              {dataMessage.data.map((data: DataClothers, index: number) => (
                <div key={index} className="w-[150px] mr-2 mt-1 bg-white font-normal relative cursor-pointer">
                  <Image src={data.images} alt={''} width={150} height={150} className={styles.imageLogo} />
                  <div className="absolute top-[0px] right-[0px] text-red-600 bg-yellow-400 text-xs rounded-es px-1">
                    -{data.discount}%
                  </div>
                  <div className="p-2 bg-stone-100">
                    <div className="text-black text-base line-clamp-2 text-ellipsis h-[50px]">{data.name}</div>
                    <div className="text-stone-400 pt-4 line-through text-xs">
                      {formatNumber((Number(data.price) / (100 - data.discount)) * 100)}đ
                    </div>
                    <div className="text-red-600">{formatNumber(Number(data.price))}đ</div>
                  </div>
                </div>
              ))}
            </div>
          );
        case KEY_ORDER:
          return (
            <div>
              <div>Thông tin của Đơn hàng {dataMessage.data.code}:</div>
              <div>Trạng Thái: {dataMessage.data.status}.</div>
              <div>Thanh Toán: {dataMessage.data.note}.</div>
              <div>Bạn có thắc mắc gì có thể hỏi. và tôi sẽ giải đáp.</div>
            </div>
          );
        case KEY_AQUA_REPAIR_TYPE:
          return <FormSupportView dataTitle={content} />;
        case KEY_AQUA_AGENT_TYPE:
          return <FormAgentView dataTitle={content} />;

        case KEY_VNA_CHANGE_TYPE:
          return <ChangeTicket dataTitle={content} />;

        case KEY_VNA_CANCEL_TYPE:
          return <ReturnTheTicket dataTitle={content} />;

        case KEY_VNA_CHECKIN_TYPE:
          return <CheckInOnline dataTitle={content} typeCheckIn={KEY_VNA_CHECKIN_TYPE} />;

        case KEY_VNA_REMOVE_CHECKIN_TYPE:
          return <CheckInOnline dataTitle={content} />;

        case KEY_VNA_BUY_BAGGAGE_TYPE:
          return <CheckInOnline dataTitle={content} />;

        case KEY_VNA_TICKET_CONDITION_TYPE:
          return <TicketRefund dataTitle={content} typeTicketRefund={KEY_VNA_TICKET_CONDITION_TYPE} />;

        case KEY_VNA_TICKET_PROCESS_TYPE:
          return <TicketRefund dataTitle={content} />;
        default:
          break;
      }
      <FlightTicket dataMessage={dataMessage} />;
    } else if (dataMessage.data === null || dataMessage.data.length === 0) {
      switch (dataMessage.type) {
        case KEY_FLIGHT_TICKET_PRODUCTION:
          return <div>Không có chuyến bay</div>;

        case KEY_FASHION_PRODUCTION:
          return <div>Không có sản phẩm mà bạn cần</div>;

        default:
          break;
      }
    } else {
      return <MarkdownMessage content={content} />;
    }
  } catch (error) {
    console.error(error);

    return <MarkdownMessage content={content} />;
  }
};

export default RenderMessageList;
