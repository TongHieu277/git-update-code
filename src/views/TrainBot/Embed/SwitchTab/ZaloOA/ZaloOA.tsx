import { authSelector } from '@/api/auth';
import LogoZalo from '@/assets/images/zalo-icon.png';
import { PackageType } from '@/config/enum';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { GetAllChatBotResponse } from '@/types/api/chat';
import { Button, Popconfirm, Table } from 'antd';
import dayjs from 'dayjs';
import Image from 'next/image';
import { FC, useEffect } from 'react';

import { botSelector, getDeleteZalo, getUserInforZalo } from '@/api/bot';
import { chatSelector, getUrlLoginZalo, resetResponseGetUrlLoginZalo } from '@/api/chat';
import { useTranslations } from 'next-intl';
import styles from '../styles.module.scss';

const ZaloOA: FC<{ recorDataChatBot: GetAllChatBotResponse }> = ({ recorDataChatBot }) => {
  const translation = useTranslations('TrainBot');
  const dispatch = useAppDispatch();
  const { authInformation } = useAppSelector(authSelector);
  const { responseGetUrlLoginZalo } = useAppSelector(chatSelector);
  const { responseGetUserInforZalo, responseGetDeleteZalo } = useAppSelector(botSelector);

  const handleDeleteZalo = (id: number) => {
    dispatch(getDeleteZalo({ id }));
  };

  const handleConnectZalo = (): void => {
    if (recorDataChatBot && recorDataChatBot.code) {
      dispatch(
        getUrlLoginZalo({
          botKey: recorDataChatBot?.code?.toString(),
        }),
      );
    }
  };

  useEffect(() => {
    if (responseGetUrlLoginZalo && responseGetUrlLoginZalo.url) {
      dispatch(resetResponseGetUrlLoginZalo(undefined));
      window.open(responseGetUrlLoginZalo.url, '_blank', 'noopener,noreferrer');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseGetUrlLoginZalo]);

  useEffect(() => {
    if (responseGetDeleteZalo) {
      dispatch(getUserInforZalo({ botId: recorDataChatBot.id }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseGetDeleteZalo]);

  return (
    <div>
      {authInformation?.packageId === PackageType.PACKAGE_FREE ||
      authInformation?.packageId === PackageType.PACKAGE_PLUS ||
      authInformation?.packageId === PackageType.PACKAGE_PRO ||
      dayjs(authInformation?.expirationDate).isBefore(dayjs()) ? (
        <div className="text-center mt-10 pt-10">{translation('embed_text_22')}</div>
      ) : (
        <div>
          <div className="text-center">
            {responseGetUserInforZalo ? (
              <Table
                dataSource={[responseGetUserInforZalo]}
                columns={[
                  // { title: 'Tên Fanpage', dataIndex: 'name' },
                  { title: translation('embed_text_15'), render: (_, { name }) => name ?? 'Zalo OA' },
                  {
                    title: translation('embed_text_16'),
                    render: () => (
                      <Popconfirm
                        onConfirm={() => handleDeleteZalo(responseGetUserInforZalo.id)}
                        title={translation('embed_text_17')}
                      >
                        {translation('embed_text_18')}
                      </Popconfirm>
                    ),
                  },
                ]}
              />
            ) : (
              <div>
                <Button type="primary" className="text-center" onClick={handleConnectZalo}>
                  <div className="flex items-center">
                    <div className="mr-3 flex">
                      <Image src={LogoZalo} alt="" width={25} height={25} />
                    </div>
                    <div>{translation('embed_text_19')}</div>
                  </div>
                </Button>
              </div>
            )}
          </div>
          <div className={styles.step_user_manual}>
            <div className={styles.step_user_manual__box}>
              <div className={styles.step_user_manual__title}>
                <span>{translation('embed_text_20')}</span>
              </div>
              <ol className={styles.user_manual__list}>
                <li className={styles.user_manual__item}>{translation('embed_text_21')}</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ZaloOA;
