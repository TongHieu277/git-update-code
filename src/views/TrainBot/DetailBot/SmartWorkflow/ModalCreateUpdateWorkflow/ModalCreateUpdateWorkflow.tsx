'use client';

// import type { UploadFile } from 'antd';
import type { FC } from 'react';

import type { ModalCreateUpdateWorkflowProps } from '@/types/components';

import { useTranslations } from 'next-intl';
import { memo } from 'react';

import { Form, Input, Modal } from 'antd';
import Image from 'next/image';

import { chatSelector } from '@/api/chat';
import { createWorkflow } from '@/api/smart-workflow';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { cleanFormData } from '@/utils';

import iconWorkflow from '@/assets/icons/icon-Workflow-v2.jpg';

const ModalCreateUpdateWorkflow: FC<ModalCreateUpdateWorkflowProps> = ({ recordSmartWorkflow, ...props }) => {
  const t = useTranslations('SmartWorkflow');
  const [formCUW] = Form.useForm();

  const dispatch = useAppDispatch();

  const { responseDetailBot } = useAppSelector(chatSelector);

  //   const [fileList, setFileList] = useState<UploadFile[]>([
  //     {
  //       uid: '1',
  //       name: 'workflow.jpg',
  //       status: 'done',
  //       url: iconWorkflow,
  //     },
  //   ]);

  const handleSubmitForm = (): void => {
    if (responseDetailBot) {
      formCUW
        .validateFields()
        .then((values) => {
          if (recordSmartWorkflow) {
          } else {
            dispatch(
              createWorkflow({
                ...cleanFormData(values),
                chatbotId: responseDetailBot.id,
              }),
            );
          }
        })
        .catch(() => {
          formCUW.submit();
        });
    }
  };

  return (
    <Modal
      {...props}
      centered
      destroyOnClose
      title={
        <div className="flex items-center justify-center gap-x-2">
          <div className="w-8 h-8 rounded overflow-hidden">
            <Image src={iconWorkflow} alt="" className="w-full h-full object-contain" />
          </div>
          <div className="lg:text-base">
            <span>{t(recordSmartWorkflow ? 'text_update_workflow' : 'text_create_new_workflow')}</span>
          </div>
        </div>
      }
      onOk={handleSubmitForm}
    >
      {/* <div className="flex justify-center items-center">
        <div className="w-16 h-16 rounded overflow-hidden mb-3">
          <Image src={iconWorkflow} alt="" className="w-full h-full object-contain" />
        </div>
      </div> */}

      <Form layout="vertical" form={formCUW}>
        {/* <Form.Item name="logoId">
          <Upload maxCount={1} fileList={fileList}></Upload>
        </Form.Item> */}

        <Form.Item
          name="name"
          label={<span className="font-medium">{t('text_workflow_name')}:</span>}
          rules={[
            {
              required: true,
              whitespace: true,
              message: t('text_please_enter_a_workflow_name'),
            },
            {
              max: 255,
              message: t('text_workflow_name_maximum_characters', { length: 255 }),
            },
          ]}
        >
          <Input placeholder={t('text_enter_a_workflow_name')} />
        </Form.Item>

        <Form.Item
          name="description"
          label={<span className="font-medium">{t('text_workflow_description')}:</span>}
          rules={[
            {
              required: true,
              whitespace: true,
              message: t('text_please_enter_a_workflow_description'),
            },
          ]}
        >
          <Input.TextArea
            autoSize={{ maxRows: 6, minRows: 6 }}
            placeholder={t(
              'text_please_describe_the_calling_scenarios_for_this_workflow_to_help_the_LLM_better_understand_it',
            )}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default memo(ModalCreateUpdateWorkflow);
