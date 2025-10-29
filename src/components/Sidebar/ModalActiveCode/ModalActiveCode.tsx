import { activeAccountSelector, activeCode } from '@/api/activeAccount';
import { authSelector } from '@/api/auth';
import { PUBLIC_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { Form, Input, Modal, ModalProps, notification } from 'antd';
import { FC, MouseEvent, useEffect } from 'react';

const ModalActiveCode: FC<ModalProps> = ({ ...props }) => {
  const dispatch = useAppDispatch();
  const { responseMyProfile } = useAppSelector(authSelector);
  const { pending } = useAppSelector(activeAccountSelector);
  const [formActive] = Form.useForm();

  const handleSubmitForm = () => {
    formActive
      .validateFields()
      .then((values) => {
        dispatch(
          activeCode({
            payload: {
              ...values,
              deviceKey: '',
              userId: responseMyProfile?.id,
            },
          }),
        )
          .unwrap()
          .then((data) => {
            if (data && props.onCancel) {
              props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
              notification.success({
                message: 'Thông báo',
                description: 'Kích hoạt gói thành công',
                duration: 9,
                placement: 'topRight',
              });
            }
          })
          .catch((err) => {
            if (err.status === 401) {
              window.location.replace(PUBLIC_ROUTERS.LOGIN.INDEX);
            } else {
              notification.error({
                message: 'Thông báo',
                description: err.data.message,
                duration: 9,
                placement: 'topRight',
              });
            }
          });
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!props.open) {
      formActive.resetFields();
    }
  }, [props.open]);

  return (
    <Modal
      {...props}
      title={<div className="text-center text-lg">Nhập mã</div>}
      onOk={handleSubmitForm}
      okText="Kích hoạt"
      okButtonProps={{ loading: pending, style: { width: '100%', marginLeft: 0, height: 40 } }}
      cancelButtonProps={{ style: { display: 'none' } }}
    >
      <div className="text-center my-4">
        Bạn hãy nhập mã đã nhận được ở đây
        <br />
        Nếu chưa có vui lòng quay lại mua gói sản phẩm
      </div>
      <Form form={formActive} layout="vertical" autoComplete="off">
        <Form.Item name="license" rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}>
          <Input placeholder="Nhập mã" className="h-10" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ModalActiveCode;
