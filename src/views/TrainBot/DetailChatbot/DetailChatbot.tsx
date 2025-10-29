/* eslint-disable @typescript-eslint/no-explicit-any */
import type { FC } from 'react';

import type { GetAllChatBotResponse } from '@/types/api/chat';

import { MinusCircleOutlined } from '@ant-design/icons';
import { faFileAlt, faFileImport, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Button,
  Col,
  Form,
  Input,
  Popconfirm,
  Row,
  Segmented,
  Spin,
  Table,
  Upload,
  UploadFile,
  UploadProps,
  notification,
} from 'antd';
import { clsx } from 'clsx';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useBoolean } from 'usehooks-ts';

import { botSelector } from '@/api/bot';
import { chatSelector, deleteUploadFile, resetResponseTrainBot, trainChatBot, uploadLinkWebsite } from '@/api/chat';
import { TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_03 } from '@/config/constants';
import { TranitbotStatus } from '@/config/enum/chatbot-ai';
import { useAppDispatch, useAppSelector } from '@/hooks';

import ChatBotBox from '../ChatBotBox/ChatBotBox';
import ImportFile from '../Icon/import-file';
import ImportLink from '../Icon/import-link';
import ImportWeb from '../Icon/import-web';

import { ModalSiteMap } from './ModalSiteMap';

import styles from './DetailChatbot.module.scss';

const DetailChatbot: FC<{ recorDataChatBot: GetAllChatBotResponse; selectedTab: string }> = ({
  recorDataChatBot,
  selectedTab,
}) => {
  const translation = useTranslations('TrainBot');
  const formDataUpload = useRef<FormData>(null);

  const dispatch = useAppDispatch();
  const { responseUpdateStore } = useAppSelector(botSelector);
  const {
    responseGetDetailChatBot,
    responseTrainChatBot,
    pendingTrainBot,
    pendingDeleteUploadFile,
    pendingUploadLink,
    // responseDetailBot,
  } = useAppSelector(chatSelector);

  const [form] = Form.useForm();

  const isModalOpen = useBoolean(false);

  const [listFileData, setListFileData] = useState<UploadFile>();
  const [keyTabSegmentex, setKeyTabSegmentex] = useState<string>('import-file');
  const [isShowLink, setShowLink] = useState<boolean>(false);
  // const [iframeUrl, setIframeUrl] = useState<string | undefined>(undefined);
  // const isSetIframeUrl = useRef<boolean>(false);
  // const firstEndpointRef = useRef<string | null>(null);

  const handleDeleteUploadFile = (id: number): void => {
    dispatch(deleteUploadFile({ id }));
  };

  // const handleModalEditFile = (idFile: number) => {
  //   setRecordIdFile(idFile);
  //   isModalOpen.setTrue();
  // };

  const handleTrainBot = () => {
    dispatch(resetResponseTrainBot(undefined));
    if (listFileData && recorDataChatBot) {
      if (!formDataUpload.current) {
        formDataUpload.current = new FormData();
      }
      formDataUpload.current?.set('file', listFileData.originFileObj as unknown as Blob);

      if (formDataUpload.current) {
        dispatch(trainChatBot({ code: recorDataChatBot?.code, payload: formDataUpload.current }));
      }
    }
  };

  const handleSubmitLink = () => {
    const dataLink: string[] = [];
    form
      .validateFields()
      .then(() => {
        const dataLinkUrl = form.getFieldValue('urls');
        dataLinkUrl.forEach((item: any) => {
          dataLink.push(item.name);
        });
        if (recorDataChatBot) {
          dispatch(uploadLinkWebsite({ code: recorDataChatBot.code, urls: dataLink }));
          setShowLink(false);
          form.resetFields();
        }
      })
      .catch(() => {});
  };

  const props: UploadProps = {
    name: 'file',
    multiple: false,
    fileList: listFileData ? [listFileData] : [],
    onChange(info) {
      if (['docx', 'doc', 'pdf', 'csv', 'json'].includes(info.file.name.split('.').pop()!)) {
        setListFileData(info.file);
      } else {
        notification.warning({
          message: translation('detail_bot_text_17'),
          description: translation('detail_bot_text_18'),
          duration: 9,
          placement: 'topRight',
        });
      }
    },
  };

  const convertTranitbotStatusFromValueToText = (key: number): string => {
    switch (key) {
      case TranitbotStatus.PROCESSING:
        return translation('detail_bot_text_19');

      case TranitbotStatus.TRAINED:
        return translation('detail_bot_text_20');

      case TranitbotStatus.ERROR:
        return translation('detail_bot_text_21');

      default:
        return '';
    }
  };

  useEffect(() => {
    if (responseTrainChatBot) {
      setListFileData(undefined);
    }
  }, [responseTrainChatBot]);

  useEffect(() => {
    isModalOpen.setFalse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseUpdateStore]);

  // useEffect(() => {
  //   if (resGetDetailWorkflow && !isSetIframeUrl.current) {
  //     setIframeUrl(`${NEXT_PUBLIC_LINK_WORKFLOW}/signin?fid=${resGetDetailWorkflow.code}`);
  //     isSetIframeUrl.current = true;
  //   }
  // }, [resGetDetailWorkflow, isSetIframeUrl.current]);

  return (
    <div className="h-full">
      {/* {responseDetailBot && responseDetailBot.type === BotType.BOT_WORKFLOW && resGetDetailWorkflow ? (
        <>
          <div>{iframeUrl && <iframe src={iframeUrl} />}</div>
          <ChatBotBox recorDataChatBot={recorDataChatBot} selectedTab={selectedTab} />
        </>
      ) : ( */}
      <Row className="m-1 h-full">
        <Col span={18} xs={24} sm={24} md={24} lg={18} className={styles.leftPageUpload}>
          <div className="md:w-[90%] w-full px-2 md:px-5 pb-5]">
            <div className={`${styles.desUpload} text-[#343541]`}>
              <span>{translation('detail_bot_text_1')}</span>
            </div>
            <Row justify="center" className={`${styles.boxUpload} p-2`}>
              <Col className="mb-3 overflow-auto" span={18} lg={22} xxl={18} xs={23}>
                <Segmented
                  onChange={(value) => setKeyTabSegmentex(String(value))}
                  options={[
                    {
                      label: (
                        <div className={styles.buttonSegmented}>
                          <div>
                            <ImportFile />
                          </div>
                          <div className={styles.buttonSegmentedText}>
                            <span>{translation('detail_bot_text_2')}</span>
                          </div>
                        </div>
                      ),
                      value: 'import-file',
                    },
                    {
                      label: (
                        <div className={styles.buttonSegmented}>
                          <div>
                            <ImportLink />
                          </div>
                          <div className={styles.buttonSegmentedText}>
                            <span>{translation('detail_bot_text_3')}</span>
                          </div>
                        </div>
                      ),
                      value: 'import-link',
                    },
                    {
                      label: (
                        <div className={styles.buttonSegmented}>
                          <div>
                            <ImportWeb />
                          </div>
                          <div className={styles.buttonSegmentedText}>Thêm Sitemap</div>
                        </div>
                      ),
                      value: 'import-web',
                    },
                  ]}
                  size="small"
                />
              </Col>
              {keyTabSegmentex === 'import-file' ? (
                <Col className="w-full h-full">
                  <Upload.Dragger
                    {...props}
                    itemRender={(_, file) => (
                      <div className="mb-1 mt-4 flex justify-between items-center">
                        <div className={styles.textUploadFile}>
                          <FontAwesomeIcon icon={faFileAlt} />
                          <span className="ml-3">{file.name}</span>
                        </div>
                        <div onClick={() => setListFileData(undefined)} className="cursor-pointer z-[99]">
                          <FontAwesomeIcon icon={faTrashAlt} />
                        </div>
                      </div>
                    )}
                  >
                    <FontAwesomeIcon icon={faFileImport} className="text-4xl mb-4" />
                    <p className="ant-upload-text">{translation('detail_bot_text_4')}</p>
                    <p className="ant-upload-hint">{translation('detail_bot_text_5')}</p>
                  </Upload.Dragger>
                </Col>
              ) : keyTabSegmentex === 'import-link' ? (
                <Col className="w-full h-full" span={18} lg={22} xxl={18} xs={23}>
                  <div className={`${styles.boxInput} p-4 rounded-3xl shadow`}>
                    <div className="text-gray-7 text-xs font-medium pb-2">{translation('detail_bot_text_6')}</div>
                    <Form className="w-100" form={form}>
                      <Form.List name="urls">
                        {(fields, { add, remove }) => (
                          <>
                            {fields.map(({ key, name, ...restField }) => (
                              <div className="flex items-center mb-2 w-100 gap-1" key={key}>
                                <Form.Item
                                  {...restField}
                                  name={[name, 'name']}
                                  className="mb-0 w-full"
                                  rules={[
                                    { required: true, message: translation('detail_bot_text_7') },
                                    {
                                      type: 'url',
                                      warningOnly: true,
                                      message: translation('detail_bot_text_8'),
                                    },
                                  ]}
                                >
                                  <Input
                                    placeholder={translation('detail_bot_text_9')}
                                    className="px-3 py-2 rounded-lg me-2"
                                  />
                                </Form.Item>
                                <MinusCircleOutlined
                                  onClick={() => {
                                    if (form.getFieldValue('urls').length <= 1) {
                                      setShowLink(false);
                                    }
                                    remove(name);
                                  }}
                                />
                              </div>
                            ))}
                            <Form.Item>
                              <Button
                                type="dashed"
                                onClick={() => {
                                  setShowLink(true);
                                  add();
                                }}
                                block
                                className="justify-center"
                                style={{ display: 'flex' }}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth="1.5"
                                  stroke="currentColor"
                                  aria-hidden="true"
                                  className="h-5 w-5"
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15"></path>
                                </svg>
                              </Button>
                            </Form.Item>
                          </>
                        )}
                      </Form.List>
                    </Form>
                  </div>
                </Col>
              ) : (
                <Col className="w-full h-full" span={18} lg={22} xxl={18} xs={23}>
                  <ModalSiteMap recorDataChatBot={recorDataChatBot} />
                </Col>
              )}
            </Row>
            <div className="my-3 flex justify-center">
              <Button
                disabled={isShowLink ? false : !!!listFileData}
                className={styles.buttonUpload}
                onClick={keyTabSegmentex === 'import-file' ? handleTrainBot : handleSubmitLink}
                loading={keyTabSegmentex === 'import-file' ? pendingTrainBot : pendingUploadLink}
              >
                {translation('detail_bot_text_10')}
              </Button>
            </div>
            <div className="flex items-center">
              <div className={styles.buttonFilterSelect}>
                <span>File</span>
              </div>
            </div>
            <div className={`${styles.tableDataFile} my-5 mx-2`}>
              <Table
                bordered
                pagination={false}
                scroll={{ x: 1000 }}
                dataSource={responseGetDetailChatBot}
                rowKey={({ id }) => id}
                columns={[
                  {
                    title: translation('detail_bot_text_11'),
                    render: (_, { nameFile }) =>
                      nameFile.replace(/\.pdf$/, '').substring(nameFile.replace(/\.pdf$/, '').indexOf('.') + 1),
                  },
                  {
                    title: translation('detail_bot_text_12'),
                    render: (_, { type, nameFile }) =>
                      type === 2 ? 'web' : `${nameFile.split('.')[nameFile.split('.').length - 1]}`,
                  },
                  {
                    title: translation('detail_bot_text_13'),
                    render: (_, { status }) => (
                      <div
                        className={clsx(
                          status === TranitbotStatus.TRAINED
                            ? 'text-green-400'
                            : status === TranitbotStatus.PROCESSING
                            ? 'text-[#F59E0B]'
                            : 'text-[#DC2626]',
                        )}
                      >
                        {convertTranitbotStatusFromValueToText(status)}
                      </div>
                    ),
                  },
                  {
                    title: translation('detail_bot_text_14'),
                    render: (_, { createdAt }) => dayjs(createdAt).format(TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_03),
                  },
                  {
                    title: translation('detail_bot_text_15'),
                    render: (_, { id }) =>
                      pendingDeleteUploadFile ? (
                        <div className="w-full h-full flex items-center">
                          <Spin />
                        </div>
                      ) : (
                        <Popconfirm
                          title="Bạn có muốn xoá file này không?"
                          onConfirm={() => handleDeleteUploadFile(id)}
                          okText="Đồng ý"
                          cancelText="Huỷ"
                        >
                          <div className="cursor-pointer items-center flex justify-start text-center">
                            <FontAwesomeIcon icon={faTrashAlt} className="text-red-600" />
                          </div>
                        </Popconfirm>
                      ),
                  },
                ]}
              />
            </div>
          </div>
        </Col>
        <Col span={6}>
          <ChatBotBox recorDataChatBot={recorDataChatBot} selectedTab={selectedTab} />
        </Col>
      </Row>
      {/* )} */}

      {/* <ModalEditFile idFile={recordIdFile} isOpen={isModalOpen.value} onCancel={isModalOpen.setFalse} /> */}
    </div>
  );
};
export default DetailChatbot;
