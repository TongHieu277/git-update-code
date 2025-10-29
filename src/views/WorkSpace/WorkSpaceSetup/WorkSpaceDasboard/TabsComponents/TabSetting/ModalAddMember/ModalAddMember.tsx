import { addMemberDepartments, workspaceSelector } from '@/api/work-space';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { ModalAddMemberProps } from '@/types/components';
import { PlusOutlined } from '@ant-design/icons';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Form, Input, Modal, notification } from 'antd';
import { FC, MouseEvent, useEffect } from 'react';

const ModalAddMember: FC<ModalAddMemberProps> = ({ recordDepartment, ...props }) => {
  const dispatch = useAppDispatch();
  const { pendingAddMember } = useAppSelector(workspaceSelector);

  const [formAddMember] = Form.useForm();

  const handleSubmitForm = () => {
    formAddMember
      .validateFields()
      .then((value) => {
        if (recordDepartment) {
          dispatch(
            addMemberDepartments({
              emails: value.users.map((item: { email: string }) => item.email),
              groupId: recordDepartment.id,
            }),
          )
            .unwrap()
            .then(({ data }) => {
              if (data && props.onCancel) {
                props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
                notification.success({
                  message: 'Thông báo',
                  description: 'Thêm thành công',
                  duration: 5,
                  placement: 'topRight',
                });
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!props.open) {
      formAddMember.resetFields();
    }
  }, [props.open]);

  return (
    <Modal
      {...props}
      title="Thêm thành viên phòng ban"
      onOk={handleSubmitForm}
      okButtonProps={{ loading: pendingAddMember }}
      cancelButtonProps={{ disabled: pendingAddMember }}
    >
      <Form form={formAddMember} initialValues={{ users: [{}] }}>
        <Form.List name="users">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => (
                <div key={key} className="flex gap-3">
                  <Form.Item
                    className="flex-1"
                    {...restField}
                    name={[name, 'email']}
                    rules={[
                      { required: true, message: 'Không được bỏ trống' },
                      { type: 'email', message: 'Nhập đúng định dạng mail' },
                    ]}
                  >
                    <Input placeholder="Email" />
                  </Form.Item>

                  {fields.length > 1 && (
                    <Button onClick={() => remove(name)}>
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                  )}
                </div>
              ))}
              <div>
                <Button onClick={() => add()} block icon={<PlusOutlined />}>
                  Thêm dữ liệu
                </Button>
              </div>
            </>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
};

export default ModalAddMember;
