'use client';

import type { FC, MouseEvent } from 'react';

import type { ModalConfirmDeleteMemberProps } from '@/types/components';

import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Modal } from 'antd';
import { useTranslations } from 'next-intl';

import { paymentSelector, removeMemberFromTeam } from '@/api/payment';
import { useAppDispatch, useAppSelector } from '@/hooks';

const ModalConfirmDeleteMember: FC<ModalConfirmDeleteMemberProps> = ({ recordMember, ...props }) => {
  const t = useTranslations();

  const dispatch = useAppDispatch();

  const { pendingRemoveMemberFromTeam } = useAppSelector(paymentSelector);

  const handleConfirmDelteMember = (): void => {
    if (recordMember && recordMember.email?.trim()) {
      dispatch(
        removeMemberFromTeam({
          email: recordMember.email,
        }),
      ).then(() => {
        if (props.onCancel) {
          props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
        }
      });
    }
  };

  return (
    <Modal
      {...props}
      centered
      destroyOnClose
      title={
        <div className="text-lg flex justify-center items-center font-semibold">
          <FontAwesomeIcon icon={faCircleExclamation} className="text-[#faad14]" />
          <div className="ml-2">
            <span>{t('Information.text_delete_member')}</span>
          </div>
        </div>
      }
      onOk={handleConfirmDelteMember}
      okButtonProps={{
        loading: pendingRemoveMemberFromTeam,
      }}
      cancelButtonProps={{
        disabled: pendingRemoveMemberFromTeam,
      }}
    >
      <div className="pt-3">
        <span>{t('Information.text_this_will_delete')}&nbsp;</span>
        <span className="font-medium">{recordMember?.email?.trim()}</span>
        <span>&nbsp;{t('Information.text_from_your_team')}</span>
      </div>
    </Modal>
  );
};

export default ModalConfirmDeleteMember;
