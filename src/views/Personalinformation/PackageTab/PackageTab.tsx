'use client';

import type { ProgressProps } from 'antd';
import type { FC, ReactNode } from 'react';

import { Progress, Skeleton } from 'antd';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { authSelector } from '@/api/auth';
import { getAllPackage, getMyPackage, paymentSelector } from '@/api/payment';
import { COLOR_PRIMARY, TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_01 } from '@/config/constants';
import { BlockStatusOrder, PackageType } from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';

import { TypeConfigUser } from '@/types/api/auth';
import { checkIsJson } from '@/utils';
import cssModuleClasses from './PackageTab.module.scss';

const TYPE_IMAGE = 'TYPE_IMAGE';
const TYPE_FILE = 'TYPE_FILE';
const TYPE_FILE_CAPACITY = 'TYPE_FILE_CAPACITY';

const getStatusProgress = (usedData: number, availableData: number): ProgressProps['status'] => {
  let statusProgress: ProgressProps['status'] = 'normal';

  if (+availableData <= 0) {
    statusProgress = 'exception';
  } else if (+usedData === +availableData) {
    statusProgress = 'success';
  } else {
    statusProgress = 'active';
  }

  return statusProgress;
};

const getPercentProgress = (usedData: number, availableData: number, type?: string): ProgressProps['percent'] => {
  let percent = 0;

  if (availableData > 0) {
    if (type && [TYPE_IMAGE, TYPE_FILE, TYPE_FILE_CAPACITY].includes(type)) {
      percent = (+usedData / +availableData) * 100;
    } else {
      percent = (+usedData / (+availableData / 12)) * 100;
    }

    return percent % 1 !== 0 ? parseFloat(percent.toFixed(2)) : percent;
  }

  return 0;
};

const PackageTab: FC = () => {
  const t = useTranslations('Information');

  const dispatch = useAppDispatch();

  const { authInformation } = useAppSelector(authSelector);
  const { responseMyPackage, pendingGetMyPackage, responseAllPackage, pendingGetAllPackage } =
    useAppSelector(paymentSelector);

  const myCurrentOrder = useMemo(() => {
    if (
      responseMyPackage &&
      responseMyPackage.currentOrder &&
      responseAllPackage &&
      responseAllPackage.length > 0
    ) {
      return responseAllPackage.find(({ id }) => id === responseMyPackage.currentOrder.packageId);
    }

    return undefined;
  }, [responseAllPackage, responseMyPackage]);

  // const myLastOrder = useMemo(() => {
  //   if (
  //     responseMyPackage &&
  //     responseMyPackage.lastOrder &&
  //     responseAllPackage &&
  //     responseAllPackage.data &&
  //     responseAllPackage.data.length > 0
  //   ) {
  //     return responseAllPackage.data.find(({ id }) => id === responseMyPackage.lastOrder.packageId);
  //   }

  //   return undefined;
  // }, [responseAllPackage, responseMyPackage]);

  const myCurrentConfig = useMemo(() => {
    if (
      responseMyPackage &&
      responseMyPackage.currentOrder &&
      responseMyPackage.currentOrder.config &&
      checkIsJson(responseMyPackage.currentOrder.config)
    ) {
      return JSON.parse(responseMyPackage.currentOrder.config) as TypeConfigUser;
    }

    return undefined;
  }, [responseMyPackage]);

  const renderProgress = (usedData: number, availableData: number, type?: string): ReactNode => {
    return (
      <Progress
        strokeColor={availableData <= 0 ? '#ff4d4f' : COLOR_PRIMARY}
        status={getStatusProgress(usedData, availableData)}
        percent={getPercentProgress(usedData, availableData, type)}
        showInfo={false}
      />
    );
  };

  useEffectOnce((): void => {
    dispatch(getMyPackage());
    dispatch(getAllPackage({}));
  });

  return (
    <div className={cssModuleClasses['package-tab__wrap']}>
      <div className={cssModuleClasses['package-tab__container']}>
        {pendingGetMyPackage || pendingGetAllPackage ? (
          <Skeleton active className="mt-6" />
        ) : (
          myCurrentOrder && (
            <div className={cssModuleClasses['package-tab__package-group']}>
              <div className="text-slate-900 font-bold text-lg">
                <span>{t('text_my_package')}</span>
              </div>

              <div className={`mt-2 pb-6 ${cssModuleClasses['package-info__wrap']}`}>
                <div className={cssModuleClasses['package-info__container']}>
                  <div className={cssModuleClasses['package-info__item']}>
                    <span>{t('information_text_13')}:&nbsp;</span>
                    <span>{myCurrentOrder.name?.trim()}</span>
                  </div>
                  <div className={cssModuleClasses['package-info__item']}>
                    <span>{t('information_text_14')}:&nbsp;</span>
                    <span>{myCurrentOrder.description?.trim()}</span>
                  </div>
                  {authInformation?.packageId !== PackageType.PACKAGE_FREE && (
                    <div className={cssModuleClasses['package-info__item']}>
                      <span>{t('information_text_15')}:&nbsp;</span>
                      <span>
                        {responseMyPackage?.currentOrder?.status === BlockStatusOrder.PENDING
                          ? t('information_text_16')
                          : t('information_text_17')}
                      </span>
                    </div>
                  )}
                  {responseMyPackage?.currentOrder?.expirationDate && (
                    <div className={cssModuleClasses['package-info__item']}>
                      <span>{t('information_text_18')}:&nbsp;</span>
                      <span>
                        {dayjs(responseMyPackage?.currentOrder?.expirationDate).format(
                          TYPE_FORMAT_DATE_TIME_ASIA_HO_CHI_MINH_01,
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="text-slate-900 font-bold text-lg mt-6">
                <span>{t('text_detailed_information')}</span>
              </div>

              <div className={`mt-4 ${cssModuleClasses['package-statistics__wrap']}`}>
                <div className={cssModuleClasses['']}>
                  <span></span>
                </div>

                {myCurrentConfig && (
                  <div className={cssModuleClasses['package-statistics__list']}>
                    {/* <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Number of GUAI spent in 1 day </span>
                      </div>
                      <div className="flex gap-3 items-center">
                        {renderProgress(myCurrentConfig.creditsUsed, myCurrentConfig.credits)}
                        <Button
                          disabled={myCurrentConfig.creditsUsed !== myCurrentConfig.credits}
                          type="primary"
                          onClick={() => nextRouter.push('/payment')}
                        >
                          Upgrade
                        </Button>
                      </div>
                    </div> */}
                    {(myCurrentConfig.messageTotal || 0 > 0) ? (
                      <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Chat AI message</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(
                          myCurrentConfig.messageTotalUsed || 0,
                          myCurrentConfig.messageTotal || 0,
                        )}
                      </div>
                    </div>) : ''}
                    {(myCurrentConfig.imagesTotal || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Image AI</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(myCurrentConfig.imagesTotalUsed, myCurrentConfig.imagesTotal, TYPE_IMAGE)}
                      </div>
                    </div>) : ''}
                    {(myCurrentConfig.videoTotal || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Video AI</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(myCurrentConfig.videoTotalUsed, myCurrentConfig.videoTotal)}
                      </div>
                    </div>) : ''}
                    {(myCurrentConfig.audioTotal || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Audio AI</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(
                          myCurrentConfig.audioTotalUsed,
                          myCurrentConfig.audioTotal,
                        )}
                      </div>
                    </div>) : ''}
                    {(myCurrentConfig.chatbotMessage || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Chatbot AI</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(myCurrentConfig.chatbotMessageUsed, myCurrentConfig.chatbotMessage)}
                      </div>
                    </div>) : ''}
                    {(myCurrentConfig.size || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Kích thước tệp cho chatbot</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(myCurrentConfig.sizeUsed, myCurrentConfig.size, TYPE_FILE_CAPACITY)}
                      </div>
                    </div>) : ''}

                    {(myCurrentConfig.link || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Số đường dẫn của chat bot</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(myCurrentConfig.linkUsed, myCurrentConfig.link, TYPE_FILE)}
                      </div>
                    </div>) : ''}

                    {(myCurrentConfig.pdfMessage || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Chat PDF</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(myCurrentConfig.pdfMessageUsed, myCurrentConfig.pdfMessage)}
                      </div>
                    </div>) : ''}

                    {(myCurrentConfig.sizePdf || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Kích thước tệp cho chatPDF</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(myCurrentConfig.sizePdfUsed, myCurrentConfig.sizePdf, TYPE_FILE_CAPACITY)}
                      </div>
                    </div>) : ''}

                    {(myCurrentConfig.filePdf || 0 > 0) ? (
                    <div className={cssModuleClasses['package-statistics__item']}>
                      <div className={cssModuleClasses['item__title']}>
                        <span>Số lượng tập tin cho chatPDF</span>
                      </div>
                      <div className={cssModuleClasses['item__progress-wrap']}>
                        {renderProgress(myCurrentConfig.filePdfUsed, myCurrentConfig.filePdf, TYPE_FILE)}
                      </div>
                    </div>) : ''}

                  </div>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default PackageTab;
