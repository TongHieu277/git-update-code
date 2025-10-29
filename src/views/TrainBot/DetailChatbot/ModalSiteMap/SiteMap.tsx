'use client';

import type { TableRowSelection } from 'antd/es/table/interface';
import type { ChangeEvent, FC, Key } from 'react';

import type { AllSiteMap, GetAllChatBotResponse } from '@/types/api/chat';

import { Button, Input, Modal, Table, message } from 'antd';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { chatSelector, getAllSiteMap, resetDataAllSiteMap, uploadLinkWebsite } from '@/api/chat';
import { PAGINATION_TABLE_CONFIG } from '@/config/constants';
import { useAppDispatch, useAppSelector, useResize } from '@/hooks';
import { Link } from '@/i18n/routing';

import styles from '../DetailChatbot.module.scss';

const SiteMap: FC<{ recorDataChatBot?: GetAllChatBotResponse }> = ({ recorDataChatBot }) => {
  const translation = useTranslations('TrainBot');

  const dispatch = useAppDispatch();

  const { pendingUploadLink, responseAllSiteMap, responseUploadLink, pendingAllSiteMap } = useAppSelector(chatSelector);
  const { screenWidth } = useResize();

  const [valueSitemap, setValueSitemap] = useState<string>('');
  const [isShowSite, setIsShowSite] = useState<boolean>(false);

  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>();

  const urlPatternValidation = (url: string): boolean => {
    const regex = new RegExp('(https?://)?([\\da-z.-]+)\\.([a-z.]{2,6})[/\\w .-]*/?');
    return regex.test(url);
  };

  const handleValueSiteMap = (event: ChangeEvent<HTMLInputElement>) => {
    setValueSitemap(event.target.value.trim());
  };

  const handleClickSiteMap = (): void => {
    const isValid = urlPatternValidation(valueSitemap);
    if (isValid) {
      dispatch(getAllSiteMap({ url: valueSitemap.trim() }));
    } else {
      message.error(translation('detail_bot_text_8'));
    }
  };

  const handleCancel = () => {
    dispatch(resetDataAllSiteMap());
    setSelectedRowKeys([]);
    // setCurrentPage(1);
    setIsShowSite(false);
  };

  const handleSubmit = () => {
    if (recorDataChatBot && selectedRowKeys && selectedRowKeys?.length > 0) {
      dispatch(uploadLinkWebsite({ code: recorDataChatBot.code, urls: selectedRowKeys as string[] }));
    }
  };

  const handleChangeSelectedRow = (selectedRowKeys: Key[]) => {
    setSelectedRowKeys(selectedRowKeys);
  };

  const rowSelection: TableRowSelection<AllSiteMap> = {
    selectedRowKeys,
    onChange: handleChangeSelectedRow,
    selections: [
      {
        key: 'select-add',
        text: 'Chọn tất cả dữ liệu',
        onSelect: () => {
          if (responseAllSiteMap && responseAllSiteMap.data) {
            setSelectedRowKeys(
              responseAllSiteMap.data.reduce(
                (prevValue, currentValue) => [...prevValue, currentValue.url],
                [] as string[],
              ),
            );
          }
        },
      },
      {
        key: 'select-remove',
        text: 'Xoá tất cả dữ liệu',
        onSelect: () => {
          setSelectedRowKeys([]);
        },
      },
    ],
  };

  useEffect(() => {
    if (responseAllSiteMap && responseAllSiteMap.data) {
      setIsShowSite(true);
      setValueSitemap('');
      // form.setFieldValue('urls', undefined);
    }
  }, [responseAllSiteMap]);

  useEffect(() => {
    if (responseUploadLink) {
      handleCancel();
      setSelectedRowKeys([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseUploadLink]);

  return (
    <>
      <div className={`${styles.boxInput} p-4 rounded-3xl shadow`}>
        <div className="text-gray-7 text-xs font-medium pb-2">{translation('detail_bot_text_6')}</div>
        <div className="flex items-center mb-2 sm:flex-col">
          <Input
            onChange={handleValueSiteMap}
            value={valueSitemap}
            placeholder={translation('detail_bot_text_9')}
            className="px-3 py-2 rounded-lg me-2"
          />
          <Button type="primary" className="mt-3" onClick={handleClickSiteMap} loading={pendingAllSiteMap} style={{
                    background: 'linear-gradient(90deg, #019d8a 0%, #0576cb 100%)',

          }}>
            {translation('detail_bot_text_22')}
          </Button>
        </div>
      </div>
      {isShowSite && (
        <Modal open={isShowSite} footer={null} onCancel={handleCancel} className={styles.modalList}>
          <Table
            dataSource={responseAllSiteMap?.data}
            rowKey={({ url }) => url}
            pagination={{
              ...PAGINATION_TABLE_CONFIG,
              total: responseAllSiteMap?.data?.length,
              pageSize: 5,
            }}
            rowSelection={rowSelection}
            className="table_data"
            columns={[
              {
                title: translation('detail_bot_text_23'),
                align: 'left',
                dataIndex: 'url',
                render: (url: string) => (
                  <Link href={url} target="_blank">{`${
                    url.length > 100 ? (screenWidth > 576 ? `${url.slice(0, 50)}...` : `${url.slice(0, 30)}...`) : url
                  }`}</Link>
                ),
              },
            ]}
          />
          <div className="text-end">
            <Button onClick={handleSubmit} type="primary" loading={pendingUploadLink}>
              {translation('detail_bot_text_10')}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
};

export default SiteMap;
