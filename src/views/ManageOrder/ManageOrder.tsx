import {
  PAGE_SIZE_TABLE,
  TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH,
  TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_01,
  TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04,
} from '@/config/constants';
import { PAGINATION_TABLE_CONFIG } from '@/config/table';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { useEffect, useRef, useState, type ChangeEvent, type FC } from 'react';

import { sendLicense } from '@/api/activeAccount';
import { exportOrder, getAllOrder, getLicenseKey, orderSelector, resetResponseGetLicense } from '@/api/order';
import {
  PackageType,
  StatusOrder,
  convertBlockStatusOrder,
  convertOrderPackageTypeLicense,
  convertPackageTypeToName,
  convertStatusOrderFromValueToText,
} from '@/config/enum';
import { GetAllOrder, QueryOrderParams } from '@/types/api/agency-order';
import { cleanFormData, formatNumber, generateRowClassNameTable, generateUUID } from '@/utils';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Button,
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  SelectProps,
  Table,
  TablePaginationConfig,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useDebounceCallback } from 'usehooks-ts';
import styles from './ManageOrder.module.scss';

const ManageOrder: FC = () => {
  const { pending, responseAllOrder, responseLicenseKey } = useAppSelector(orderSelector);
  const translation = useTranslations('Information');
  const [formSearch] = Form.useForm();

  const dispatch = useAppDispatch();
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false);
  const [userId, setUserId] = useState<number>();
  const [valueKey, setValueKey] = useState<string>();

  const currentPage = useRef<number>(0);

  const debounceSearchOrder = useDebounceCallback(() => {
    handleGetOrderList();
  }, 600);

  const getValuesForm = (): QueryOrderParams => {
    return {
      ...cleanFormData(formSearch.getFieldsValue()),
      page: currentPage.current,
      startTime: formSearch.getFieldValue('date')
        ? dayjs(formSearch.getFieldValue('date')[0]).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04)
        : dayjs('2024-01-01').format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04),
      endTime: formSearch.getFieldValue('date')
        ? dayjs(formSearch.getFieldValue('date')[1]).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04)
        : dayjs().format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_04),
    };
  };

  const handleGetOrderList = () => {
    dispatch(getAllOrder(getValuesForm()));
  };

  const handleValuesChange = () => {
    debounceSearchOrder();
  };

  const handleChangePagination = ({ current }: TablePaginationConfig) => {
    currentPage.current = Number(current) - 1;
    handleGetOrderList();
  };

  const handleGetLicenseKey = (idOrder: number, userId: number) => {
    dispatch(getLicenseKey({ orderId: idOrder }));
    setUserId(userId);
  };

  const handleCancel = () => {
    setIsOpenModal(false);
    dispatch(resetResponseGetLicense());
  };

  const handleSendLicense = (key: string) => {
    dispatch(
      sendLicense({
        payload: {
          license: key.trim(),
          deviceKey: generateUUID(),
          userId: userId,
        },
      }),
    )
      .unwrap()
      .then((data) => {
        if (data) {
          debounceSearchOrder();
        }
      });
  };

  const handleChangeValueKey = (value: ChangeEvent<HTMLInputElement>) => {
    setValueKey(value.target.value.trim());
  };

  const handleExport = () => {
    dispatch(exportOrder(getValuesForm()));
  };

  useEffectOnce((): void => {
    handleGetOrderList();
  });

  useEffect(() => {
    if (responseLicenseKey) {
      setIsOpenModal(true);
      setValueKey(responseLicenseKey?.licenseKey);
    }
  }, [responseLicenseKey]);

  return (
    <div className={`h-full text-white relative overflow-hidden flex-1`}>
      {/* <NavbarMobile onOpen={() => {}} text={'Danh sách đơn hàng'} icon={<div></div>} /> */}
      <div className={`w-full h-full relative text-[#343541] ${styles.informationUser} overflow-hidden`}>
        <div className="flex h-full flex-col">
          <div>
            <Typography.Title level={3}>{translation('information_text_44')}</Typography.Title>

            <Form
              form={formSearch}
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
                      // defaultValue={[dayjs('2024-01-01'), dayjs()]}
                      allowClear={false}
                      className="w-full"
                      format={TYPE_FORMAT_DATE_ASIA_HO_CHI_MINH}
                    />
                  </Form.Item>

                  <Form.Item className="w-1/5" name="status">
                    <Select
                      placeholder={translation('information_text_46')}
                      allowClear
                      options={Object.values(StatusOrder).reduce(
                        (acc, value) =>
                          typeof value === 'number'
                            ? [
                                ...acc!,
                                {
                                  label: convertStatusOrderFromValueToText(value),
                                  value: value,
                                },
                              ]
                            : acc,
                        [] as SelectProps['options'],
                      )}
                    />
                  </Form.Item>

                  <Form.Item className="w-1/5" name="packageId">
                    <Select
                      placeholder={translation('information_text_45')}
                      allowClear
                      options={Object.values(PackageType).reduce(
                        (acc, value) =>
                          typeof value === 'number' && value !== PackageType.PACKAGE_PLUS
                            ? [
                                ...acc!,
                                {
                                  label: convertPackageTypeToName(value),
                                  value: value,
                                },
                              ]
                            : acc,
                        [] as SelectProps['options'],
                      )}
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
              dataSource={responseAllOrder?.items}
              rowKey={({ id }) => id}
              pagination={{
                ...PAGINATION_TABLE_CONFIG,
                total: responseAllOrder?.total,
              }}
              className="table_data"
              columns={[
                {
                  title: `${translation('information_text_40')}`,
                  align: 'center',
                  fixed: 'left',
                  width: 100,

                  render: (_, __, index) => index + 1 + currentPage.current * PAGE_SIZE_TABLE,
                },
                {
                  title: `${translation('information_text_39')}`,
                  dataIndex: 'code',
                  align: 'center',
                  width: 100,
                  render: (code: string) => code,
                },
                {
                  title: `${translation('information_text_50')}`,
                  dataIndex: 'name',
                  align: 'center',
                  width: 150,
                  render: (name: string) => name,
                },
                {
                  title: 'Email',
                  dataIndex: 'email',
                  align: 'center',
                  width: 140,
                  render: (email: string) => email,
                },
                {
                  title: `${translation('information_text_6')}`,
                  dataIndex: 'phone',
                  align: 'center',
                  width: 120,
                  render: (phone: string) => phone,
                },
                {
                  title: `${translation('information_text_13')}`,
                  align: 'center',
                  width: 100,
                  dataIndex: 'licenseType',
                  render: (licenseType: number) => convertOrderPackageTypeLicense(licenseType),
                },
                {
                  align: 'center',
                  width: 170,
                  render: (record: GetAllOrder) => (
                    <Button
                      type="primary"
                      className={styles.button_input_code}
                      disabled={record.status === StatusOrder.PAID}
                      onClick={() => handleGetLicenseKey(record.id, record.userId)}
                    >
                      {translation('information_text_52')}
                    </Button>
                  ),
                },
                {
                  title: `${translation('information_text_15')}`,
                  dataIndex: 'status',
                  align: 'center',
                  width: 100,
                  render: (status: number) => (
                    <div
                      style={{
                        color:
                          status === StatusOrder.UNPAID
                            ? '#FFD700'
                            : status === StatusOrder.PAID
                            ? '#3CB371'
                            : '#FF0000',
                      }}
                    >
                      {convertStatusOrderFromValueToText(status)}
                    </div>
                  ),
                },
                {
                  title: `${translation('information_text_47')}`,
                  align: 'center',
                  width: 150,
                  render: (record: GetAllOrder) => (
                    <div>
                      <div>{record.namePackage}</div>
                      <div>{`${formatNumber(record.price) ?? 0} VND`}</div>
                    </div>
                  ),
                },
                {
                  title: `${translation('information_text_48')}`,
                  dataIndex: 'amount',
                  align: 'center',
                  width: 150,
                  render: (amount: number) => <>{formatNumber(amount ?? 0)} VND</>,
                },
                {
                  title: `${translation('information_text_51')}`,
                  dataIndex: 'address',
                  align: 'center',
                  width: 150,
                  render: (address: string) => address,
                },

                {
                  title: `${translation('information_text_37')}`,
                  dataIndex: 'createdAt',
                  align: 'center',
                  width: 100,
                  render: (createAt: string) => dayjs(createAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_01),
                },
                {
                  title: `${translation('information_text_49')}`,
                  align: 'center',
                  dataIndex: 'block',
                  fixed: 'right',
                  render: (block: number) => convertBlockStatusOrder(block),
                },
              ]}
              scroll={{ x: 1700 }}
              onChange={handleChangePagination}
              size="small"
              rowClassName={generateRowClassNameTable}
            />
          </div>
        </div>
      </div>
      {isOpenModal && (
        <Modal
          title={translation('information_text_53')}
          open={isOpenModal}
          footer={null}
          onCancel={handleCancel}
          className={styles.modal_license}
        >
          <div className={styles.licenseOrder}>
            <Input value={valueKey} onChange={handleChangeValueKey} />
            <button
              className={styles.button_input_code}
              id="button_active_key"
              onClick={() => handleSendLicense(String(valueKey))}
            >
              {translation('information_text_52')}
            </button>
          </div>
          <div className="text-end mt-3">
            <Button className={styles.button_cancel} onClick={handleCancel}>
              {translation('information_text_54')}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ManageOrder;
