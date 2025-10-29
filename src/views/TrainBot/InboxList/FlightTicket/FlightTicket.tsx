/* eslint-disable @typescript-eslint/no-explicit-any */

import { Daum } from '@/types/components';
import { Image } from 'antd';
import { FC, useState } from 'react';

import { formatNumber } from '@/utils';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import styles from '../InboxList.module.scss';

const FlightTicket: FC<{ dataMessage: any }> = ({ dataMessage }) => {
  const translation = useTranslations('TrainBot');
  const [showMoreSup, setShowMoreSup] = useState<string[]>([]);

  const showMoreText = (id: string) => {
    if (showMoreSup.includes(id)) {
      setShowMoreSup((prev) => prev.filter((item) => item !== id));
    } else {
      setShowMoreSup((prev) => [...prev, id]);
    }
  };

  return (
    <div>
      <div className="ml-2 font-medium text-lg">{dataMessage.title}</div>
      <div className="overflow-auto">
        <div className="flex">
          {(dataMessage.data as Daum[])[0].departureFlights.flightFare.map((data) => (
            <>
              <div className="min-w-[200px] mr-2 bg-white rounded-md p-2 font-normal border-solid border-2 border-black">
                <Image
                  src={data.availFlight.availFlight[0].imageUrl}
                  alt={''}
                  width={150}
                  height={150}
                  className={`rounded-md ${styles.imageLogo}`}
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
                    <path d="M23.12,9.91,19.25,6a1,1,0,0,0-1.42,0h0a1,1,0,0,0,0,1.41L21.39,11H1a1,1,0,0,0-1,1H0a1,1,0,0,0,1,1H21.45l-3.62,3.61a1,1,0,0,0,0,1.42h0a1,1,0,0,0,1.42,0l3.87-3.88A3,3,0,0,0,23.12,9.91Z" />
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
                  data.availFlight.availFlight[0].changeFlight && (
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
                                __html: String(data.availFlight.availFlight[0].changeFlight).replaceAll('\n', '<br/>'),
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
                  )}
              </div>
            </>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FlightTicket;
