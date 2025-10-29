'use client';

import type { FC } from 'react';

import type { MyTeamResponse } from '@/types/api/payment';

import { faEllipsisVertical, faEnvelope, faPhone, faPlus, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Card, Dropdown, List, Skeleton, Tag } from 'antd';
import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useBoolean } from 'usehooks-ts';

import { authSelector } from '@/api/auth';
import { getMyPackage, getMyTeam, paymentSelector } from '@/api/payment';
import { COLOR_PRIMARY } from '@/config/constants';
import { useAppDispatch, useAppSelector, useEffectOnce, useResize } from '@/hooks';

import { ModalAddMember } from './ModalAddMember';
import { ModalConfirmDeleteMember } from './ModalConfirmDeleteMember';

import cssModuleClasses from './SharedAccountTab.module.scss';

const SharedAccountTab: FC = () => {
  const t = useTranslations('Information');

  const dispatch = useAppDispatch();

  const { screenWidth } = useResize();

  const { responseGetMyTeam, pendingGetMyTeam, responseMyPackage } = useAppSelector(paymentSelector);
  const { authInformation } = useAppSelector(authSelector);

  const isModalAddMemberOpen = useBoolean(false);
  const isModalConfirmDeleteOpen = useBoolean(false);
  const [recordMember, setRecordMember] = useState<MyTeamResponse | undefined>();

  const handleShowModalConfirmDeleteMember = (record?: MyTeamResponse): void => {
    isModalConfirmDeleteOpen.setTrue();
    setRecordMember(record);
  };

  const handleCancelModal = (): void => {
    isModalConfirmDeleteOpen.setFalse();
    isModalAddMemberOpen.setFalse();
    setRecordMember(undefined);
  };

  const getIsShowActionMember = (recordTeam: MyTeamResponse): boolean => {
    if (authInformation && recordTeam && responseGetMyTeam && responseGetMyTeam.length > 0) {
      if (recordTeam.parentId) {
        return recordTeam.parentId === responseGetMyTeam.find(({ parentId }) => !parentId)?.id;
      }

      return false;
    }

    return false;
  };

  const slidesPerView = useMemo((): number => {
    if (screenWidth != 0) {
      if (screenWidth < 768) {
        return 1;
      } else if (screenWidth < 1024) {
        return 2;
      }
      return 4;
    }

    return 1;
  }, [screenWidth]);

  useEffectOnce((): void => {
    dispatch(getMyTeam());
    dispatch(getMyPackage());
  });

  return (
    <>
      <div className={cssModuleClasses['shared-account-tab__wrap']}>
        <div className={cssModuleClasses['shared-account-tab__container']}>
          {responseMyPackage && responseMyPackage.currentOrder && responseMyPackage?.currentOrder?.users > 1 && (
            <div className="flex justify-end mb-5 md:mb-6">
              <Button
                type="primary"
                icon={<FontAwesomeIcon icon={faPlus} />}
                onClick={isModalAddMemberOpen.setTrue}
                disabled={pendingGetMyTeam || !responseGetMyTeam || responseGetMyTeam.length <= 0}
              >
                {t('text_add_member')}
              </Button>
            </div>
          )}

          {pendingGetMyTeam ? (
            <List
              grid={{
                column: Math.floor(slidesPerView),
                gutter: 24,
              }}
              dataSource={Array.from({ length: Math.floor(slidesPerView) }, (_, i) => i).map((i) => i)}
              renderItem={() => (
                <List.Item>
                  <Card>
                    <Skeleton active />
                  </Card>
                </List.Item>
              )}
            />
          ) : (
            responseGetMyTeam && (
              <div
                className={clsx(
                  'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4',
                  cssModuleClasses['shared-account__list'],
                )}
              >
                {responseGetMyTeam?.map((item, index) => (
                  <Card className={clsx('overflow-hidden', cssModuleClasses['shared-account__item'])} key={item.id}>
                    <div className={cssModuleClasses['item__wrap']}>
                      <div className={clsx('flex items-center justify-between', cssModuleClasses['item__header'])}>
                        <div className={clsx('flex justify-center items-center', cssModuleClasses['item__image'])}>
                          <div className="font-semibold uppercase">
                            <span>{item.name?.charAt(0) || 'C'}</span>
                          </div>
                        </div>

                        {getIsShowActionMember(item) && (
                          <Dropdown
                            trigger={['click']}
                            menu={{
                              items: [
                                {
                                  key: '1',
                                  label: (
                                    <div
                                      className="flex items-center justify-start font-medium text-[#f93a37]"
                                      onClick={() => {
                                        handleShowModalConfirmDeleteMember(item);
                                      }}
                                    >
                                      <FontAwesomeIcon icon={faTrashAlt} />

                                      <div className="ml-2">
                                        <span>{t('text_delete')}</span>
                                      </div>
                                    </div>
                                  ),
                                },
                              ],
                            }}
                          >
                            <div
                              className={clsx('rounded overflow-hidden w-8 h-8', cssModuleClasses['item__icon-action'])}
                            >
                              <div className="flex justify-center items-center cursor-pointer p-2">
                                <FontAwesomeIcon icon={faEllipsisVertical} />
                              </div>
                            </div>
                          </Dropdown>
                        )}
                      </div>

                      <div className={`mt-2 ${cssModuleClasses['item__body']}`}>
                        <div className={cssModuleClasses['item__info']}>
                          <div className={cssModuleClasses['item__number']}>
                            <Tag color={COLOR_PRIMARY}>#{index + 1}</Tag>
                          </div>

                          <div className={cssModuleClasses['info__text']} title={item.name?.trim()}>
                            <span>{item.name?.trim()}</span>
                          </div>
                        </div>

                        <div className={cssModuleClasses['item__info']}>
                          <div className={cssModuleClasses['info__icon']}>
                            <FontAwesomeIcon icon={faEnvelope} />
                          </div>
                          <div className={cssModuleClasses['info__text']} title={item.email?.trim()}>
                            <span>{item.email?.trim() || 'Unknown'}</span>
                          </div>
                        </div>

                        <div className={cssModuleClasses['item__info']}>
                          <div className={cssModuleClasses['info__icon']}>
                            <FontAwesomeIcon icon={faPhone} />
                          </div>
                          <div className={cssModuleClasses['info__text']} title={item.phone?.trim()}>
                            <span>{item.phone?.trim() || t('text_unknown')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      <ModalAddMember open={isModalAddMemberOpen.value} onCancel={isModalAddMemberOpen.setFalse} />

      <ModalConfirmDeleteMember
        open={isModalConfirmDeleteOpen.value}
        onCancel={handleCancelModal}
        recordMember={recordMember}
      />
    </>
  );
};

export default SharedAccountTab;
