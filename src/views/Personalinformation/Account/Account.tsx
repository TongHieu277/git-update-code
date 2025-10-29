'use client';

import type { ChangeEvent, FC } from 'react';

import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, CopyOutlined } from '@ant-design/icons';
import { Button, Card, Col, Form, Input, message, Progress, Row } from 'antd';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { authSelector, authUpdateProfile, uploadAvatar } from '@/api/auth';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { cleanFormData } from '@/utils';

import { getListOrder, orderSelector } from '@/api/order';
import avatarDefault from '@/assets/images/ic_img_avatar.svg';
import { ChangeProfileReq } from '@/types/api/auth';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'dayjs';
import Image from 'next/image';

const Account: FC = () => {
  const t = useTranslations('AppAuthorization');

  const dispatch = useAppDispatch();

  const { responseGetListOrder } = useAppSelector(orderSelector);
  const { responseMyProfile, pendingAuthChangeProfile } = useAppSelector(authSelector);

  const [formUpdateProfile] = Form.useForm();
  const [formUpdatePassword] = Form.useForm();

  const handleUploadFile = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      dispatch(uploadAvatar({ file }));
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleUpdateProfile = (values: any): void => {
    if (responseMyProfile) {
      const payload: ChangeProfileReq = {
        name: `${values.firstName || ''} ${values.lastName || ''}`.trim(),
        phone: values.phone,
        email: values.email,
      };
      dispatch(authUpdateProfile(cleanFormData(payload)))
        .unwrap()
        .then(({ data }) => {
          if (data) {
            formUpdateProfile.setFieldsValue(data);
            message.success(t('text_personal_information_updated_successfully'));
          }
        });
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleUpdatePassword = (values: any): void => {
    dispatch(
      authUpdateProfile({
        oldPassword: values.oldPassword.trim(),
        password: values.password.trim(),
      }),
    )
      .unwrap()
      .then(({ data }) => {
        if (data) {
          formUpdatePassword.resetFields();
          message.success(t('text_password_changed_successfully'));
        }
      });
  };

  console.log(responseMyProfile);

  useEffect((): void => {
    if (responseMyProfile) {
      dispatch(getListOrder({ page: 0, userId: responseMyProfile.id }));
      const nameParts = responseMyProfile.name?.trim().split(' ') || [];
      formUpdateProfile.setFieldsValue({
        firstName: nameParts.slice(0, -1).join(' '),
        lastName: nameParts.slice(-1).join(''),
        phone: responseMyProfile.phone,
        email: responseMyProfile.email,
      });

      //   if (authInformation.avatar) {
      //     formUpdateProfile.setFieldValue('avatarId', authInformation.avatar.id);

      //     setFileList([
      //       {
      //         uid: authInformation.avatar.id.toString(),
      //         name: authInformation.avatar.originUrl,
      //         url: authInformation.avatar.originUrl,
      //         status: 'done',
      //       },
      //     ]);
      //   }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseMyProfile]);

  // useEffectOnce((): ReturnType<EffectCallback> => {
  //   return () => {
  //     dispatch(deleteFileUpload(undefined));
  //   };
  // });

  const progressData = [
    { name: 'Web Designing', percent: 60 },
    { name: 'UI Development', percent: 50 },
    { name: 'Data Analysis', percent: 87 },
  ];

  const getStatusDisplay = (status: number) => {
    switch (status) {
      case 0:
        return { text: t('text_pending'), color: 'blue', icon: <ClockCircleOutlined /> };
      case 1:
        return { text: t('text_paid'), color: 'green', icon: <CheckCircleOutlined /> };
      default:
        return { text: t('text_cancelled'), color: 'red', icon: <CloseCircleOutlined /> };
    }
  };

  const getPaymentMethod = (paymentGateway: number) => {
    switch (paymentGateway) {
      case 0:
        return t('text_bank_transfer');
      case 1:
        return t('text_paypal');
      case 2:
        return t('text_mbank');
      case 3:
        return t('text_miniapp_mbank');
      default:
        return t('text_undefined');
    }
  };

  const handleCopy = (email: string) => {
    if (email) {
      navigator.clipboard
        .writeText(email)
        .then(() => {
          message.success(t('text_copied_email'), 3);
        })
        .catch(() => {
          message.error(t('text_cannot_copy_email'), 3);
        });
    }
  };

  const truncateEmail = (email: string) => {
    if (email.length > 15) {
      return `${email.slice(0, 15)}...`;
    }
    return email;
  };

  return (
    <div className="p-4 h-[90vh] overflow-auto">
      <div className="font-semibold text-2xl text-slate-900">
        <span>{t('text_account')}</span>
      </div>
      <Row gutter={[24, 24]} className="py-2">
        <Col span={6} className="space-y-6">
          <Card className="text-center  flex flex-col justify-center shadow-md !border-none">
            <div className="w-[200px] h-[200px] mx-auto relative">
              {responseMyProfile && responseMyProfile.avatar ? (
                <Image
                  src={responseMyProfile?.avatar.originUrl || ''}
                  alt=""
                  width={100}
                  height={100}
                  className="w-full h-full rounded-full object-cover"
                  unoptimized
                />
              ) : (
                <Image src={avatarDefault} alt="" className="w-full h-full" />
              )}

              <div className="absolute bottom-3 right-5">
                <label htmlFor="input-upload-avatar">
                  <div className="w-8 h-8 rounded-full bg-[#029697] flex justify-center items-center cursor-pointer">
                    <FontAwesomeIcon icon={faPencil} className="text-white" />
                  </div>
                </label>
                <input
                  id="input-upload-avatar"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUploadFile}
                />
              </div>
            </div>
            <h3 className="text-[#029697] mt-2">@cakeai</h3>
            <span className="text-gray-400 text-sm">{responseMyProfile?.email}</span>
          </Card>
          <Card className=" h-[383px] shadow-md !border-none">
            <h3 className="mb-4">{t('text_information')}</h3>
            <div className="grid grid-cols-1 gap-y-4">
              <span className="font-bold">
                {t('text_full_name')}:
                <span className="text-gray-400 text-sm ml-2">{responseMyProfile?.name || '-'}</span>
              </span>
              <span className="font-bold">
                {t('text_email')}:
                <span className="text-gray-400 text-sm ml-2">
                  {responseMyProfile?.email ? truncateEmail(responseMyProfile?.email) : '-'}
                  {responseMyProfile?.email && (
                    <CopyOutlined
                      className="ml-2 text-gray-500 hover:text-blue-500 cursor-pointer"
                      onClick={() => handleCopy(responseMyProfile?.email)}
                    />
                  )}
                </span>
              </span>
              <span className="font-bold">
                {t('text_phone')}:<span className="text-gray-400 text-sm ml-2">{responseMyProfile?.phone || '-'}</span>
              </span>
              <span className="font-bold">
                {t('text_profession')}:<span className="text-gray-400 text-sm ml-2">{''}</span>
              </span>
            </div>
          </Card>
        </Col>
        <Col span={12} className="space-y-12">
          <Card className="shadow-md !border-none">
            <h2 className="mb-4">{t('text_account_setting')}</h2>
            <div className="space-y-6">
              <h3>{t('text_detail')}</h3>
              <Form
                form={formUpdateProfile}
                autoComplete="off"
                layout="vertical"
                className="font-bold"
                onFinish={handleUpdateProfile}
              >
                <div className="grid grid-cols-2 gap-4">
                  {/* <Form.Item
                    name="avatarId"
                    label={`${t('text_avatar')}:`}
                    rules={[{ required: true, message: t('text_error_please_select_an_avatar') }]}
                  >
                    <Upload
                      listType="picture-card"
                      beforeUpload={() => false}
                      onChange={handleChangeFileImage}
                      fileList={fileList}
                    >
                      {fileList.length > 0 ? null : (
                        <button
                          type="button"
                          className="cursor-pointer border-none outline-none"
                          style={{ background: 'none' }}
                        >
                          {pendingUploadImage ? (
                            <Spin spinning />
                          ) : (
                            <FontAwesomeIcon icon={faPlus} className="text-xl text-primary" />
                          )}
                          <div className="mt-2">{t('text_upload')}</div>
                        </button>
                      )}
                    </Upload>
                  </Form.Item> */}
                  <Form.Item
                    label={t('text_last_name')}
                    name="lastName"
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: t('text_error_please_enter_name'),
                      },
                      {
                        max: 255,
                        message: t('text_error_full_name_maximum_characters', { maximumLength: 255 }),
                      },
                      {
                        min: 1,
                        message: t('text_error_full_name_minimum_characters', { minimumLength: 1 }),
                      },
                    ]}
                  >
                    <Input size="large" placeholder={t('text_enter_fullname')} />
                  </Form.Item>
                  <Form.Item
                    label={t('text_last_name')}
                    name="firstName"
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: t('text_error_please_enter_name'),
                      },
                      {
                        max: 255,
                        message: t('text_error_full_name_maximum_characters', { maximumLength: 255 }),
                      },
                      {
                        min: 1,
                        message: t('text_error_full_name_minimum_characters', { minimumLength: 1 }),
                      },
                    ]}
                  >
                    <Input size="large" placeholder={t('text_enter_fullname')} />
                  </Form.Item>
                  <Form.Item
                    label={`${t('text_email')}`}
                    name="email"
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: t('text_error_please_enter_email'),
                      },
                      {
                        type: 'email',
                        message: t('text_error_please_enter_correct_email_format'),
                      },
                    ]}
                  >
                    <Input size="large" placeholder={t('text_enter_email')} />
                  </Form.Item>
                  <Form.Item
                    label={`${t('text_phone_number')}`}
                    name="phone"
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: t('text_error_please_enter_phone_number'),
                      },
                      {
                        max: 15,
                        message: t('text_error_phone_number_up_to_characters', {
                          length: 15,
                        }),
                      },
                    ]}
                  >
                    <Input prefix={'+84'} size="large" placeholder={t('text_enter_phone_number')} />
                  </Form.Item>
                </div>
                <div className="flex justify-start">
                  <Button
                    block
                    size="large"
                    className="!bg-gradient-to-r from-[#029597] !w-1/3 !font-bold !text-sm to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
                    type="primary"
                    htmlType="submit"
                    loading={pendingAuthChangeProfile}
                  >
                    {t('text_save_change')}
                  </Button>
                </div>
              </Form>
              <h3>{t('text_password')}</h3>
              <Form
                form={formUpdatePassword}
                autoComplete="off"
                layout="vertical"
                className="font-bold"
                onFinish={handleUpdatePassword}
              >
                <div className="grid grid-cols-2 gap-4">
                  <Form.Item
                    label={t('text_change_password')}
                    name="oldPassword"
                    rules={[{ required: true, message: t('text_error_please_enter_password') }]}
                  >
                    <Input.Password size="large" placeholder={t('text_enter_old_password')} />
                  </Form.Item>
                  <Form.Item
                    className="!mt-[31px]"
                    name="enterOldPassword"
                    rules={[
                      { required: true, whitespace: true, message: t('text_please_re-enter_old_password') },
                      {
                        validator: (_, value) => {
                          if (value) {
                            if (value === formUpdatePassword.getFieldValue('oldPassword')) {
                              return Promise.resolve();
                            }
                            return Promise.reject(t('text_error_passwords_do_not_match'));
                          }
                          return Promise.reject();
                        },
                      },
                    ]}
                  >
                    <Input.Password size="large" placeholder={t('text_re-enter_password')} />
                  </Form.Item>
                  <Form.Item
                    label={t('text_new_password')}
                    name="password"
                    rules={[{ required: true, message: t('text_error_please_enter_password') }]}
                  >
                    <Input.Password size="large" placeholder={t('text_enter_new_password')} />
                  </Form.Item>
                  <Form.Item
                    className="!mt-[31px]"
                    name="enterPassword"
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: t('text_please_re-enter_new_password'),
                      },
                      {
                        validator: (_, value) => {
                          if (value) {
                            if (value === formUpdatePassword.getFieldValue('password')) {
                              return Promise.resolve();
                            }
                            return Promise.reject(t('text_error_passwords_do_not_match'));
                          }
                          return Promise.reject();
                        },
                      },
                    ]}
                  >
                    <Input.Password size="large" placeholder={t('text_re-enter_new_password')} />
                  </Form.Item>
                </div>

                <div className="flex justify-start">
                  <Button
                    block
                    size="large"
                    className="!bg-gradient-to-r from-[#029597] !w-1/3 !font-bold !text-sm to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
                    type="primary"
                    htmlType="submit"
                    loading={pendingAuthChangeProfile}
                  >
                    {t('text_save_change')}
                  </Button>
                </div>
              </Form>
            </div>
          </Card>
        </Col>
        <Col span={6} className="space-y-6">
          <Card className="shadow-md !border-none">
            <h3 className="pb-4">{t('text_report')}</h3>
            {progressData.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between">
                  <span>{item.name}</span>
                  <span>{item.percent}%</span>
                </div>
                <Progress
                  percent={item.percent}
                  showInfo={false}
                  strokeColor={{
                    '0%': '#1890ff',
                    '100%': '#52c41a',
                  }}
                  className="mb-4"
                  trailColor="#e6f7ff"
                />
              </div>
            ))}
            <h3 className="mt-2 text-xl font-semibold text-gray-800">{t('text_history')}</h3>
            <div className="mt-2 h-[388px] overflow-auto">
              {responseGetListOrder?.data?.length === 0 ? (
                <p className="text-center text-gray-500">{t('text_no_history')}</p>
              ) : (
                responseGetListOrder?.data?.map((item) => (
                  <div key={item.id} className="text-left py-1">
                    <p className="text-md">
                      <span className="font-bold">{item.packageName}</span>:{' '}
                      {item.price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                    </p>
                    <p className="text-md">
                      {t('text_status')}:{' '}
                      <span style={{ color: getStatusDisplay(item.status).color }}>
                        {getStatusDisplay(item.status).text} {getStatusDisplay(item.status).icon}
                      </span>
                    </p>
                    <p className="text-md">
                      {t('text_payment_method')}: {getPaymentMethod(item.paymentGateway)}
                    </p>
                    <p className="text-md">
                      {t('text_date')}: {dayjs(item.createdAt).format('DD-MM-YYYY')}
                    </p>
                  </div>
                ))
              )}
            </div>
            <Button
              block
              type="primary"
              size="large"
              className="!bg-gradient-to-r from-[#029597] mt-2 flex !font-bold !text-sm to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
            >
              {t('text_detail_transaction')}
            </Button>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Account;
