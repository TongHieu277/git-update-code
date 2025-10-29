'use client';

import { useAppDispatch, useAppSelector, useEffectOnce, useResize } from '@/hooks';
import { FC, useEffect, useRef, useState } from 'react';

import {
  PAGE_SIZE_TABLE,
  TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH,
  TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_01,
  TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04,
} from '@/config/constants';
import { PAGINATION_TABLE_CONFIG } from '@/config/table';

import { exportUser, getAllUser, orderSelector, updateNote } from '@/api/order';
import {
  VerifyAccount,
  convertOrderPackageTypeLicense,
  convertRoleTypeUserFromValueToText,
  convertVerifyAccountFromValueToText,
} from '@/config/enum';
import { QueryAllUserParams } from '@/types/api/agency-order';
import { cleanFormData, generateRowClassNameTable } from '@/utils';
import { faPen, faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Col, DatePicker, Form, Input, Modal, Row, Table, TablePaginationConfig, Typography } from 'antd';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useDebounceCallback } from 'usehooks-ts';
import styles from './ManageUser.module.scss';

const ManageUser: FC = () => {
  const [formSearchUser] = Form.useForm();
  const { pending, responseAllUser, responseUpdateNote } = useAppSelector(orderSelector);

  const translation = useTranslations('Information');
  const { screenWidth } = useResize();
  const dispatch = useAppDispatch();
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false);
  const [dataNote, setDataNote] = useState<{ note: string; userId: number } | undefined>(undefined);

  const currentPage = useRef<number>(0);

  const debounceSearchUser = useDebounceCallback(() => {
    handleGetUserList();
  }, 600);

  const getValuesForm = (): QueryAllUserParams => {
    return {
      ...cleanFormData(formSearchUser.getFieldsValue()),
      page: currentPage.current,
      startTime: formSearchUser.getFieldValue('date')
        ? dayjs(formSearchUser.getFieldValue('date')[0]).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04)
        : dayjs('2024-01-01').format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04),
      endTime: formSearchUser.getFieldValue('date')
        ? dayjs(formSearchUser.getFieldValue('date')[1]).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04)
        : dayjs().format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04),
    };
  };

  const handleGetUserList = () => {
    dispatch(getAllUser(getValuesForm()));
  };

  const handleValuesChange = () => {
    debounceSearchUser();
  };

  const openModal = (data: { note: string; userId: number }) => {
    setIsOpenModal(true);
    setDataNote(data);
  };

  const closeModal = () => {
    setIsOpenModal(false);
    setDataNote(undefined);
  };

  const handleChangeNote = (data: { note: string; userId: number }) => {
    setDataNote(data);
  };

  const handleOkNote = () => {
    if (dataNote) {
      dispatch(updateNote(dataNote));
    }
  };

  const handleChangePagination = ({ current }: TablePaginationConfig) => {
    currentPage.current = Number(current) - 1;
    handleGetUserList();
  };

  const handleExport = () => {
    dispatch(exportUser(getValuesForm()));
  };

  useEffect(() => {
    if (responseUpdateNote) {
      handleGetUserList();
      closeModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseUpdateNote]);

  useEffectOnce(() => {
    handleGetUserList();
  });

  return (
    <div className={` text-white relative flex-1 h-full overflow-hidden`}>
      <div className={`w-full flex flex-col h-full overflow-hidden relative text-[#343541] ${styles.informationUser}`}>
        <div>
          <Typography.Title level={3}>{translation('information_text_41')}</Typography.Title>

          <Form
            form={formSearchUser}
            onValuesChange={handleValuesChange}
            initialValues={{ date: [dayjs('2024-01-01'), dayjs()] }}
          >
            <div className="flex justify-between ">
              <div className="flex w-4/5 gap-x-2">
                <Form.Item name="name" className="w-1/4">
                  <Input
                    placeholder={translation('information_text_55')}
                    suffix={<FontAwesomeIcon icon={faSearch} />}
                    allowClear
                  />
                </Form.Item>
                <Form.Item className="w-1/4" name="date">
                  <DatePicker.RangePicker
                    allowClear={false}
                    className="w-full"
                    format={TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH}
                  />
                </Form.Item>
              </div>

              <Button className="button_create me-1" onClick={handleExport}>
                Export
              </Button>
            </div>
          </Form>
        </div>

        <div className="overflow-auto grid grid-cols-1">
          <Table
            bordered
            loading={pending}
            dataSource={responseAllUser?.items}
            rowKey={({ id }) => id}
            pagination={{
              ...PAGINATION_TABLE_CONFIG,
              total: responseAllUser?.total,
            }}
            className="table_data"
            columns={[
              {
                title: `${translation('information_text_40')}`,
                align: 'center',
                fixed: 'left',
                width: screenWidth < 576 ? 25 : 40,
                render: (_, __, index) => index + 1 + currentPage.current * PAGE_SIZE_TABLE,
              },
              {
                title: `${translation('information_text_4')}`,
                dataIndex: 'name',
                align: 'center',
                width: 100,
                render: (name: string) => name,
              },
              {
                title: `${translation('information_text_39')}`,
                dataIndex: 'code',
                align: 'center',
                width: 100,
                render: (code: string) => <div>{code}</div>,
              },
              {
                title: 'Email',
                dataIndex: 'email',
                align: 'center',
                width: 100,
                render: (email: string) => email,
              },
              {
                title: `${translation('information_text_6')}`,
                dataIndex: 'phone',
                align: 'center',
                width: 100,
                render: (phone: number) => phone,
              },
              {
                title: `${translation('information_text_13')}`,
                dataIndex: 'licenseType',
                align: 'center',
                width: 100,
                render: (licenseType: number) => convertOrderPackageTypeLicense(licenseType),
              },
              {
                title: `${translation('information_text_34')}`,
                dataIndex: 'active',
                align: 'center',
                width: 100,
                render: (active: number) => (
                  <div style={{ color: active === VerifyAccount.Authenticated ? 'green' : 'red' }}>
                    {convertVerifyAccountFromValueToText(active)}
                  </div>
                ),
              },
              {
                title: `${translation('information_text_35')}`,
                dataIndex: 'role',
                align: 'center',
                width: 100,
                render: (role: number) => <div>{convertRoleTypeUserFromValueToText(role)}</div>,
              },

              {
                title: `${translation('information_text_36')}`,
                dataIndex: 'expirationDate',
                align: 'center',
                width: 70,
                render: (expirationDate: string) => (
                  <div style={{ color: dayjs().isAfter(expirationDate) ? 'red' : 'green' }}>
                    {Math.floor(dayjs(expirationDate).diff(dayjs(), 'hours') / 24)} {translation('information_text_43')}
                  </div>
                ),
              },
              {
                title: `${translation('information_text_37')}`,
                dataIndex: 'createdAt',
                align: 'center',
                width: 70,
                render: (createAt: string) => dayjs(createAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_01),
              },
              {
                title: `${translation('information_text_38')}`,
                dataIndex: 'note',
                align: 'center',
                fixed: 'right',
                width: 60,
                render: (note: string, record) => (
                  <Row justify="center" align="middle">
                    {note && <Col span={20}>{note} </Col>}
                    <Col
                      className="cursor-pointer mx-1"
                      onClick={() =>
                        openModal({
                          userId: record.id,
                          note,
                        })
                      }
                    >
                      <span>
                        <FontAwesomeIcon icon={faPen} />
                      </span>
                    </Col>
                  </Row>
                ),
              },
            ]}
            scroll={{ x: 1500 }}
            onChange={handleChangePagination}
            size="small"
            rowClassName={generateRowClassNameTable}
          />
        </div>
        <Modal open={isOpenModal} onCancel={closeModal} title={translation('information_text_38')} onOk={handleOkNote}>
          <Input
            value={dataNote?.note}
            onChange={(e) =>
              handleChangeNote({
                userId: Number(dataNote?.userId),
                note: e.target.value,
              })
            }
          />
        </Modal>
      </div>
    </div>
  );
};

export default ManageUser;
