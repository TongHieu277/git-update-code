'use client';

import type { ModalProps } from 'antd';
import type { FC, MouseEvent } from 'react';

import { Form, Input, Modal } from 'antd';
import { useTranslations } from 'next-intl';

import { inviteMyTeam, paymentSelector } from '@/api/payment';
import { useAppDispatch, useAppSelector } from '@/hooks';

const ModalAddMember: FC<ModalProps> = (props) => {
  const [formAddMember] = Form.useForm();
  const t = useTranslations();

  const dispatch = useAppDispatch();

  const { pendingInviteMemberToMyTeam } = useAppSelector(paymentSelector);

  const handleSubmitForm = async (): Promise<void> => {
    try {
      const values = await formAddMember.validateFields();

      const res = await dispatch(
        inviteMyTeam({
          email: values.email?.trim(),
        }),
      ).unwrap();

      if (res && props.onCancel) {
        props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error(error);
      }

      formAddMember.submit();
    }
  };

  return (
    <Modal
      {...props}
      centered
      destroyOnClose
      onOk={handleSubmitForm}
      title={
        <div className="font-semibold text-lg text-center">
          <span>{t('Information.text_add_member')}</span>
        </div>
      }
      okButtonProps={{
        loading: pendingInviteMemberToMyTeam,
      }}
      cancelButtonProps={{
        disabled: pendingInviteMemberToMyTeam,
      }}
    >
      <Form form={formAddMember} layout="vertical">
        <Form.Item
          name="email"
          rules={[
            {
              required: true,
              whitespace: true,
              message: t('Information.information_text_29'),
            },
            {
              type: 'email',
              message: t('AppAuthorization.text_error_please_enter_correct_email_format'),
            },
          ]}
          label={`${t('AppAuthorization.text_email')}:`}
        >
          <Input placeholder={t('AppAuthorization.text_enter_email')} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ModalAddMember;
