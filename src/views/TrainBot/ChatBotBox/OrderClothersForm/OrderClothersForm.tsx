'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { FC } from 'react';

import type { Color, DataClothers, Size } from '@/types/components';

import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input } from 'antd';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import { chatSelector, getPublishBanks } from '@/api/chat';
import { KEY_CONFIRM_EMAIL_CHAT_BOT, REGEX_PHONE } from '@/config/constants';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { formatNumber } from '@/utils';

import styles from './OrderClothersForm.module.scss';

const OrderClothersForm: FC<{
  choeseClothers: DataClothers;
  dataSettingBot: any;
  handleBackChat: (orderClothers: boolean) => void;
}> = ({ choeseClothers, dataSettingBot, handleBackChat }) => {
  const [form] = Form.useForm();
  const dispatch = useAppDispatch();
  const translation = useTranslations('TrainBot');
  const backgroundColor = dataSettingBot && dataSettingBot.colorCode ? dataSettingBot.colorCode : '#10a37f';
  const color = dataSettingBot && dataSettingBot.codeTextColor ? dataSettingBot.codeTextColor : '#fff';
  const { responseBookTicketChat } = useAppSelector(chatSelector);

  const [priceClothers, setPriceClothers] = useState<{ price: number; color?: Color; size?: Size; amount: number }>({
    price: 0,
    color: undefined,
    size: undefined,
    amount: 1,
  });

  const [orderClothers, setOrderClothers] = useState<boolean>(false);
  const [confrimOrderClothers, setConfrimOrderClothers] = useState<boolean>(false);

  const handlePeekColor = (data: Color) => {
    if (priceClothers.color && priceClothers.color.name === data.name) {
      setPriceClothers({ ...priceClothers, color: undefined });
    } else {
      setPriceClothers({ ...priceClothers, color: data });
    }
  };

  const handleChangeAmount = (type: string) => {
    if (type === 'minus' && priceClothers.amount > 1) {
      setPriceClothers({ ...priceClothers, amount: priceClothers.amount - 1 });
    } else if (type === 'plus') {
      setPriceClothers({ ...priceClothers, amount: priceClothers.amount + 1 });
    }
  };

  const handlePeekSize = (data: Size) => {
    if (priceClothers.size && priceClothers.size.name === data.name) {
      setPriceClothers({ ...priceClothers, size: undefined });
    } else {
      setPriceClothers({ ...priceClothers, size: data });
    }
  };

  const handleOrderClothers = () => {
    setConfrimOrderClothers(true);
  };

  const onClickBackChat = (): void => {
    if (confrimOrderClothers) {
      handleBackChat(true);
      setOrderClothers(false);
    } else if (orderClothers) {
      setOrderClothers(false);
    } else if (choeseClothers) {
      handleBackChat(false);
    }
  };

  useEffectOnce(() => {
    if (window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT)) {
      form.setFieldValue('fullname', JSON.parse(String(window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT))).name);
      form.setFieldValue(
        'email_bookticket',
        JSON.parse(String(window.localStorage.getItem(KEY_CONFIRM_EMAIL_CHAT_BOT))).email,
      );
    }
  });

  useEffect((): void => {
    if (responseBookTicketChat) {
      dispatch(getPublishBanks());
    }
  }, [responseBookTicketChat]);

  return (
    <>
      <div className="p-2">
        <FontAwesomeIcon
          onClick={onClickBackChat}
          icon={faArrowLeft}
          scale={4}
          fontSize={20}
          color="#343541"
          style={{ cursor: 'pointer' }}
        />
      </div>
      {orderClothers ? (
        confrimOrderClothers ? (
          <div className="p-3 overflow-auto">
            <div className="text-center">
              <div className="text-xl text-orange-400">{translation('chat_bot_text_27')}</div>
              <div>
                Mã đơn hàng: <span className="font-semibold">{choeseClothers.code}</span>
              </div>
              <div>
                {translation('chat_bot_text_29')}:{' '}
                <span className="font-semibold">{translation('chat_bot_text_30')}</span>
              </div>
              <div>
                {translation('chat_bot_text_31')}:{' '}
                <span className="font-semibold">{translation('chat_bot_text_32')}</span>
              </div>
              <div className="border solid border-zinc-400 rounded">
                <Image
                  src={choeseClothers.images}
                  alt={''}
                  width={108}
                  height={108}
                  className={`p-2 object-contain mx-auto`}
                />
                <div className="flex-auto p-2 flex flex-col text-left">
                  <div className="text-base font-semibold">Tên : {choeseClothers.name}</div>
                  <div>Mô tả : {choeseClothers.description}</div>
                  <div>Nhãn hàng : {choeseClothers.brand_name}</div>
                  <div>
                    {priceClothers.color && <span>Màu: {priceClothers.color.name}</span>}
                    &nbsp;
                    {priceClothers.size && <span>Kích thước: {priceClothers.size.name}</span>}
                  </div>
                  <div className="font-semibold">
                    Giá :&nbsp;
                    {formatNumber(
                      (Number(choeseClothers.price) +
                        Number(priceClothers.color ? priceClothers.color.price : 0) +
                        Number(priceClothers.size ? priceClothers.size.price : 0)) *
                        priceClothers.amount,
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="pl-3 pr-0 overflow-auto">
              <div className="border solid border-zinc-400 rounded flex">
                <Image
                  src={choeseClothers.images}
                  alt={''}
                  width={88}
                  height={88}
                  className={`p-2 ${styles.imageLogo}`}
                />
                <div className="flex-auto py-2 flex flex-col justify-between">
                  <div className="text-base font-semibold">{choeseClothers.name}</div>
                  <div>
                    {priceClothers.color && <span>Màu: {priceClothers.color.name}</span>}
                    &nbsp;
                    {priceClothers.size && <span>Kích thước: {priceClothers.size.name}</span>}
                  </div>
                  <div className="font-semibold">
                    {formatNumber(
                      Number(choeseClothers.price) +
                        Number(priceClothers.color ? priceClothers.color.price : 0) +
                        Number(priceClothers.size ? priceClothers.size.price : 0),
                    )}
                  </div>
                </div>
              </div>
              <Form form={form} layout="vertical">
                <>
                  <Form.Item
                    className="mb-3"
                    name={`fullname`}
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

                  <Form.Item
                    className="mb-3"
                    name={`email_bookticket`}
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

                  <Form.Item
                    className="mb-3"
                    name={`phone`}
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
                </>

                <Button
                  onClick={handleOrderClothers}
                  style={{
                    color: color,
                    background: backgroundColor,
                  }}
                  className={`w-1/2 font-medium mx-[25%] hover:bg-[${backgroundColor}]`}
                >
                  Đặt hàng
                </Button>
              </Form>
            </div>
          </>
        )
      ) : (
        <>
          <div className="flex-auto overflow-auto">
            <Image
              src={choeseClothers.images}
              alt={''}
              width={200}
              height={200}
              className={`mx-auto ${styles.imageLogo}`}
            />
            {/* <div>{choeseClothers.price}</div> */}
            <div className="px-3 py-1">
              <div className="text-lg font-bold">{choeseClothers.name}</div>
              <div className="py-2">{choeseClothers.description}</div>
              <div className="font-semibold">Chọn loại hàng</div>
              <div>
                <div className="py-1">Kích cỡ</div>
                <div className="flex">
                  {choeseClothers.sizes.map((data, index) => (
                    <div
                      key={index}
                      className="px-4 bg-gray-200 mx-1 cursor-pointer hover:bg-orange-500 hover:text-white"
                      style={
                        priceClothers.size && priceClothers.size.name === data.name
                          ? {
                              background: '#F97316',
                              color: '#fff',
                            }
                          : {}
                      }
                      onClick={() => handlePeekSize(data)}
                    >
                      {data.name}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="py-1">Màu sắc</div>
                <div className="flex">
                  {choeseClothers.colors.map((data, index) => (
                    <div
                      key={index}
                      className="px-4 bg-gray-200 mx-1 cursor-pointer hover:bg-orange-500 hover:text-white"
                      style={
                        priceClothers.color && priceClothers.color.name === data.name
                          ? {
                              background: '#F97316',
                              color: '#fff',
                            }
                          : {}
                      }
                      onClick={() => handlePeekColor(data)}
                    >
                      {data.name}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="py-1">Số lượng</div>
                <div className="flex">
                  <div
                    className="px-4 bg-gray-200 mx-1 cursor-pointer hover:bg-orange-500 hover:text-white"
                    onClick={() => handleChangeAmount('minus')}
                  >
                    -
                  </div>
                  <div className="px-3">{priceClothers.amount}</div>

                  <div
                    className="px-4 bg-gray-200 mx-1 cursor-pointer hover:bg-orange-500 hover:text-white"
                    onClick={() => handleChangeAmount('plus')}
                  >
                    +
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center bg-gray-100">
            <div className="ps-2 text-base font-semibold">
              {formatNumber(
                (Number(choeseClothers.price) +
                  Number(priceClothers.color ? priceClothers.color.price : 0) +
                  Number(priceClothers.size ? priceClothers.size.price : 0)) *
                  priceClothers.amount,
              )}
              đ
            </div>
            <div className="px-3 py-2 bg-orange-500 text-white cursor-pointer" onClick={() => setOrderClothers(true)}>
              Đặt hàng
            </div>
          </div>
        </>
      )}
    </>
  );
};
export default OrderClothersForm;
