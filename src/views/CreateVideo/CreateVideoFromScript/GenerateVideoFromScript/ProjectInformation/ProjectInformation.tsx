'use client';

import type { FC } from 'react';

import type { ProjectInformationVideoToBuildChannelsProps } from '@/types/components';

import { clsx } from 'clsx';
import { memo, useEffect } from 'react';

import { Button, Form, Input, Segmented } from 'antd';
import Image from 'next/image';

import { createMediaScript, createVideoSelector } from '@/api/create-video';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { cleanFormData } from '@/utils';

import AIPIImg from '@/assets/images/Leonardo_Phoenix_10_A_futuristic_darkthemed_interface_showing_0.jpg';

import cssModuleClasses from './ProjectInformation.module.scss';

const ProjectInformation: FC<ProjectInformationVideoToBuildChannelsProps> = ({ onNextStep }) => {
  const [formPI] = Form.useForm();

  const dispatch = useAppDispatch();

  const { pendingCreateMedia, resGetDetailMedia, pendingGetDetail } = useAppSelector(createVideoSelector);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSubmitForm = async (values: any): Promise<void> => {
    try {
      if (resGetDetailMedia) {
        onNextStep();
      } else {
        const { data } = await dispatch(createMediaScript(cleanFormData(values))).unwrap();

        if (data) {
          onNextStep();
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect((): void => {
    if (resGetDetailMedia) {
      formPI.setFieldsValue(resGetDetailMedia);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resGetDetailMedia]);

  return (
    <div
      className={clsx(
        'w-full h-full overflow-hidden flex flex-col-reverse gap-y-3 md:gap-y-4 lg:flex-row lg:gap-x-6',
        cssModuleClasses['piv__wrap'],
      )}
    >
      <div
        className={clsx(
          'p-3 lg:p-4 rounded md:rounded-md lg:rounded-lg xl:rounded-xl lg:flex-auto',
          cssModuleClasses['piv-wrap__form'],
        )}
      >
        <Form
          layout="vertical"
          autoComplete="off"
          className={clsx('w-full h-full', cssModuleClasses['piv__form'])}
          onFinish={handleSubmitForm}
          form={formPI}
        >
          <Form.Item name="public" label={<span className="font-medium">Hiển thị công khai:</span>}>
            <Segmented
              options={[
                {
                  value: true,
                  label: 'Công khai',
                },
                {
                  value: false,
                  label: 'Riêng tư',
                },
              ]}
              readOnly={pendingGetDetail}
              className={clsx(cssModuleClasses['piv__segmented'])}
            />
          </Form.Item>

          <Form.Item name="original" label={<span className="font-medium">Loại nội dung:</span>}>
            <Segmented
              options={[
                {
                  value: true,
                  label: 'Nội dung gốc',
                },
                {
                  value: false,
                  label: 'Bản sao',
                  disabled: true,
                },
              ]}
              readOnly={pendingGetDetail}
              className={clsx(cssModuleClasses['piv__segmented'])}
            />
          </Form.Item>

          <Form.Item
            name="title"
            label={<span className="font-medium">Tên dự án:</span>}
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Vui lòng nhập tên dự án!',
              },
              {
                max: 100,
                message: 'Tên dự án tối đa 100 ký tự!',
              },
            ]}
          >
            <Input placeholder="Nhập tên dự án" readOnly={pendingGetDetail} />
          </Form.Item>

          <Form.Item
            name="description"
            label={<span className="font-medium">Mô tả dự án:</span>}
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Vui lòng nhập mô tả dự án!',
              },
              {
                max: 600,
                message: 'Mô tả dự án tối đa 600 ký tự!',
              },
            ]}
          >
            <Input.TextArea
              autoSize={{ minRows: 3, maxRows: 6 }}
              placeholder="Nhập mô tả dự án"
              readOnly={pendingGetDetail}
            />
          </Form.Item>

          <div className="flex justify-center">
            <Button htmlType="submit" type="primary" loading={pendingCreateMedia || pendingGetDetail}>
              Tiếp tục
            </Button>
          </div>
        </Form>
      </div>

      <div className="overflow-hidden rounded md:rounded-md lg:rounded-lg xl:rounded-xl 2xl:rounded-2xl lg:w-2/5">
        <Image
          src={AIPIImg}
          alt=""
          className="object-contain object-left w-full h-auto block lg:object-center lg:object-cover lg:h-full"
        />
      </div>
    </div>
  );
};

export default memo(ProjectInformation);
