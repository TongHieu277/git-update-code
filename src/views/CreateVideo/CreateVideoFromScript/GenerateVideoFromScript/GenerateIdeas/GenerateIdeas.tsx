'use client';

import type { SelectProps } from 'antd';
import type { FC } from 'react';

import type { GenerateIdeasVideoToBuildChannelsProps } from '@/types/components';

import { clsx } from 'clsx';
import { memo, useEffect, useState } from 'react';

import { Button, Form, Input, Radio, Segmented, Select } from 'antd';

import {
  createVideoSelector,
  genScenesByScript,
  genStoryByIdea,
  genStoryByWebsiteURL,
  updateMediaScript,
} from '@/api/create-video';
import { useAppDispatch, useAppSelector } from '@/hooks';

import {
  convertGenIdeaStyleFromValueToName,
  convertGenIdeaStyleFromValueToText,
  GenIdeaStyle,
} from '@/config/enum/create-video';
import cssModuleClasses from './GenerateIdeas.module.scss';

const VALUES_SEGMENTED = {
  TEXT: 1,
  WEBSITE: 2,
};

const GenerateIdeas: FC<GenerateIdeasVideoToBuildChannelsProps> = ({ onNextStep, onBackStep }) => {
  const [formGI] = Form.useForm();

  const dispatch = useAppDispatch();

  const {
    pendingGenerateIdea,
    resMediaCreateScript,
    resGenerateIdea,
    pendingpUpdateMediaScript,
    pendingGenScenes,
    pedingGenCharacter,
    resGetDetailMedia,
    pendingGetDetail,
  } = useAppSelector(createVideoSelector);

  const [valueIdeaType, setValueIdeaType] = useState<number>(VALUES_SEGMENTED.TEXT);

  const handleChangeIdeaType = (value: number): void => {
    setValueIdeaType(value);
  };

  const handleGenIdea = async (): Promise<void> => {
    try {
      let scriptId = null;

      if (resGetDetailMedia && resGetDetailMedia.scenes && resGetDetailMedia.scenes.length > 0) {
        scriptId = resGetDetailMedia.scenes.find(({ scriptId }) => typeof scriptId === 'number')?.scriptId;
      } else if (resMediaCreateScript && resMediaCreateScript.id) {
        scriptId = resMediaCreateScript.id;
      }

      if (scriptId) {
        await formGI.validateFields(['idea']);

        const payload = {
          style: formGI.getFieldValue('style'),
          scriptId,
        };

        if (valueIdeaType === VALUES_SEGMENTED.TEXT) {
          const { data } = await dispatch(
            genStoryByIdea({
              ...payload,
              idea: formGI.getFieldValue('idea')?.trim(),
            }),
          ).unwrap();

          formGI.setFieldValue('content', data?.content?.trim());
        } else if (valueIdeaType === VALUES_SEGMENTED.WEBSITE) {
          const { data } = await dispatch(
            genStoryByWebsiteURL({
              ...payload,
              url: formGI.getFieldValue('idea')?.trim(),
            }),
          ).unwrap();

          formGI.setFieldValue('content', data?.content?.trim());
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleNextStep = async (): Promise<void> => {
    // onNextStep();
    try {
      let scriptId = null;

      if (resGetDetailMedia) {
        if (resGetDetailMedia.scenes && resGetDetailMedia.scenes.length > 0) {
          onNextStep();
        } else {
          scriptId = resGetDetailMedia.id;
        }
      } else if (resGenerateIdea && resMediaCreateScript) {
        scriptId = resMediaCreateScript.id;

        dispatch(
          updateMediaScript({
            content: resGenerateIdea.content,
            scriptId,
            idea: resGenerateIdea.idea,
          }),
        );
      }

      if (scriptId) {
        const resGenScenesByScript = await dispatch(
          genScenesByScript({ scriptId, numberScenes: formGI.getFieldValue('numberScenes') }),
        ).unwrap();

        if (resGenScenesByScript && resGenScenesByScript.data) {
          onNextStep();
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect((): void => {
    if (resGetDetailMedia) {
      formGI.setFieldsValue({
        idea: resGetDetailMedia.idea,
        content: resGetDetailMedia.content,
        ideaType:
          resGetDetailMedia.idea &&
          /^https?:\/\/(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}(?::\d+)?(?:\/.*)?$/.test(resGetDetailMedia.idea)
            ? VALUES_SEGMENTED.WEBSITE
            : VALUES_SEGMENTED.TEXT,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resGetDetailMedia]);

  return (
    <div
      className={clsx(
        'w-full h-full p-3 flex lg:p-4 rounded md:rounded-md lg:rounded-lg xl:rounded-xl',
        cssModuleClasses['gi__wrap'],
      )}
    >
      <Form
        layout="vertical"
        form={formGI}
        autoComplete="off"
        initialValues={{
          ideaType: valueIdeaType,
          style: convertGenIdeaStyleFromValueToName(GenIdeaStyle.Hype),
        }}
        className={clsx('flex-auto flex flex-col gap-y-3 md:gap-y-4 lg:gap-y-6', cssModuleClasses['gi__form'])}
      >
        <div
          className={clsx(
            'flex-auto flex flex-col gap-y-3 xl:h-full xl:flex-row xl:items-stretch xl:gap-y-0 xl:gap-x-6',
            cssModuleClasses['gi__form-content'],
          )}
        >
          <div className="w-full xl:flex-auto xl:w-auto p-3 rounded md:rounded-md lg:rounded-lg xl:rounded-xl">
            <Form.Item name="ideaType">
              <Segmented
                options={[
                  {
                    label: 'Nội dung',
                    value: VALUES_SEGMENTED.TEXT,
                  },
                  {
                    label: 'Trang web',
                    value: VALUES_SEGMENTED.WEBSITE,
                  },
                ]}
                onChange={handleChangeIdeaType}
                className={clsx('w-full', cssModuleClasses['gi__segmented'])}
              />
            </Form.Item>

            <Form.Item
              label="Ý tưởng:"
              name="idea"
              rules={[
                {
                  required: true,
                  message: 'Vui lòng nhập ý tưởng!',
                },
                {
                  pattern:
                    valueIdeaType === VALUES_SEGMENTED.TEXT
                      ? /.+/
                      : /^https?:\/\/(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}(?::\d+)?(?:\/.*)?$/,
                  message:
                    valueIdeaType === VALUES_SEGMENTED.TEXT
                      ? 'Vui lòng nhập chuỗi!'
                      : 'Vui lòng nhập đúng định dạng đường dẫn website!',
                },
              ]}
            >
              <Input.TextArea
                autoSize={{
                  minRows: 1,
                  maxRows: 3,
                }}
                placeholder="Nhập ý tưởng"
                className={cssModuleClasses['gi__textarea']}
              />
            </Form.Item>

            <Form.Item
              label="Thời gian của video:"
              name="numberScenes"
              initialValue={6}
              rules={[
                {
                  required: true,
                  message: 'Vui lòng chọn thời gian!',
                },
              ]}
            >
              <Radio.Group>
                <Radio value={6}>30s</Radio>
                <Radio value={12}>60s</Radio>
                <Radio value={18}>90s</Radio>
              </Radio.Group>
            </Form.Item>

            <Form.Item
              name="style"
              label="Phong cách:"
              rules={[
                {
                  required: true,
                  message: 'Vui lòng chọn phong cách!',
                },
              ]}
            >
              <Select
                options={Object.values(GenIdeaStyle).reduce(
                  (acc, curr) =>
                    typeof curr === 'number'
                      ? [
                          ...acc!,
                          {
                            value: convertGenIdeaStyleFromValueToName(curr),
                            label: `${convertGenIdeaStyleFromValueToName(curr)} (${convertGenIdeaStyleFromValueToText(
                              curr,
                            )})`,
                          },
                        ]
                      : acc,
                  [] as SelectProps['options'],
                )}
              />
            </Form.Item>

            <div className="flex justify-center">
              <Button htmlType="button" type="primary" loading={pendingGenerateIdea} onClick={handleGenIdea}>
                Tạo nội dung
              </Button>
            </div>
          </div>

          <div className="w-full xl:flex-auto xl:w-auto p-3 rounded md:rounded-md lg:rounded-lg xl:rounded-xl">
            <Form.Item name="content">
              <Input.TextArea
                placeholder="Nội dung"
                autoSize={{
                  minRows: 10,
                  maxRows: 16,
                }}
                // readOnly
                className={cssModuleClasses['gi__textarea']}
              />
            </Form.Item>
          </div>
        </div>

        <div className="flex justify-center gap-x-2">
          <Button
            type="dashed"
            disabled={pendingGenerateIdea || pendingpUpdateMediaScript || pendingGenScenes || pedingGenCharacter}
            onClick={() => {
              onBackStep();
            }}
          >
            Trở lại
          </Button>

          <Button
            htmlType="submit"
            type="primary"
            loading={pendingpUpdateMediaScript || pendingGenScenes || pedingGenCharacter || pendingGetDetail}
            disabled={!resGenerateIdea && !resGetDetailMedia}
            onClick={handleNextStep}
          >
            Tiếp tục
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default memo(GenerateIdeas);
