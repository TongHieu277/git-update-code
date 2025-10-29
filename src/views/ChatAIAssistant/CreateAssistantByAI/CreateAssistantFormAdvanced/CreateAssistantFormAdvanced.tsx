/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  AssistantType,
  ChatSource,
  convertAssistantFromValueToName,
  PromptAttributeType,
  PromptWorkflowType,
} from '@/config/enum';
import { Button, Card, Form, Input, notification, Select, SelectProps, Space, Spin } from 'antd';
import { FC, MouseEvent, useEffect, useState } from 'react';

import { categoryPromptSelector } from '@/api/category-prompt';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

import {
  cretaePrompt,
  promptSelector,
  removeFile,
  trainAssistantUpload,
  trainFilesAssistant,
  updatePrompt,
} from '@/api/prompt';
import { usePathname } from '@/i18n/routing';
import { CreatePromptReq } from '@/types/api/prompt';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';
import { useBoolean } from 'usehooks-ts';

import { authSelector } from '@/api/auth';
import recycleBin from '@/assets/icons/recycle-bin.png';

const CreateAssistantFormAdvanced: FC = () => {
  const [formCreateAdvanced] = Form.useForm();

  const dispatch = useAppDispatch();
  const { responseMyProfile } = useAppSelector(authSelector);
  const { pendingCreatePrompt, resDetailPrompt, pendingTrainAssisatnt } = useAppSelector(promptSelector);
  const { resListCategoryPrompt } = useAppSelector(categoryPromptSelector);

  const searchParams = useSearchParams();
  const pathName = usePathname();
  const nextRouter = useRouter();

  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const isPendingUploadFile = useBoolean(false);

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

  const handleSubmitForm = () => {
    formCreateAdvanced
      .validateFields()
      .then((values) => {
        const updatedChildren = values.children?.map((child: any, index: number) => ({
          ...child,
          step: index + 1,
        }));

        const mergeddescriptionVi = JSON.stringify({
          ...(resDetailPrompt && resDetailPrompt.data ? JSON.parse(resDetailPrompt.data.descriptionVi) : {}),
          name: values['titleVi'],
          description: values['description'],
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
          dispatch(updatePrompt({ ...payload, id: resDetailPrompt.data.id, type: PromptWorkflowType.PROMPT_WORKFLOW }))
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
          dispatch(cretaePrompt({ ...payload, type: PromptWorkflowType.PROMPT_WORKFLOW }))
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
      const dataJson = JSON.parse(resDetailPrompt.data.descriptionVi);

      formCreateAdvanced.setFieldsValue({
        ...resDetailPrompt.data,
        description: dataJson.description,
        children: dataJson.children,
      });
    }
  }, [resDetailPrompt]);

  return (
    <div className="py-3 px-4 overflow-auto h-full">
      <Form form={formCreateAdvanced} layout="vertical" autoComplete="off" initialValues={{ personal: true }}>
        <Form.Item
          name="titleVi"
          label="Tên trợ lý"
          rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
        >
          <Input placeholder="Nhập tiêu đề" />
        </Form.Item>

        <Form.Item name="categoryId" label="Danh mục" rules={[{ required: false }]}>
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

        <Form.Item
          name="description"
          label="Mô tả"
          rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
        >
          <Input.TextArea autoSize={{ minRows: 4, maxRows: 10 }} placeholder="Nhập mô tả" />
        </Form.Item>

        <Form.Item
          name="guide"
          label="Nội dung trợ lý"
          rules={[{ required: true, message: 'Vui lòng không được bỏ trống' }]}
        >
          <Input.TextArea autoSize={{ minRows: 4, maxRows: 10 }} placeholder="Nội dung trợ lý" />
        </Form.Item>

        <Form.Item label="Kiến thức">
          <div>
            <div className="mb-3">
              Nếu bản tải lên tệp trong phần Kiến thức thì cuộc trò chuyện với trợ lý của bạn có thể bao gồm nội dung
              tệp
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
                htmlFor="file-input-advanced"
                className="w-[105px] flex justify-center cursor-pointer bg-[#ececec] rounded-full font-semibold px-4 py-2"
              >
                {pendingTrainAssisatnt ? <Spin /> : 'Tải tệp lên'}
              </label>
              <input
                id="file-input-advanced"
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
          {(fields, { add, remove }) => (
            <Card
              title="Danh sách các bước"
              extra={
                <Button onClick={() => add()} icon={<PlusOutlined />}>
                  Thêm
                </Button>
              }
            >
              {fields.map(({ key, name, ...restField }, index) => (
                <Card key={key} style={{ marginBottom: 10 }} size="small">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Form.Item
                      {...restField}
                      name={[name, 'name']}
                      label="Tên"
                      rules={[{ required: true, message: 'Không được để trống' }]}
                    >
                      <Input placeholder="Nhập tên" />
                    </Form.Item>

                    {index === 0 ? (
                      <Form.Item
                        {...restField}
                        name={[name, 'promptObjId', 'content']}
                        label="Nội dung Prompt"
                        rules={[{ required: true, message: 'Không được để trống' }]}
                      >
                        <Input.TextArea rows={4} placeholder="Nhập nội dung prompt" />
                      </Form.Item>
                    ) : (
                      <Form.Item
                        {...restField}
                        name={[name, 'content']}
                        label="Nội dung"
                        rules={[{ required: true, message: 'Không được để trống' }]}
                      >
                        <Input.TextArea rows={4} placeholder="Nhập nội dung" />
                      </Form.Item>
                    )}

                    {index === 0 && (
                      <Form.Item noStyle shouldUpdate>
                        {({ getFieldValue }) => {
                          const attributeObjIds =
                            getFieldValue(['children', name, 'promptObjId', 'attributeObjIds']) || [];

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
                                  {attrFields.map(
                                    ({ key: attrKey, name: attrName, ...restAttrField }, idsAttribute) => (
                                      <Card key={attrKey} style={{ marginBottom: 10 }} size="small">
                                        <Space direction="vertical" style={{ width: '100%' }}>
                                          <Form.Item
                                            {...restAttrField}
                                            name={[attrName, 'name']}
                                            label="Tên thuộc tính"
                                          >
                                            <Input placeholder="Nhập tên thuộc tính" />
                                          </Form.Item>

                                          <Form.Item {...restAttrField} name={[attrName, 'code']} label="Code">
                                            <Input placeholder="Nhập code" />
                                          </Form.Item>

                                          <Form.Item {...restAttrField} name={[attrName, 'type']} label="Type">
                                            <Select
                                              placeholder="Chọn dữ liệu"
                                              options={Object.values(PromptAttributeType).reduce(
                                                (acc, value) =>
                                                  typeof value === 'string'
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

                                          {(attributeObjIds[idsAttribute]?.type === PromptAttributeType.Select ||
                                            attributeObjIds[idsAttribute]?.type === PromptAttributeType.Checkbox) && (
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
                                                  {optionFields.map(
                                                    ({ key: optKey, name: optName, ...restOptField }) => (
                                                      <Space
                                                        key={optKey}
                                                        direction="horizontal"
                                                        align="baseline"
                                                        style={{ display: 'flex', marginBottom: 8 }}
                                                      >
                                                        <Form.Item
                                                          {...restOptField}
                                                          name={[optName, 'label']}
                                                          label="Label"
                                                        >
                                                          <Input placeholder="Label" />
                                                        </Form.Item>
                                                        <Form.Item
                                                          {...restOptField}
                                                          name={[optName, 'value']}
                                                          label="Value"
                                                        >
                                                          <Input placeholder="Value" />
                                                        </Form.Item>
                                                        <Button
                                                          type="dashed"
                                                          danger
                                                          onClick={() => removeOption(optName)}
                                                          icon={<MinusCircleOutlined />}
                                                        />
                                                      </Space>
                                                    ),
                                                  )}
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
                                    ),
                                  )}
                                </Card>
                              )}
                            </Form.List>
                          );
                        }}
                      </Form.Item>
                    )}

                    <Button type="dashed" danger onClick={() => remove(name)} icon={<MinusCircleOutlined />}>
                      Xóa mục
                    </Button>
                  </Space>
                </Card>
              ))}
            </Card>
          )}
        </Form.List>

        <div className="mt-4 text-end">
          <Button
            // className={styles.button_create}
            type="primary"
            onClick={handleSubmitForm}
            loading={pendingCreatePrompt}
          >
            {searchParams.has('assistant-id') ? 'Cập nhật trợ lý' : 'Tạo trợ lý'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default CreateAssistantFormAdvanced;
