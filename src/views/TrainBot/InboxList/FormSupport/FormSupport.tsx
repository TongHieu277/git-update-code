'use client';

import type { FC } from 'react';

import { DatePicker, Form, Input } from 'antd';
import { useEffect, useState } from 'react';
// import { ModalSupportProps } from 'types/components';

// import { addMessageForAssistant, chatbotSelector } from 'api/bot';
// import { generateContentBase64, generateSha256 } from 'utils/generateContent';
import classes from './FormSupport.module.scss';

const ModalSupport: FC<{ dataTitle: string }> = ({ dataTitle }) => {
  const [form] = Form.useForm();
  const [isReadOnly, setIsReadOnly] = useState<boolean>(false);

  useEffect(() => {
    if (dataTitle) {
      const dataForm = JSON.parse(dataTitle).data;

      if (Object.keys(dataForm).length > 0) {
        setIsReadOnly(true);
        const dataForm = JSON.parse(dataTitle).data;
        form.setFieldsValue(dataForm);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataTitle]);

  const handleSubmitForm = () => {
    form
      .validateFields()
      .then(() => {
        // const value =
        //   'Chúng tôi đã ghi nhận thông tin từ bạn. Chúng tôi sẽ gửi đến bộ phận hỗ trợ của AQua. Bạn có câu hỏi nào cần tôi giải đáp không ạ?';
        // if (appIdChatbot) {
        //   dispatch(
        //     addMessageForAssistant({
        //       chatId: appIdChatbot,
        //       content: generateContentBase64(value).replace(/\s+/g, '+'),
        //       hash: generateSha256(value, appIdChatbot),
        //     }),
        //   );
        // }
        // dispatch(
        //   updateHistoryConversation({
        //     role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)!.toLowerCase(),
        //     title: value,
        //   }),
        // );
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!open) {
      form.resetFields();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div className={classes['form_support']}>
      <div className="pb-2">Để hỗ trợ sản phẩm bạn vui lòng cung cấp giúp AQUA thông tin sau:</div>
      <Form layout="vertical" form={form} onFinish={handleSubmitForm}>
        <Form.Item
          label="Tên khách hàng:"
          name="name"
          rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
        >
          <Input readOnly={isReadOnly} />
        </Form.Item>
        <Form.Item
          label="Model máy:"
          name="machine_model"
          rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
        >
          <Input readOnly={isReadOnly} />
        </Form.Item>
        <Form.Item label="Số seri:" name="seri" rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}>
          <Input readOnly={isReadOnly} />
        </Form.Item>
        <Form.Item label="Ngày mua:" name="date" rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}>
          {isReadOnly ? <Input readOnly={isReadOnly} /> : <DatePicker className="w-full" />}
        </Form.Item>
        <Form.Item
          label="Tình trạng:"
          name="status"
          rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
        >
          <Input readOnly={isReadOnly} />
        </Form.Item>
        {/* <div className="text-end">
          <Button htmlType="submit">Xác nhận</Button>
        </div> */}
        <div className="text-[#fff] pb-2">{dataTitle && JSON.parse(dataTitle).note && JSON.parse(dataTitle).note}</div>
      </Form>
    </div>
  );
};

export default ModalSupport;
