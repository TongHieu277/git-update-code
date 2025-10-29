/* eslint-disable @typescript-eslint/no-explicit-any */

import Image from 'next/image';
import { useEffect, useState, type FC } from 'react';

import { Button, DatePicker, Form, Input, Select } from 'antd';
import { useTranslations } from 'next-intl';

import { bookTicketChat, chatSelector, getPublishBanks } from '@/api/chat';
import {
  KEY_CONFIRM_EMAIL_CHAT_BOT,
  REGEX_PHONE,
  TYPE_ADT,
  TYPE_CHD,
  TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH,
  TYPE_INF,
} from '@/config/constants';
import { useAppDispatch, useAppSelector } from '@/hooks';
import type { FlightFare } from '@/types/components';

import { formatNumber } from '@/utils';
import { faArrowRight, faPlaneArrival, faPlaneDeparture } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import { RoundtripTickets } from '../ChatBotBox';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

function msToHMS(ms: number) {
  // 1- Convert to seconds:
  let seconds: number = ms / 1000;
  // 2- Extract hours:
  const hours = parseInt(String(seconds / 3600)); // 3,600 seconds in 1 hour
  seconds = seconds % 3600; // seconds remaining after extracting hours
  // 3- Extract minutes:
  const minutes = parseInt(String(seconds / 60)); // 60 seconds in 1 minute
  // 4- Keep only seconds not extracted to minutes:
  seconds = seconds % 60;

  return hours + ':' + minutes;
}

const BookTicketForm: FC<{
  choeseTicket: {
    departureFlights?: FlightFare;
    returnFlights?: FlightFare;
  };
  dataSettingBot: any;
  checkTypeFlightFare: number;
}> = ({ choeseTicket, dataSettingBot, checkTypeFlightFare }) => {
  const [form] = Form.useForm();
  const dispatch = useAppDispatch();
  const translation = useTranslations('TrainBot');
  const backgroundColor = dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f';
  const color = dataSettingBot && dataSettingBot.codeTextColor ? dataSettingBot.codeTextColor : '#fff';
  const { responseBookTicketChat, responseGetPublishBanks } = useAppSelector(chatSelector);
  const [arrayListPassenger, setArrayListPassenger] = useState<{ type: string; id: number }[]>([]);
  const handleBookTicket = () => {
    form
      .validateFields()
      .then(() => {
        if (choeseTicket.departureFlights) {
          const renderFareData = (data: FlightFare) => {
            return {
              session: data.session,
              fareDataId: data.fareDataId,
              listFlight: [
                {
                  flightValue: data.selectValue,
                  leg: data.leg,
                },
              ],
              airline: data.airlineCode,
              flightNumber: data.availFlight.availFlight[0].flightNumber,
              departureDate: data.startDate,
              landDate: data.endDate,
              classTicket: data.availFlight.availFlight[0].clazz,
              adultPrice: data.priceAdult,
              childrenPrice: data.priceChild,
              infantPrice: data.priceInfant,
              totalPrice: data.totalPrice,
            };
          };
          dispatch(
            bookTicketChat({
              departureAirportCode: choeseTicket.departureFlights.startPoint,
              destinationAirportCode: choeseTicket.departureFlights.endPoint,
              adult: choeseTicket.departureFlights.adult,
              children: choeseTicket.departureFlights.child,
              infant: choeseTicket.departureFlights.infant,
              listFareData:
                checkTypeFlightFare === RoundtripTickets && choeseTicket.returnFlights
                  ? [renderFareData(choeseTicket.departureFlights), renderFareData(choeseTicket.returnFlights)]
                  : [renderFareData(choeseTicket.departureFlights)],

              paymentMethod: 'PAYMENT_METHOD_BANK',
              note: '{}',
              listPassenger: arrayListPassenger.map((item) => ({
                lastName: form.getFieldValue(`fullname-${item.type}-${item.id}`).split(' ').slice(1).join(' '),
                firstName: form.getFieldValue(`fullname-${item.type}-${item.id}`).split(' ')[0],
                gender: form.getFieldValue(`gender-${item.type}-${item.id}`),
                index: 0,
                type: item.type,
                birthday: item.type === TYPE_ADT ? '' : form.getFieldValue(`birthday-${item.type}-${item.id}`),
                listBaggage: [],
              })),
              contact: {
                gender: form.getFieldValue('gender-ADT-1'),
                lastName: form.getFieldValue('fullname-ADT-1').split(' ').slice(1).join(' '),
                firstName: form.getFieldValue('fullname-ADT-1').split(' ')[0],
                phone: form.getFieldValue('phone-ADT-1'),
                email: form.getFieldValue('email_bookticket-ADT-1'),
                address: '',
                area: '+84',
              },
              typeBook: 'TYPE_WEB',
            }),
          );
        }
      })
      .catch(() => {
        form.submit();
      });
  };

  const renderInforFlight = (data: FlightFare) => {
    return (
      <>
        <div className="flex items-center justify-between pl-3 pr-0">
          <Image
            src={data.availFlight.availFlight[0].imageUrl}
            alt=""
            width={75}
            height={75}
            className="mx-auto ml-[0px]"
          />

          <div className="text-center">
            <FontAwesomeIcon icon={faPlaneDeparture} width={20} fontSize={20} />
            <div>{dayjs(data.startDate).format('HH:mm')}</div>
            <span className="text-xs">{data.startPoint}</span>
            {/* <div>{moment(data.startDate).format('DD/MM/YYYY')}</div> */}
          </div>
          <div className="mx-3">
            <div>{msToHMS(Number(dayjs(data.endDate).diff(dayjs(data.startDate))))}</div>
            <div className="text-center">
              <FontAwesomeIcon icon={faArrowRight} width={20} fontSize={20} className="mx-auto" />
            </div>
            <div>&nbsp;</div>
          </div>
          <div className="text-center">
            <FontAwesomeIcon icon={faPlaneArrival} width={20} fontSize={20} />
            <div>{dayjs(data.endDate).format('HH:mm')}</div>
            <span className="text-xs">{data.endPoint}</span>
            {/* <div>{moment(data.endDate).format('DD/MM/YYYY')}</div> */}
          </div>
          <div className="mx-auto mr-[0px]">
            <div className="text-center">{formatNumber(Number(data.totalPrice))} đ</div>
            <div className="text-xs text-center">{translation('chat_bot_text_48')}</div>
          </div>
        </div>
      </>
    );
  };
  const renderTitleForm = (data: string, id: number) => {
    switch (data) {
      case TYPE_ADT:
        return (
          <div className="text-base font-semibold">
            {id}. {translation('chat_bot_text_49')}
          </div>
        );
      case TYPE_CHD:
        return (
          <div className="text-base font-semibold">
            {id}. {translation('chat_bot_text_50')}
          </div>
        );
      case TYPE_INF:
        return (
          <div className="text-base font-semibold">
            {id}. {translation('chat_bot_text_51')}
          </div>
        );

      default:
        break;
    }
  };
  useEffect(() => {
    if (window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT)) {
      form.setFieldValue(
        'fullname-ADT-1',
        JSON.parse(String(window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT))).name,
      );
      form.setFieldValue(
        'email_bookticket-ADT-1',
        JSON.parse(String(window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT))).email,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (responseBookTicketChat) {
      dispatch(getPublishBanks());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseBookTicketChat]);

  useEffect((): any => {
    if (choeseTicket.departureFlights) {
      const setArrayPassenger = (data: number, type: string) => {
        for (let index = 0; index < data; index++) {
          setArrayListPassenger((prev: any) => [...prev, { type: type, id: index + 1 }]);
          // const element = array[index];
        }
      };
      setArrayPassenger(choeseTicket.departureFlights?.adult, TYPE_ADT);
      setArrayPassenger(choeseTicket.departureFlights?.child, TYPE_CHD);
      setArrayPassenger(choeseTicket.departureFlights?.infant, TYPE_INF);
    }
    return () => {
      setArrayListPassenger([]);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choeseTicket]);

  return (
    <>
      {responseBookTicketChat ? (
        <div className="p-3">
          <div className="text-xl text-orange-400">{translation('chat_bot_text_27')}</div>
          <div>
            {translation('chat_bot_text_28')}: <span className="font-semibold">{responseBookTicketChat.code}</span>
          </div>
          <div>
            {translation('chat_bot_text_29')}: <span className="font-semibold">{translation('chat_bot_text_30')}</span>
          </div>
          <div>
            {translation('chat_bot_text_31')}: <span className="font-semibold">{translation('chat_bot_text_32')}</span>
          </div>
          <div className="border border-gray-300 p-4 my-5">
            <div className="font-semibold text-lg text-red-600">{translation('chat_bot_text_33')}:</div>
            <ul>
              <li>{translation('chat_bot_text_34')}</li>
              <li>{translation('chat_bot_text_35')}</li>
              <li>
                {translation('chat_bot_text_36')} <span className="font-semibold text-red-600">0967.11.22.99</span>{' '}
                {translation('chat_bot_text_37')}
              </li>
            </ul>
            <div>{translation('chat_bot_text_38')} !</div>
          </div>
          <div className="text-center">{translation('chat_bot_text_39')}</div>
          <div className="text-center">{translation('chat_bot_text_40')} (VD : MDH AT530172)</div>
          <div className="text-orange-400 text-base my-2">{translation('chat_bot_text_41')}</div>
          <div>
            {responseGetPublishBanks?.map((data) => (
              <>
                {/* <div className="flex"> */}
                <Image alt="" src={data.imageUrl} height={40} width={80} className="m-auto" />
                <div className="text-center">
                  <div>
                    {translation('chat_bot_text_42')} : {data.accountName}
                  </div>
                  <div>
                    {translation('chat_bot_text_43')} : {data.accountNumber}
                  </div>
                  <div>
                    {translation('chat_bot_text_44')} : {data.address}
                  </div>
                  <div>
                    {translation('chat_bot_text_45')} : {data.bankName}
                  </div>
                </div>
                {/* </div> */}
              </>
            ))}
          </div>
        </div>
      ) : (
        <>
          {choeseTicket.departureFlights && (
            <>
              {checkTypeFlightFare === RoundtripTickets && (
                <div className="text-base font-semibold pl-3 pr-0">
                  {translation('chat_bot_text_52')} -{' '}
                  {dayjs(choeseTicket.departureFlights.startDate).format(TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH)}
                </div>
              )}
              {renderInforFlight(choeseTicket.departureFlights)}
              <div className="bg-[#e5e7eb] h-[2px]" />
            </>
          )}
          {choeseTicket.returnFlights && (
            <>
              <div className="text-base font-semibold pl-3 pr-0">
                {translation('chat_bot_text_53')} -{' '}
                {dayjs(choeseTicket.returnFlights.startDate).format(TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH)}
              </div>
              {renderInforFlight(choeseTicket.returnFlights)}
              <div className="bg-[#e5e7eb] h-[2px]" />
            </>
          )}
          <div className="pl-3 pr-0">
            <Form form={form} layout="vertical">
              {arrayListPassenger.map((data) => (
                <>
                  {renderTitleForm(data.type, data.id)}
                  <Form.Item
                    className="mb-3"
                    name={`fullname-${data.type}-${data.id}`}
                    label={<div className="whitespace-nowrap">{translation('chat_bot_text_4')}</div>}
                    rules={[
                      {
                        required: true,
                        message: translation('chat_bot_text_5'),
                      },
                      {
                        whitespace: true,
                        message: translation('chat_bot_text_6'),
                      },
                      {
                        validator: (_, value) => {
                          if (value && String(value).trim()) {
                            if (/^\S+[\s]+\S+/.test(String(value).trim())) {
                              return Promise.resolve();
                            }

                            return Promise.reject(translation('chat_bot_text_55'));
                          }

                          return Promise.reject();
                        },
                      },
                    ]}
                  >
                    <Input className="rounded-md" placeholder={translation('chat_bot_text_7')} />
                  </Form.Item>
                  {data.id === 1 && data.type === TYPE_ADT && (
                    <Form.Item
                      className="mb-3"
                      name={`email_bookticket-${data.type}-${data.id}`}
                      label="Email:"
                      rules={[
                        {
                          required: true,
                          message: translation('chat_bot_text_8'),
                        },
                        {
                          whitespace: true,
                          message: translation('chat_bot_text_6'),
                        },
                        {
                          type: 'email',
                          message: translation('chat_bot_text_9'),
                        },
                      ]}
                    >
                      <Input className="rounded-md" placeholder={translation('chat_bot_text_10')} />
                    </Form.Item>
                  )}
                  {data.type === TYPE_ADT ? (
                    <Form.Item
                      className="mb-3"
                      name={`phone-${data.type}-${data.id}`}
                      label={translation('chat_bot_text_22')}
                      rules={[
                        {
                          required: true,
                          message: translation('chat_bot_text_23'),
                        },
                        {
                          pattern: REGEX_PHONE,
                          message: translation('chat_bot_text_23'),
                        },
                      ]}
                    >
                      <Input className="rounded-md" placeholder={translation('chat_bot_text_22')} />
                    </Form.Item>
                  ) : (
                    <Form.Item
                      className="mb-3"
                      name={`birthday-${data.type}-${data.id}`}
                      label={translation('chat_bot_text_54')}
                      rules={[
                        {
                          required: true,
                          message: translation('chat_bot_text_23'),
                        },
                      ]}
                    >
                      <DatePicker
                        className="rounded-md w-full"
                        disabledDate={(curr) =>
                          data.type === TYPE_CHD
                            ? curr.valueOf() < dayjs().subtract(12, 'years').valueOf() ||
                              curr.valueOf() > dayjs().subtract(2, 'years').valueOf()
                            : data.type === TYPE_INF &&
                              (curr.isSameOrAfter(dayjs()) || curr.isSameOrBefore(dayjs().subtract(2, 'years')))
                        }
                      />
                    </Form.Item>
                  )}
                  <Form.Item
                    className="mb-3"
                    name={`gender-${data.type}-${data.id}`}
                    label={translation('chat_bot_text_24')}
                    initialValue={true}
                  >
                    <Select className="rounded-md">
                      <Select.Option value={true}>{translation('chat_bot_text_25')} </Select.Option>
                      <Select.Option value={false}>{translation('chat_bot_text_26')} </Select.Option>
                    </Select>
                  </Form.Item>
                </>
              ))}
              <Button
                onClick={handleBookTicket}
                style={{
                  color: color,
                  background: backgroundColor,
                }}
                className={`w-1/2 font-medium mx-[25%] hover:bg-[${backgroundColor}]`}
              >
                {translation('chat_bot_text_21')}
              </Button>
            </Form>
          </div>
        </>
      )}
    </>
  );
};
export default BookTicketForm;
