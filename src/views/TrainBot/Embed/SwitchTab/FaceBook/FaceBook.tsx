import { authSelector } from '@/api/auth';
import {
  botSelector,
  getDeleteFacebook,
  getPageFacebookForBot,
  getPagesFacebook,
  setPageFacebookForBot,
} from '@/api/bot';
import LogoFaceBook from '@/assets/images/facebook_5968764.png';
import { PackageType } from '@/config/enum';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { faRedo } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Modal, Popconfirm, Table } from 'antd';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';

import { chatSelector, getUrlLoginFaceBook, resetResponseGetUrlLoginFaceBook } from '@/api/chat';
import { Daum } from '@/types/api/bot';
import { GetAllChatBotResponse } from '@/types/api/chat';
import Image from 'next/image';
import { FC, useEffect } from 'react';
import { useBoolean } from 'usehooks-ts';
import styles from '../styles.module.scss';

const FaceBook: FC<{ recorDataChatBot: GetAllChatBotResponse }> = ({ recorDataChatBot }) => {
  const translation = useTranslations('TrainBot');

  const dispatch = useAppDispatch();

  const { responseGetUrlLoginFaceBoook } = useAppSelector(chatSelector);
  const {
    responseGetUserInforFacebook,
    responseGetPageFacebookForBot,
    responseGetPagesFacebook,
    responseGetDeleteFacebook,
    responseSetPageFacebookForBot,
  } = useAppSelector(botSelector);
  const { authInformation } = useAppSelector(authSelector);

  const isModal = useBoolean(false);

  const handleOpenModal = () => {
    isModal.setTrue();
    dispatch(getPagesFacebook());
  };

  const handleConnectFaceBook = (): void => {
    if (recorDataChatBot && recorDataChatBot.code) {
      dispatch(
        getUrlLoginFaceBook({
          botKey: recorDataChatBot?.code?.toString(),
        }),
      );
    }
  };

  const handleConnectFacebookPage = (data: Daum): void => {
    if (recorDataChatBot && recorDataChatBot.code) {
      dispatch(
        setPageFacebookForBot({
          pageId: data.id,
          name: data.name,
          accessToken: data.access_token,
          botId: recorDataChatBot.id,
        }),
      );
    }
  };

  const handleDeleteFacebook = (id: number) => {
    dispatch(getDeleteFacebook({ id }));
  };

  useEffect(() => {
    if (responseGetDeleteFacebook || responseSetPageFacebookForBot) {
      isModal.setFalse();
      dispatch(getPageFacebookForBot({ botId: recorDataChatBot.id }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseGetDeleteFacebook, responseSetPageFacebookForBot]);

  useEffect(() => {
    if (responseGetUrlLoginFaceBoook && responseGetUrlLoginFaceBoook.url) {
      dispatch(resetResponseGetUrlLoginFaceBook(undefined));
      window.open(responseGetUrlLoginFaceBoook.url, '_blank', 'noopener,noreferrer');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseGetUrlLoginFaceBoook]);

  return (
    <>
      {authInformation?.packageId === PackageType.PACKAGE_FREE ||
      authInformation?.packageId === PackageType.PACKAGE_PRO ||
      authInformation?.packageId === PackageType.PACKAGE_PLUS ||
      dayjs(authInformation?.expirationDate).isBefore(dayjs()) ? (
        <div className="text-center mt-10 pt-10">{translation('embed_text_14')}</div>
      ) : (
        <div>
          <div className="text-center">
            {responseGetUserInforFacebook ? (
              <>
                <div className="p-4 pt-0">
                  <div>
                    <div className="flex items-center">
                      <div className="font-medium text-base">
                        <span>
                          {translation('embed_text_4')}: {responseGetUserInforFacebook.name}
                        </span>
                      </div>
                      <div className="ml-2">
                        <Button onClick={handleConnectFaceBook}>
                          <FontAwesomeIcon icon={faRedo} />
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div>
                    <Button onClick={handleOpenModal}>{translation('embed_text_5')}</Button>
                  </div>
                </div>
                <Table
                  dataSource={responseGetPageFacebookForBot}
                  columns={[
                    { title: translation('embed_text_6'), dataIndex: 'name' },
                    {
                      title: translation('embed_text_7'),
                      dataIndex: 'pageId',
                      render: (data) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={`https://graph.facebook.com/v18.0/${data}/picture?type=large`}
                          alt=""
                          width={30}
                          height={30}
                        />
                      ),
                    },
                    {
                      title: translation('embed_text_8'),
                      render: (data) => (
                        <Popconfirm
                          onConfirm={() => handleDeleteFacebook(data.id)}
                          title={translation('embed_text_23')}
                        >
                          <Button>{translation('embed_text_18')}</Button>
                        </Popconfirm>
                      ),
                    },
                  ]}
                />
                <Modal open={isModal.value} onCancel={isModal.setFalse} title={translation('embed_text_24')}>
                  {responseGetPagesFacebook && responseGetPagesFacebook.data && (
                    <Table
                      dataSource={responseGetPagesFacebook?.data}
                      columns={[
                        { title: translation('embed_text_9'), dataIndex: 'name' },
                        {
                          title: translation('embed_text_10'),
                          width: 100,
                          render: (_, record) => (
                            <Button onClick={() => handleConnectFacebookPage(record)}>
                              {translation('embed_text_5')}
                            </Button>
                          ),
                        },
                      ]}
                    />
                  )}
                </Modal>
              </>
            ) : (
              <Button type="primary" className="text-center" onClick={handleConnectFaceBook}>
                <div className="flex items-center">
                  <div className="mr-3 flex">
                    <Image src={LogoFaceBook} alt="" width={25} height={25} />
                  </div>
                  <div>{translation('embed_text_11')}</div>
                </div>
              </Button>
            )}
          </div>
          <div className={styles.step_user_manual}>
            <div className={styles.step_user_manual__box}>
              <div className={styles.step_user_manual__title}>
                <span>{translation('embed_text_12')}</span>
              </div>
              <ol className={styles.user_manual__list}>
                <li className={styles.user_manual__item}>{translation('embed_text_13')}</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FaceBook;
