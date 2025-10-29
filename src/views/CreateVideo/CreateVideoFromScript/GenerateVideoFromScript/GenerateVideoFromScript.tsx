'use client';

import type { EffectCallback, FC, ReactNode } from 'react';

import { clsx } from 'clsx';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { ConfigProvider, Steps } from 'antd';

import { getDetailMediaScript, resetResponseMediaScript } from '@/api/create-video';
import { useAppDispatch } from '@/hooks';
import { useRouter } from '@/i18n/routing';
import { tripleDESDecryptText } from '@/utils';

import { FinalCompilationVideo } from './FinalCompilationVideo';
import { GenerateIdeas } from './GenerateIdeas';
import { GenerateVideosInBulk } from './GenerateVideosInBulk';
import { ProjectInformation } from './ProjectInformation';

import cssModuleClasses from './GenerateVideoFromScript.module.scss';

const VALUE_STEPS = {
  FIRST: 0,
  SECOND: 1,
  THIRD: 2,
  FOURTH: 3,
};

const GenerateVideoToBuildChannels: FC = () => {
  const dispatch = useAppDispatch();

  const nextParams = useParams();
  const nextRouter = useRouter();

  const [currentStep, setCurrentStep] = useState<number>(0);

  const handleSetCurrentStep = (step?: number): void => {
    setCurrentStep((prev) => (step !== undefined ? step : prev + 1));
  };

  const handleBackCurrentStep = (step?: number): void => {
    setCurrentStep((prev) => (step !== undefined ? step : prev - 1));
  };

  const handleGetDetailMediaScript = async (): Promise<void> => {
    try {
      await dispatch(
        getDetailMediaScript({
          scriptId: Number(tripleDESDecryptText(window.decodeURIComponent(nextParams.slug as string))),
        }),
      ).unwrap();
    } catch (error) {
      console.error(error);

      nextRouter.back();
    }
  };

  const childrenComponent = useMemo((): ReactNode => {
    switch (currentStep) {
      case VALUE_STEPS.FIRST:
        return <ProjectInformation onNextStep={handleSetCurrentStep} />;

      case VALUE_STEPS.SECOND:
        return <GenerateIdeas onBackStep={handleBackCurrentStep} onNextStep={handleSetCurrentStep} />;

      case VALUE_STEPS.THIRD:
        return <GenerateVideosInBulk onBackStep={handleBackCurrentStep} onNextStep={handleSetCurrentStep} />;

      case VALUE_STEPS.FOURTH:
        return <FinalCompilationVideo onBackStep={handleBackCurrentStep} />;

      default:
        return null;
    }
  }, [currentStep]);

  useEffect(() => {
    if (nextParams.slug) {
      handleGetDetailMediaScript();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextParams]);

  useEffect((): ReturnType<EffectCallback> => {
    return () => {
      dispatch(resetResponseMediaScript());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ConfigProvider
      theme={{
        components: {
          Segmented: { itemSelectedBg: '#0E0F0F80' },
          Slider: {
            railBg: 'rgba(255, 255, 255, 0.8)',
            railHoverBg: 'rgba(255, 255, 255, 0.6)',
          },
          Button: {
            colorTextDisabled: 'rgba(255, 255, 255, 0.6)',
            colorBgContainerDisabled: 'rgba(255, 255, 255, 0.1)',
          },
        },
      }}
    >
      <div className={clsx('w-full h-full overflow-hidden', cssModuleClasses['gvtbc__wrap'])}>
        <div
          className={clsx(
            'w-full h-full overflow-x-hidden overflow-y-auto flex flex-col gap-y-3 md:gap-y-4 lg:gap-y-6 p-3 lg:p-4',
            cssModuleClasses['gvtbc__container'],
          )}
        >
          <div className={clsx('flex justify-between', cssModuleClasses['gvtbc__header'])}>
            <div
              className={clsx(
                'text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl font-medium',
                cssModuleClasses['vtbc__title'],
              )}
            >
              <span>Video xây kênh</span>
            </div>
          </div>

          <div
            className={clsx('flex-auto flex flex-col gap-y-3 md:gap-y-4 lg:gap-y-6', cssModuleClasses['gvtbc__body'])}
          >
            <Steps
              items={[
                {
                  title: 'Thông tin dự án',
                },
                {
                  title: 'Tạo kịch bản',
                },
                {
                  title: 'Tạo video hàng loạt',
                },
                {
                  title: 'Video tổng hợp',
                },
              ]}
              className={clsx(cssModuleClasses['gvtbc__steps'])}
              current={currentStep}
              labelPlacement="vertical"
            />

            <div className={clsx('flex-auto', cssModuleClasses['gvtbc-step__content'])}>{childrenComponent}</div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default GenerateVideoToBuildChannels;
