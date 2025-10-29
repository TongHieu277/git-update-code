/* eslint-disable @typescript-eslint/no-explicit-any */

import { FC, useState } from 'react';

import { changeAuthInformation } from '@/api/auth';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { Package } from '@/types/api/payment';

import { ModalInfo } from '../ModalTransferInformation';

import { getAllPackage, paymentSelector } from '@/api/payment';
import { LANGUAGE_VI } from '@/config/constants';
import { PackageTypePrices } from '@/config/enum';
import { useLocale, useTranslations } from 'next-intl';

import { roundNumber } from '@/utils';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Spin, Switch } from 'antd';
import styles from '../styles.module.scss';

const ItemPackage: FC = () => {
  const { responseAllPackage, pendingGetAllPackage } = useAppSelector(paymentSelector);

  const translation = useTranslations('Payment');
  const dispatch = useAppDispatch();
  const locale = useLocale();

  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [packageItem, setPackageItem] = useState<Package>();
  const [language, setLanguage] = useState<string>(LANGUAGE_VI);
  const [typePrices, setTypePrices] = useState<string>(PackageTypePrices.MONTH);

  const handleShowModal = (packages?: Package) => {
    setPackageItem(packages);
    dispatch(changeAuthInformation());
    setIsVisible(true);
  };

  const handleCancel = () => {
    setIsVisible(false);
  };

  const handleChangeSwitch = (checked: boolean) => {
    if (checked) {
      setTypePrices(PackageTypePrices.YEARS);
    } else {
      setTypePrices(PackageTypePrices.MONTH);
    }
  };

  useEffectOnce(() => {
    dispatch(getAllPackage({type: 'WEB'}));
    if (locale) {
      setLanguage(String(locale));
    }
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center gap-3 text-primary items-center">
        <div className="text-xl font-medium">Tháng</div>
        <Switch onChange={handleChangeSwitch} />
        <div className="text-xl font-medium">Năm</div>
      </div>

      <div className="flex sm:flex-row flex-col justify-center gap-5">
        {pendingGetAllPackage ? (
          <div className="w-full flex justify-center items-center">
            <Spin />
          </div>
        ) : (
          responseAllPackage &&
          responseAllPackage
            .filter((item) => item.type === 'WEB')
            .sort((a, b) => a.pricesV2![0].price - b.pricesV2![0].price)
            .map((item, index) => (
              <div key={index} className={`${styles.mobile_package} w-full lg:w-[30%]`}>
                <div className={`w-full h-full flex flex-col bg-white rounded-4xl pb-4 ${styles.mobile_col}`}>
                  <div className="pt-4">
                    <div className="flex-1 px-3 h-auto h-15">
                      <div className={`text-center text-2xl text-gray-900 ${styles.text_name}`}>
                        {language === LANGUAGE_VI ? item.name : item.nameEn}
                      </div>
                    </div>
                  </div>
                  <div className="h-auto sm:h-62.15 flex flex-col">
                    <div className={`h-56 px-3 ${styles.mobile_price}`}>
                      <div className="text-center mt-1">
                        <div className={`flex items-center justify-center ${styles.text_price_nondiscount}`}>
                          {typePrices === PackageTypePrices.YEARS &&
                            item.pricesV2?.find((item) => item.type === typePrices) && (
                              <s>
                                <p className={`text-sm text-gray-500 ${styles.text_price}`}>
                                  {roundNumber(
                                    item.pricesV2?.find((item) => item.type === typePrices)?.price || 0,
                                    item.pricesV2?.find((item) => item.type === typePrices)?.discount || 0,
                                    -3,
                                  )}
                                </p>
                              </s>
                            )}

                          <p className={`ml-2 font-medium text-gray-900 ${styles.text_price}`}>&nbsp;</p>
                        </div>
                        <div className="flex items-center justify-center">
                          <p className={`font-medium text-gray-900 ${styles.text_price}`}>
                            {item.pricesV2?.find((item) => item.type === typePrices)
                              ? roundNumber(item.pricesV2?.find((item) => item.type === typePrices)?.price || 0, 0, -3)
                              : roundNumber(Number(item.pricesV2![0]?.price ?? 0), 0, -3)}
                          </p>

                          <p className="ml-2 text-xs font-normal text-gray-500 mt-1">
                            VND{' '}
                            {item.pricesV2 && item.pricesV2.length >= 2
                              ? typePrices === PackageTypePrices.MONTH
                                ? '/ 6 tháng'
                                : '/ năm'
                              : ''}
                          </p>
                        </div>
                      </div>
                      <div style={{ marginTop: 20 }}>
                        <p
                          className={`text-base font-medium text-gray-600 mb-1 ${styles.text_description}`}
                          dangerouslySetInnerHTML={{
                            __html: language === LANGUAGE_VI ? item.description! : item.descriptionEn!,
                          }}
                        />
                        {/* {item.description}
                    </p> */}
                        <p className="text-center text-sm text-gray-500"></p>
                      </div>
                    </div>
                    <div className={`flex justify-center  mt-3 ${styles.mobile_upgrade}`}>
                      <Button type="primary" onClick={() => handleShowModal(item)} className="w-36 py-2 rounded-xl">
                        <span className="font-bold">{translation('payment_text_3')}</span>
                      </Button>
                    </div>
                  </div>

                  <div className={`px-6 flex justify-center col-span-4 pb-8   mt-8  ${styles.mobile_text_use}`}>
                    <div className="items-center flex-wrap">
                      {item &&
                        (language === LANGUAGE_VI ? item.use : item.useEn)?.map(
                          (
                            value:
                              | string
                              | number
                              | boolean
                              | React.ReactElement<any, string | React.JSXElementConstructor<any>>
                              | Iterable<React.ReactNode>
                              | React.ReactPortal
                              | null
                              | undefined,
                            index: React.Key | null | undefined,
                          ) => (
                            <div key={index} className="mb-6 last:mb-0 flex items-start gap-3">
                              <div>
                                <FontAwesomeIcon icon={faCheck} className="text-[#10a371]" />
                              </div>

                              <p className={`text-sm font-medium text-gray-600 ${styles.mobile_text_value}`}>{value}</p>
                            </div>
                          ),
                        )}
                    </div>
                  </div>
                </div>
              </div>
            ))
        )}
      </div>
      <ModalInfo isOpen={isVisible} onCancel={handleCancel} packageItem={packageItem} typePrices={typePrices} />
    </div>
  );
};

export default ItemPackage;
