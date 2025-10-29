/* eslint-disable @typescript-eslint/no-explicit-any */

import type { BuyOrderRequest } from '@/types/api/payment';

import { Button, Form, Input, Modal } from 'antd';
import { useEffect, useRef, type FC } from 'react';

import { authSelector } from '@/api/auth';
import { createOrder, paymentSelector, resetCreateOrder } from '@/api/payment';
import { useAppDispatch, useAppSelector, useResize } from '@/hooks';
import { ModalInfoPackageProps } from '@/types/components';
import { formatNumber, roundNumber } from '@/utils';
import { useTranslations } from 'next-intl';

import styles from './styles.module.scss';

// import Image from 'next/image';
import { useBoolean } from 'usehooks-ts';

// import QRCodeImg from '@/assets/images/QR_code.jpg';

import { QRCode } from 'antd/lib';

const ModalInfo: FC<ModalInfoPackageProps> = ({ isOpen, onCancel, packageItem, typePrices }) => {
  const [form] = Form.useForm();

  const dispatch = useAppDispatch();
  const translation = useTranslations('Payment');

  const { screenWidth } = useResize();

  const { authInformation } = useAppSelector(authSelector);
  const { loadingBuy, responseBuySuccess } = useAppSelector(paymentSelector);
  const isModalShowBank = useBoolean(false);
  const qrRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/jpeg', 1.0); // xuất JPEG
      const a = document.createElement('a');
      a.href = url;
      a.download = 'qrcode.jpg'; // lưu thành .jpg
      a.click();
    } else {
      console.warn('Không tìm thấy canvas trong QRCode');
    }
  };

  const getValuesForm = () => {
    return packageItem
      ? {
        email: form.getFieldValue('email')?.trim(),
        users: packageItem.monthly?.users ?? 1,
        name: form.getFieldValue('name')?.trim(),
        phone: form.getFieldValue('phone')?.trim(),
        address: form.getFieldValue('address')?.trim(),
        packageId: packageItem?.id,
        priceId: packageItem?.pricesV2?.find((item) => item.type === typePrices)?.id,
        paymentOnline: true,
      }
      : {};
  };

  const handleSubmit = (): void => {
    form
      .validateFields()
      .then(() => {
        if (packageItem) {
          dispatch(createOrder(getValuesForm() as BuyOrderRequest))
            .then(() => {
              handleCancel();
              isModalShowBank.setTrue();
            })
            .catch(() => { });
        }
      })
      .catch(() => { });
  };

  const handleCancel = (): void => {
    form.resetFields();
    onCancel();
  };

  const handleCloseModal = () => {
    isModalShowBank.setFalse();
    dispatch(resetCreateOrder());
  };

  useEffect((): void => {
    if (authInformation && isOpen) {
      form.setFieldsValue(authInformation);
    }
  }, [authInformation, isOpen]);

  return (
    <>
      <Modal
        open={isOpen}
        onCancel={handleCancel}
        className={styles.modal_info}
        footer={null}
        width={screenWidth > 577 ? '60%' : '100%'}
      >
        <div className={styles.button_close} onClick={handleCancel}></div>

        <div>
          <div className={styles.modal_header}>
            <div className={styles.modal_header_wrap}>
              <h1>{translation('payment_text_8')}</h1>
            </div>
          </div>
          <div className={styles.form_submit}>
            <Form layout="vertical" form={form} className={styles.handle_form}>
              <div className="grid grid-cols-2 gap-2">
                <div className="col-md-6">
                  <Form.Item
                    label={translation('payment_text_9')}
                    name="name"
                    rules={[{ required: true, message: translation('payment_text_10') }]}
                    className="sm:mb-2"
                  >
                    <Input placeholder="Họ và tên" className={styles.input_text} readOnly />
                  </Form.Item>
                </div>
                <div className="col-md-6">
                  <Form.Item
                    label={translation('payment_text_11')}
                    name="phone"
                    rules={[{ required: true, message: translation('payment_text_10') }]}
                    className="sm:mb-2"
                  >
                    <Input placeholder={translation('payment_text_11')} className={styles.input_text} />
                  </Form.Item>
                </div>
                <div className="col-md-6">
                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[{ required: true, message: translation('payment_text_10') }]}
                    className="sm:mb-2"
                  >
                    <Input placeholder="Email" className={styles.input_text} readOnly />
                  </Form.Item>
                </div>
                <div className="col-md-6">
                  <Form.Item
                    label={translation('payment_text_12')}
                    name="address"
                    rules={[{ required: false, message: translation('payment_text_10') }]}
                    className="sm:mb-2"
                  >
                    <Input placeholder={translation('payment_text_12')} className={styles.input_text} />
                  </Form.Item>
                </div>
                <div className="col-md-6">
                  <Form.Item
                    label={translation('payment_text_13')}
                    rules={[{ required: false, message: translation('payment_text_10') }]}
                    className="sm:mb-2"
                  >
                    <Input className={styles.input_text} readOnly value={packageItem?.name} />
                  </Form.Item>
                </div>

                <div className="col-md-6">
                  <Form.Item
                    label={translation('payment_text_17')}
                    rules={[{ required: false, message: translation('payment_text_10') }]}
                    className="sm:mb-2"
                  >
                    <Input
                      readOnly
                      className={styles.input_text}
                      value={`${formatNumber(packageItem?.monthly?.users || 1)} ${translation('payment_text_18')}`}
                    />
                  </Form.Item>
                </div>
                <div className="col-md-6">
                  <Form.Item
                    label={translation('payment_text_19')}
                    rules={[{ required: false, message: translation('payment_text_10') }]}
                    className="sm:mb-2"
                  >
                    <Input
                      readOnly
                      className={styles.input_text}
                      value={`${roundNumber(
                        Number(packageItem?.pricesV2?.find((item) => item.type === typePrices)?.price),
                        0,
                        -3,
                      )} VND`}
                    />
                  </Form.Item>
                </div>
              </div>
              <div className={styles.footer_button}>
                <Button onClick={handleSubmit} loading={loadingBuy} type="primary">
                  {translation('payment_text_20')}
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </Modal>

      <Modal
        open={isModalShowBank.value}
        closeIcon={<div></div>}
        className={styles.modal_transfer}
        footer={
          <Button type="primary" onClick={handleCloseModal}>
            Đóng
          </Button>
        }
        title={<div className="text-xl text-center">Tạo đơn hàng thành công</div>}
      >
        <div >Mã đơn hàng của bạn là: <span className="font-medium">{responseBuySuccess?.code}</span></div>
        {/* <div>{translation('payment_text_7')}</div> */}

        <div className="mt-2 flex flex-col gap-2">
          <div>Mã QR thanh toán</div>

          {responseBuySuccess?.qrCode
            ? (<div className={styles.qrcode} ref={qrRef}>
              <QRCode value={responseBuySuccess.qrCode} bgColor="#ffffff" size={250} className="w-[250px] h-[250px] mx-auto" />
            </div>)
            : ''}
          <Button onClick={handleDownload}>Lưu QR thanh toán</Button>
          {/* <Image src={QRCodeImg} alt="" className="w-[250px] h-[250px] mx-auto" /> */}
          <div >
            <p >Tên tài khoản: <span className="font-medium">CÔNG TY CỔ PHẦN CÔNG NGHỆ VÀ ĐẦU TƯ 84SOFT</span></p>
            <p>Tên ngân hàng: <span className="font-medium">Ngân hàng Mbbank</span></p>
            <p >MST: <span className="font-medium">0107569864</span></p>
        </div>

        {/* <div className="text-red-600 text-center">Lưu ý:Nội dung chuyển khoản là mã đơn hàng</div> */}
      </div>
    </Modal >
    </>
  );
};

export default ModalInfo;
