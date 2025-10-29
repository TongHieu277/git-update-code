import { botSelector } from '@/api/bot';
import { addNewBots, chatSelector } from '@/api/chat';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useResize } from '@/hooks';
import { ModalDefaultProps } from '@/types/components';
import { Button, Form, Input, Modal } from 'antd';
import { useTranslations } from 'next-intl';
import { useRouter } from 'nextjs-toploader/app';
import { FC, useEffect } from 'react';

const ModalAddBot: FC<ModalDefaultProps> = ({ isOpen, onCancel, dataCreateBot, type }) => {
  const translation = useTranslations('TrainBot');
  const nextRouter = useRouter();

  const dispatch = useAppDispatch();
  const { pendingUpload } = useAppSelector(chatSelector);
  const { pendingCreateWorkflow } = useAppSelector(botSelector);

  const [formAddBot] = Form.useForm();
  const { screenWidth } = useResize();

  const handleSubmitForm = () => {
    formAddBot.validateFields().then((values) => {
      if (dataCreateBot) {
        dispatch(
          addNewBots({
            ...values,
            type,
          }),
        )
          .unwrap()
          .then(({ data }) => {
            if (data && data.id) {
              nextRouter.push(`${PRIVATE_ROUTERS.CHAT_BOT_AI.INDEX}/${data.code}?t='KEY_DETAIL'&botId=${data.id}`);
            }
          });
      } else {
        dispatch(
          addNewBots({
            ...values,
            type,
          }),
        )
          .unwrap()
          .then(() => {
            onCancel();
          });
      }
    });
  };

  useEffect(() => {
    if (!isOpen) {
      formAddBot.resetFields();
    }
  }, [isOpen]);

  // const handleSubmitFormWorkflow = () => {
  //   formAddBot.validateFields().then((values) => {
  //     dispatch(addNewBots({ ...values, type: BotType.BOT_WORKFLOW }))
  //       .unwrap()
  //       .then(({ data }) => {
  //         if (data) {
  //           dispatch(createWorkflow({ chatbotId: data.id, name: data.name, description: data.description }))
  //             .unwrap()
  //             .then(({ data }) => {
  //               if (data) {
  //                 console.log(data);

  //                 window.open(`${NEXT_PUBLIC_LINK_WORKFLOW}/signin?fid=${data.code}`, '_blank');
  //               }
  //             });
  //         }
  //       });
  //   });
  // };

  return (
    <Modal
      title={<div className="text-center mb-5 text-lg">{translation('train_bot_text_4')}</div>}
      open={isOpen}
      onCancel={onCancel}
      width={screenWidth < 576 ? '90%' : '30%'}
      footer={
        <div className="flex gap-3 justify-end">
          <Button
            onClick={handleSubmitForm}
            loading={!dataCreateBot && pendingUpload}
            disabled={(dataCreateBot && pendingUpload) || pendingCreateWorkflow}
            type="primary"
          >
            {translation('train_bot_text_5')}
          </Button>
          {/* {dataCreateBot && (
            <Button
              onClick={handleSubmitFormWorkflow}
              loading={pendingCreateWorkflow}
              disabled={pendingUpload}
              type="primary"
            >
              Chatbot với Workflow
            </Button>
          )} */}
        </div>
      }
    >
      <Form form={formAddBot}>
        <Form.Item
          name="name"
          rules={[
            { required: true, message: translation('form_text_2') },
            {
              max: 30,
              message: translation('form_text_3'),
            },
            {
              whitespace: true,
              message: translation('form_text_4'),
            },
          ]}
        >
          <Input placeholder={translation('form_text_1')} className="h-10" />
        </Form.Item>

        <Form.Item
          name="description"
          rules={[
            { required: true, message: translation('form_text_6') },
            {
              max: 50,
              message: translation('form_text_7'),
            },
            {
              whitespace: true,
              message: translation('form_text_4'),
            },
          ]}
        >
          <Input.TextArea placeholder={translation('form_text_5')} rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ModalAddBot;
