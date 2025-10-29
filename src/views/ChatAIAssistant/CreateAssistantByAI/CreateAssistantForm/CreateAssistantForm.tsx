/* eslint-disable @typescript-eslint/no-explicit-any */

import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';

import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, notification, Select, SelectProps, Space, Spin } from 'antd';
import { FC, MouseEvent, useEffect, useRef, useState } from 'react';

import {
  cretaePrompt,
  promptSelector,
  removeFile,
  trainAssistantUpload,
  trainFilesAssistant,
  updatePrompt,
} from '@/api/prompt';

import { categoryPromptSelector, getListCategoryPrompt } from '@/api/category-prompt';
import { ChatSource } from '@/config/enum';
import {
  AssistantType,
  convertAssistantFromValueToName,
  PromptAttributeType,
  PromptWorkflowType,
} from '@/config/enum/prompt';
import { CreatePromptReq, DetailDescriptionRes } from '@/types/api/prompt';
import { useSearchParams } from 'next/navigation';

import cssModuleClasses from './CreateAssistantForm.module.scss';

import { usePathname } from '@/i18n/routing';
import { faClose } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRouter } from 'nextjs-toploader/app';
import { useBoolean } from 'usehooks-ts';

import { authSelector } from '@/api/auth';
import recycleBin from '@/assets/icons/recycle-bin.png';
import Image from 'next/image';

const ModalLicense: FC = () => {
  const [formCreaePrompt] = Form.useForm();
  const dispatch = useAppDispatch();
  // const nextRouter = useRouter();

  const { responseMyProfile } = useAppSelector(authSelector);
  const { resListCategoryPrompt } = useAppSelector(categoryPromptSelector);
  const { pendingCreatePrompt, resDetailPrompt, pendingTrainAssisatnt } = useAppSelector(promptSelector);

  const searchParams = useSearchParams();
  const pathName = usePathname();
  const nextRouter = useRouter();
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const isPendingUploadFile = useBoolean(false);
  const clickRef = useRef<HTMLDivElement>(null);

  const handleRemoveFile = (id: number, type?: string) => {
    if (type) {
      setPendingFiles(pendingFiles.filter((_, index) => index !== id));
    } else {
      dispatch(removeFile({ id }));
    }
  };

  const handleUploadFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files;

    if (file) {
      const newFiles = Array.from(file);

      if (resDetailPrompt && resDetailPrompt.data && resDetailPrompt.data.code) {
        dispatch(trainAssistantUpload({ code: resDetailPrompt.data.code, file: newFiles }));
      } else {
        setPendingFiles((prev) => [...prev, ...newFiles]);
      }
    }
  };

  const handleAddTitleMessage = () => {
    clickRef.current?.click();
  };

  const handleValuesChange = (changedValues: any, allValues: any) => {
    if (!changedValues.quickMessages) return;

    const quickMessages = allValues.quickMessages;
    const lastItem = quickMessages[quickMessages.length - 1];

    if (lastItem && lastItem.title_message !== '') {
      handleAddTitleMessage();
    }
  };

  const handleSubmitForm = (): void => {
    formCreaePrompt
      .validateFields()
      .then((values) => {
        const updatedChildren = values.children?.map((child: any, index: number) => ({
          ...child,
          promptObjId: {
            ...child.promptObjId,
            attributeObjIds: child.promptObjId.attributeObjIds.map((item: any) => {
              const options = (item.options || []).map((opt: any) => ({
                label: opt.label,
                value: opt.label,
              }));

              return {
                ...item,
                code: undefined,
                options,
              };
            }),
          },
          step: index + 1,
        }));

        const mergeddescriptionVi = JSON.stringify({
          name: values['titleVi'],
          description: values['description'],
          quickMessages: values.quickMessages
            .filter((item: any) => item.title_message && item.title_message.trim() !== '')
            .map((item: any) => item.title_message),
          children: updatedChildren,
        });

        const payload: CreatePromptReq = {
          titleVi: values['titleVi'],
          titleEn: values['titleVi'],
          categoryId: values['categoryId'],
          descriptionVi: mergeddescriptionVi,
          descriptionEn: mergeddescriptionVi,
          sourceChat: ChatSource.GPT,
          guide: values['guide'],
          personal: values['personal'],
          ownerType: values['ownerType'],
        };

        if (resDetailPrompt && resDetailPrompt.data) {
          dispatch(updatePrompt({ ...payload, type: PromptWorkflowType.GPT, id: resDetailPrompt.data.id }))
            .unwrap()
            .then(({ data }) => {
              if (data) {
                if (!searchParams.has('assistant-id') && !searchParams.get('assistant-id')) {
                  const queryString = searchParams.toString();
                  const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;
                  nextRouter.replace(`${fullPath}${queryString ? '&' : '?'}assistant-id=${data.id}`);
                }

                notification.success({
                  message: 'Thông báo',
                  description: 'Bạn đã cập nhật trợ lý thành công',
                  duration: 5,
                  placement: 'topRight',
                });
              }
            })
            .catch(() => {});
        } else {
          dispatch(cretaePrompt({ ...payload, type: PromptWorkflowType.GPT }))
            .unwrap()
            .then(({ data }) => {
              if (data) {
                isPendingUploadFile.setTrue();
                dispatch(trainFilesAssistant({ file: pendingFiles, code: data.code }))
                  .unwrap()
                  .then(({ data }) => {
                    if (data) {
                      const queryString = searchParams.toString();
                      const fullPath = `${pathName}${queryString ? `?${queryString}` : ''}`;
                      nextRouter.replace(`${fullPath}${queryString ? '&' : '?'}assistant-id=${data.id}`);
                      notification.success({
                        message: 'Thông báo',
                        description: 'Bạn đã tạo trợ lý thành công',
                        duration: 5,
                        placement: 'topRight',
                      });
                      setPendingFiles([]);
                    }
                  })
                  .finally(() => {
                    isPendingUploadFile.setFalse();
                  });
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (resDetailPrompt && resDetailPrompt.data) {
      const dataJson: DetailDescriptionRes = JSON.parse(resDetailPrompt.data.descriptionVi);

      const valuesToSet: any = {
        ...resDetailPrompt.data,
        description: dataJson.description,
        children: dataJson.children,
      };

      if (dataJson.quickMessages && dataJson.quickMessages.length > 0) {
        let formattedQuickMessages = dataJson.quickMessages.map((item) => ({
          title_message: item,
        }));

        if (formattedQuickMessages.length >= 5) {
          formattedQuickMessages = formattedQuickMessages.slice(0, 4);
        } else {
          while (
            formattedQuickMessages.length < 4 &&
            formattedQuickMessages[formattedQuickMessages.length - 1].title_message
          ) {
            formattedQuickMessages.push({ title_message: '' });
          }
        }

        valuesToSet.quickMessages = formattedQuickMessages;
      }

      formCreaePrompt.setFieldsValue(valuesToSet);
    }
  }, [resDetailPrompt]);

  useEffectOnce(() => {
    dispatch(getListCategoryPrompt({ type: 2 }));
  });

  return (
    <Form
      form={formCreaePrompt}
      layout="vertical"
      autoComplete="off"
      className={cssModuleClasses['form--assistant__answered']}
      onValuesChange={handleValuesChange}
      initialValues={{ quickMessages: [{}], personal: true }}
    >
      <Form.Item
        name="titleVi"
        label="Tên trợ lý"
        rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
      >
        <Input placeholder="Nhập tiêu đề" />
      </Form.Item>

      <Form.Item
        name="categoryId"
        label="Danh mục"
        rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
      >
        <Select
          placeholder="Chọn danh mục"
          showSearch
          options={resListCategoryPrompt?.items?.reduce(
            (acc, value) => [
              ...acc,
              {
                label: value.titleVi,
                value: value.id,
              },
            ],
            [] as any,
          )}
        />
      </Form.Item>

      <Form.Item name="description" label="Mô tả" rules={[{ required: false }]}>
        <Input.TextArea placeholder="Nhập mô tả" autoSize={{ minRows: 4, maxRows: 10 }} />
      </Form.Item>

      <Form.Item
        name="guide"
        label="Nội dung trợ lý"
        rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
      >
        <Input.TextArea
          autoSize={{ minRows: 4, maxRows: 10 }}
          placeholder="Trợ lý này có chức năng gì ? Cách thức hoạt động như thế nào ? Nên tránh làm gì"
        />
      </Form.Item>

      <Form.List name="quickMessages">
        {(fields, { add, remove }) => (
          <div>
            <div className="mb-3">Tin nhắn mở đầu cuộc trò chuyện</div>
            {fields.map(({ key, name, ...restField }, index) => (
              <div key={key}>
                <Form.Item {...restField} name={[name, 'title_message']}>
                  <Input
                    placeholder="Nhập dữ liệu"
                    onChange={(e) => {
                      const value = e.target.value;
                      const quickMessages = formCreaePrompt.getFieldValue('quickMessages');

                      if (index === quickMessages.length - 1 && value !== '' && fields.length < 4) {
                        add({});
                      }
                    }}
                    addonAfter={
                      fields.length > 1 && index !== 0 ? (
                        <FontAwesomeIcon icon={faClose} className="cursor-pointer" onClick={() => remove(name)} />
                      ) : null
                    }
                  />
                </Form.Item>
              </div>
            ))}
          </div>
        )}
      </Form.List>

      <Form.Item label="Kiến thức" rules={[{ required: false, message: 'Vui lòng không được bỏ trống' }]}>
        <div>
          <div className="mb-3">
            Nếu bản tải lên tệp trong phần Kiến thức thì cuộc trò chuyện với trợ lý của bạn có thể bao gồm nội dung tệp
          </div>
          <div>
            <div className="mb-3 flex flex-col gap-2">
              {resDetailPrompt &&
                resDetailPrompt.data &&
                resDetailPrompt.data.uploadFiles &&
                resDetailPrompt.data.uploadFiles.length > 0 &&
                resDetailPrompt.data.uploadFiles.map((item) => (
                  <div className="flex items-center gap-3" key={item.id}>
                    <div className="bg-[#7e7d7d] w-fit px-4 text-white py-2 rounded-full">
                      {item.nameFile.replace(/^\d+\./, '')}
                    </div>
                    <div
                      onClick={() => handleRemoveFile(item.id)}
                      className="cursor-pointer border border-solid border-gray-300 rounded-md w-7 h-7 flex justify-center items-center"
                    >
                      <Image src={recycleBin} alt="" width={14} height={14} />
                    </div>
                  </div>
                ))}

              {pendingFiles &&
                pendingFiles.length > 0 &&
                pendingFiles.map((item, index) => (
                  <div className="flex items-center gap-3" key={index}>
                    <div className="bg-[#7e7d7d] w-fit text-white px-4 py-2 rounded-full">{item.name}</div>

                    <div
                      onClick={() => handleRemoveFile(index, 'FAKE_DATA')}
                      className="cursor-pointer border border-solid border-gray-300 rounded-md w-7 h-7 flex justify-center items-center"
                    >
                      <Image src={recycleBin} alt="" width={14} height={14} />
                    </div>
                  </div>
                ))}
            </div>

            <label
              htmlFor="file-input-basic"
              className="w-[105px] flex justify-center cursor-pointer bg-[#ececec] rounded-full font-semibold px-4 py-2"
            >
              {pendingTrainAssisatnt ? <Spin /> : 'Tải tệp lên'}
            </label>
            <input
              id="file-input-basic"
              type="file"
              accept=".pdf,.docx"
              style={{ display: 'none' }}
              onChange={handleUploadFile}
              onClick={(e: MouseEvent<HTMLInputElement>) => {
                e.currentTarget.value = '';
              }}
              multiple
            />
          </div>
        </div>
      </Form.Item>

      <Form.Item name="personal" label="Công khai trợ lý">
        <Select placeholder="Chọn dữ liệu">
          <Select.Option value={false}>Công khai</Select.Option>
          <Select.Option value={true}>Không công khai</Select.Option>
        </Select>
      </Form.Item>

      {responseMyProfile &&
        responseMyProfile.workspace &&
        responseMyProfile.id === responseMyProfile.workspace.creatorId && (
          <Form.Item
            name="ownerType"
            label="Loại trợ lý"
            rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
          >
            <Select
              placeholder="Chọn loại trợ lý"
              options={Object.values(AssistantType).reduce(
                (acc, curr) =>
                  typeof curr === 'number' && curr !== AssistantType.Assistant
                    ? [...acc!, { value: curr, label: convertAssistantFromValueToName(curr) }]
                    : acc,
                [] as SelectProps['options'],
              )}
            />
          </Form.Item>
        )}

      <Form.List name="children">
        {(fields, { add }) => (
          <Card
            title="Cấu hình thêm"
            extra={
              fields.length === 0 && (
                <Button
                  onClick={() =>
                    add({
                      promptObjId: {
                        attributeObjIds: [{}],
                      },
                    })
                  }
                  icon={<PlusOutlined />}
                >
                  Thêm
                </Button>
              )
            }
          >
            {fields.map(({ key, name }) => (
              <Card key={key} style={{ marginBottom: 10 }} size="small">
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Form.Item noStyle shouldUpdate>
                    {({ getFieldValue }) => {
                      const attributeObjIds = getFieldValue(['children', name, 'promptObjId', 'attributeObjIds']) || [];

                      return (
                        <Form.List name={[name, 'promptObjId', 'attributeObjIds']}>
                          {(attrFields, { add: addAttr, remove: removeAttr }) => (
                            <Card
                              title="Thuộc tính danh sách"
                              extra={
                                <Button onClick={() => addAttr()} icon={<PlusOutlined />}>
                                  Thêm
                                </Button>
                              }
                            >
                              {attrFields.map(({ key: attrKey, name: attrName, ...restAttrField }, idsAttribute) => (
                                <Card key={attrKey} style={{ marginBottom: 10 }} size="small">
                                  <Space direction="vertical" style={{ width: '100%' }}>
                                    <Form.Item {...restAttrField} name={[attrName, 'name']} label="Tên thuộc tính">
                                      <Input placeholder="Nhập tên thuộc tính" />
                                    </Form.Item>

                                    <Form.Item {...restAttrField} name={[attrName, 'type']} label="Type">
                                      <Select
                                        placeholder="Chọn dữ liệu"
                                        options={Object.values(PromptAttributeType).reduce(
                                          (acc, value) =>
                                            typeof value === 'string' && value !== PromptAttributeType.Checkbox
                                              ? [
                                                  ...acc!,
                                                  {
                                                    label: value,
                                                    value: value,
                                                  },
                                                ]
                                              : acc,
                                          [] as SelectProps['options'],
                                        )}
                                      />
                                    </Form.Item>

                                    {attributeObjIds[idsAttribute]?.type === PromptAttributeType.Select && (
                                      <Form.List name={[attrName, 'options']}>
                                        {(optionFields, { add: addOption, remove: removeOption }) => (
                                          <Card
                                            title="Danh sách Options"
                                            extra={
                                              <Button onClick={() => addOption()} icon={<PlusOutlined />}>
                                                Thêm
                                              </Button>
                                            }
                                          >
                                            {optionFields.map(({ key: optKey, name: optName, ...restOptField }) => (
                                              <div key={optKey} className="flex gap-4 items-end">
                                                <Form.Item
                                                  {...restOptField}
                                                  name={[optName, 'label']}
                                                  label="Label"
                                                  className="flex-1"
                                                >
                                                  <Input placeholder="Label" />
                                                </Form.Item>

                                                <Button
                                                  className="mb-6"
                                                  type="dashed"
                                                  danger
                                                  onClick={() => removeOption(optName)}
                                                  icon={<MinusCircleOutlined />}
                                                />
                                              </div>
                                            ))}
                                          </Card>
                                        )}
                                      </Form.List>
                                    )}

                                    <Button
                                      type="dashed"
                                      danger
                                      onClick={() => removeAttr(attrName)}
                                      icon={<MinusCircleOutlined />}
                                    >
                                      Xóa thuộc tính
                                    </Button>
                                  </Space>
                                </Card>
                              ))}
                            </Card>
                          )}
                        </Form.List>
                      );
                    }}
                  </Form.Item>
                </Space>
              </Card>
            ))}
          </Card>
        )}
      </Form.List>

      <div className="mt-4 text-end">
        <Button type="primary" onClick={handleSubmitForm} loading={pendingCreatePrompt || isPendingUploadFile.value}>
          {searchParams.has('assistant-id') ? 'Cập nhật trợ lý' : 'Tạo trợ lý'}
        </Button>
      </div>
    </Form>
  );
};

export default ModalLicense;
