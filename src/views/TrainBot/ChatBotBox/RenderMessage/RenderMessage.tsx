/* eslint-disable @typescript-eslint/no-explicit-any */

import { authSelector } from '@/api/auth';
import { chatSelector } from '@/api/chat';
import { paymentSelector } from '@/api/payment';
import { ButtonVoice } from '@/components/ButtonVoice';
import {
  KEY_FASHION_PRODUCTION,
  KEY_FLIGHT_TICKET_PRODUCTION,
  KEY_ORDER,
  THE_FIRST_MESSAGE_BELONGS_TO_JSON,
  TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH,
} from '@/config/constants';
import { UserChatType } from '@/config/enum';
import { useAppSelector } from '@/hooks';
import { DataClothers, FlightFare } from '@/types/components';
import { formatNumber } from '@/utils';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button } from 'antd';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

import { FC, memo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { MemoUrlPreview } from '@/components/MemoUrlPreview';
import dayjs from 'dayjs';
import styles from './RenderMessage.module.scss';

const RenderMessage: FC<{
  content: any;
  source?: any;
  type: UserChatType;
  id: number;
  typeMessageBegins?: UserChatType;
  dataSettingBot: any;
  completedTyping: boolean;
  dataFlightFare: {
    departureFlights?: FlightFare;
    returnFlights?: FlightFare;
  };
  handleClickClothers: (data: DataClothers) => void;
  handleClickTicket: (data: FlightFare) => void;
  handleClickLink: (data: string) => void;
}> = ({
  source,
  content,
  type,
  id,
  dataSettingBot,
  completedTyping,
  dataFlightFare,
  handleClickClothers,
  handleClickTicket,
  handleClickLink,
}) => {
  const backgroundColor =
    type === UserChatType.BOT
      ? dataSettingBot && dataSettingBot.colorCode
        ? dataSettingBot.colorCode
        : '#10a37f'
      : '#f2f2f2';
  const color =
    type === UserChatType.BOT
      ? dataSettingBot && dataSettingBot.codeTextColor
        ? dataSettingBot.codeTextColor
        : '#fff'
      : '#333';

  const translation = useTranslations('TrainBot');

  const { responseMyPackage } = useAppSelector(paymentSelector);
  const { authInformation } = useAppSelector(authSelector);
  const { responseDetailBot } = useAppSelector(chatSelector);
  const [showMoreSup, setShowMoreSup] = useState<string[]>([]);

  const showMoreText = (id: string) => {
    if (showMoreSup.includes(id)) {
      setShowMoreSup((prev) => prev.filter((item) => item !== id));
    } else {
      setShowMoreSup((prev) => [...prev, id]);
    }
  };
  const dataCheckVoice = (data: number) => {
    if (
      data !== 0 &&
      authInformation &&
      responseDetailBot &&
      responseMyPackage &&
      JSON.parse(responseMyPackage.currentOrder.config) &&
      JSON.parse(responseMyPackage.currentOrder.config).media &&
      Number(JSON.parse(responseMyPackage.currentOrder.config).media) >
        Number(JSON.parse(responseMyPackage.currentOrder.config).mediaUsed)
    ) {
      return true;
    } else {
      return false;
    }
  };

  if (typeof content === 'object' && source !== null && !Array.isArray(source)) {
    return (
      <div
        style={{
          backgroundColor: backgroundColor,
          color: color,
          width: 'calc(100% - 60px)',
        }}
        className={styles['item-message__message__box']}
      >
        {content.type === KEY_FLIGHT_TICKET_PRODUCTION && content.flightFare[0] && (
          <div className="ml-4 font-medium text-lg">
            {content.flightFare[0].startPoint}
            <FontAwesomeIcon icon={faArrowRight} scale={4} fontSize={20} className="px-2" />
            {content.flightFare[0].endPoint}
            <span className="pl-2">
              ({dayjs(content.flightFare[0].startDate).format(TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH)})
            </span>
          </div>
        )}
        <div className={styles['item-message__message__image']}>
          <div className="flex">
            {/* {content.map((data: FlightFare, index: number) => ( */}
            {content.type === KEY_FASHION_PRODUCTION
              ? content.data.map((data: DataClothers, index: number) => (
                  <div
                    key={index}
                    className="w-[150px] mr-2 mt-1 bg-white font-normal relative cursor-pointer"
                    style={{
                      color: backgroundColor,
                    }}
                    onClick={() => handleClickClothers(data)}
                  >
                    <Image src={data.images} alt={''} width={150} height={150} className={styles.imageLogo} />
                    <div className="absolute top-[0px] right-[0px] text-red-600 bg-yellow-400 text-xs rounded-es px-1">
                      -{data.discount}%
                    </div>
                    <div className="p-2">
                      <div className="text-black text-base line-clamp-2 text-ellipsis h-[50px]">{data.name}</div>
                      <div className="text-stone-400 pt-4 line-through text-xs">
                        {formatNumber((Number(data.price) / (100 - data.discount)) * 100)}đ
                      </div>
                      <div className="text-red-600">{formatNumber(Number(data.price))}đ</div>
                    </div>
                  </div>
                ))
              : content.type === KEY_FLIGHT_TICKET_PRODUCTION
              ? content.flightFare.map((data: FlightFare, index: number) => (
                  <div
                    className="w-[200px] mr-2 bg-white rounded-md p-2 font-normal"
                    key={index}
                    style={{
                      color: backgroundColor,
                    }}
                  >
                    <Image
                      src={data.availFlight.availFlight[0].imageUrl}
                      alt={''}
                      width={150}
                      height={150}
                      className={`rounded-md ${styles.imageLogoFlight}`}
                    />
                    <div className="text-lg flex">{data.availFlight.availFlight[0].flightNumber}</div>
                    <div className="flex items-center">
                      <div>{translation('chat_bot_text_16')} :</div>
                      &nbsp;
                      <div>{dayjs(data.startDate).format('HH:mm')}</div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        id="Outline"
                        viewBox="0 0 24 24"
                        width="20"
                        height="15"
                        className="mx-1 items-center"
                      >
                        <path
                          d="M23.12,9.91,19.25,6a1,1,0,0,0-1.42,0h0a1,1,0,0,0,0,1.41L21.39,11H1a1,1,0,0,0-1,1H0a1,1,0,0,0,1,1H21.45l-3.62,3.61a1,1,0,0,0,0,1.42h0a1,1,0,0,0,1.42,0l3.87-3.88A3,3,0,0,0,23.12,9.91Z"
                          fill={backgroundColor}
                        />
                      </svg>
                      <div>{dayjs(data.endDate).format('HH:mm')}</div>
                    </div>
                    <div className="flex items-center">
                      <div>{translation('chat_bot_text_17')} :</div>
                      &nbsp;
                      <div>{dayjs(data.startDate).format('DD-MM-YYYY')}</div>
                    </div>
                    <div>
                      {translation('chat_bot_text_12')}: {formatNumber(data.totalPrice)} VND
                    </div>
                    {data.availFlight.availFlight[0].baggage &&
                    data.availFlight.availFlight[0].refundOrCancel &&
                    data.availFlight.availFlight[0].changeFlight ? (
                      <>
                        {showMoreSup.includes(data.selectValue) && (
                          <>
                            <div>
                              {translation('chat_bot_text_18')}: {data.availFlight.availFlight[0].baggage}
                            </div>
                            <div>
                              {translation('chat_bot_text_19')}: {data.availFlight.availFlight[0].refundOrCancel}
                            </div>
                            <div>
                              {translation('chat_bot_text_20')}:{' '}
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: String(data.availFlight.availFlight[0].changeFlight).replaceAll(
                                    '\n',
                                    '<br/>',
                                  ),
                                }}
                              />
                            </div>
                          </>
                        )}

                        <div className="cursor-pointer opacity-80 w-fit" onClick={() => showMoreText(data.selectValue)}>
                          {!showMoreSup.includes(data.selectValue)
                            ? translation('chat_bot_text_14')
                            : translation('chat_bot_text_15')}
                        </div>
                      </>
                    ) : (
                      <>&nbsp;</>
                    )}
                    <Button
                      className="w-4/5 border-[0px] mx-[10%]"
                      disabled={
                        dataFlightFare.departureFlights
                          ? dataFlightFare.departureFlights.startPoint === data.startPoint
                          : false
                      }
                      style={{ background: backgroundColor, color: color }}
                      onClick={() => handleClickTicket(data)}
                    >
                      {translation('chat_bot_text_21')}
                    </Button>
                  </div>
                ))
              : content.type === KEY_ORDER && (
                  <div>
                    <div>Thông tin của Đơn hàng {content.data.code}:</div>
                    <div>Trạng Thái: {content.data.status}.</div>
                    <div>Thanh Toán: {content.data.note}.</div>
                    <div>Bạn có thắc mắc gì có thể hỏi. và tôi sẽ giải đáp.</div>
                  </div>
                )}
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className={`flex flex-col overflow-hidden`}>
        <div
          className={styles[`item-message__message__${type === UserChatType.BOT ? 'bot' : 'user'}`]}
          style={{
            backgroundColor: backgroundColor,
            color: color,
          }}
        >
          {completedTyping ? (
            <MemoUrlPreview
              content={`${content === THE_FIRST_MESSAGE_BELONGS_TO_JSON ? translation('chat_bot_text_58') : content}`}
              smallLink={true}
              handleClickLink={handleClickLink}
              source={source}
            />
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                br: 'br',
              }}
              className={`${styles.replyText} reply-text whitespace-pre-line`}
              skipHtml={true}
            >
              {`${content === THE_FIRST_MESSAGE_BELONGS_TO_JSON ? translation('chat_bot_text_58') : content}`}
            </ReactMarkdown>
          )}
        </div>
        {dataCheckVoice(id) && authInformation && responseDetailBot && (
          <div className="self-end my-2">
            <ButtonVoice id={id} userId={authInformation?.id} code={responseDetailBot?.code} />
          </div>
        )}
      </div>
    );
  }
};
export default memo(RenderMessage);
