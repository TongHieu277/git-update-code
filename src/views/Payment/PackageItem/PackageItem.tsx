import { FC, useState } from 'react';

import iconStar from '@/assets/icons/icon-star-color.svg';
import Image from 'next/image';

import { getAllPackage, paymentSelector } from '@/api/payment';
import iconCheck from '@/assets/icons/Check Circle.svg';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { formatNumber } from '@/utils';
import clsx from 'clsx';
import { ModalInfo } from '../ModalTransferInformation';
import { PackageTypePrices } from '@/config/enum';
import { Package } from '@/types/api/payment';
import { changeAuthInformation } from '@/api/auth';

const PackageItem: FC = () => {
  const dispatch = useAppDispatch();
  const { responseAllPackage } = useAppSelector(paymentSelector);

  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [packageItem, setPackageItem] = useState<Package>();
  const [typePrices, setTypePrices] = useState<string>(PackageTypePrices.MONTH);

  const handleBuyPackage = (packages?: Package) => {
    setPackageItem(packages);
    if (packages?.monthly && packages?.pricesV2 && packages?.pricesV2.length > 0) {
      if (packages?.pricesV2[0].price > 0) {
        dispatch(changeAuthInformation());
        setIsVisible(true);
      } else {
        window.location.href = '/';
      }
    } else {
      window.location.href = 'tel:0901676262';
    }
  };

  const handleCancel = () => {
    setIsVisible(false);
  };

  useEffectOnce(() => {
    setTypePrices(PackageTypePrices.MONTH);
    dispatch(getAllPackage({}));
  });

  return (
    <>
      <div className="block lg:hidden fixed top-0 w-full h-10 bg-[#029697]"></div>
      <div className="mt-16 lg:mt-0">
        <div className="text-[#242424] text-[28px] font-bold text-center">Nâng cấp tài khoản</div>

        <div className="bg-gradient-to-r from-[#019b8d] to-[#0679c8] w-[95%] md:max-w-[830px] my-[40px] mx-auto flex md:flex-row flex-col p-[20px] rounded-[10px] gap-[21px]">
          <div className="flex flex-col gap-2 w-full">
            <div className="flex items-center gap-1 py-1.5 border-[2px] border-solid border-[#F8D548] bg-[#FFFFFF] w-fit rounded-lg px-3">
              <Image src={iconStar} alt="" /> <span className="text-[#1A1A1A] font-bold">Khuyến mãi mới</span>
            </div>
            <div className="text-[#1A1A1A] font-semibold text-base">Giảm giá 50% khi mua trong tháng 7</div>
            <div className="text-[#FFFFFF]">20% dung lượng chat và 30% dung lượng tạo ảnh video</div>
          </div>

          <div className="border border-dashed border-white"></div>

          <div className="flex flex-col items-center gap-2 justify-center w-full">
            <div className="text-[#FFFFFF]">Mã code ưu đãi 1 ngày</div>
            <div className="border-[2px] border-solid border-[#F8D548] bg-[#FFFFFF] w-fit rounded-lg px-3 py-1.5 text-[#1A1A1A] font-bold">
              EASTER20
            </div>
            <div className="text-[#FFFFFF]">Có thời hạn đến tháng 30/07/2025</div>
          </div>
        </div>

        <div className="border border-[#e5e7eb] shadow-[0_10px_20px_0_#0000000f] rounded-[10px] py-[30px] px-[20px]">
          <div className="flex flex-col xl:flex-row gap-5 xl:gap-0">
            {responseAllPackage &&
              responseAllPackage.length > 0 &&
              responseAllPackage
                .filter((item) => item.type === 'WEB')
                .map((item, index) => (
                  <div
                    key={index}
                    className={clsx(
                      'flex flex-col w-full xl:w-1/3 text-center p-5',
                      index === 1
                        ? 'rounded-[10px] border-[2px] border-solid border-[#067AC6]'
                        : 'rounded-[10px] border-[2px] xl:border-none border-solid border-[#8b93a1]',
                    )}
                  >
                    <div className="order-1 xl:min-h-[50vh] flex flex-col gap-2 xl:gap-0 justify-between text-left xl:text-center">
                      <div className="text-[#1A1A1A] font-bold text-xl xl:text-[28px] flex-1">{item.name}</div>
                      <div className="text-[#1A1A1A] text-base font-semibold py-2 flex-1">{item.nameEn}</div>
                      <div className="text-[#9795B5] flex-1">{item.description}</div>
                      <div className="py-3 flex flex-col gap-2 flex-1">
                        {item.monthly &&
                        item.pricesV2 &&
                        item.pricesV2.length > 0 &&
                        item.pricesV2[0].price &&
                        item.pricesV2[0].discount ? (
                          <span className="text-base xl:text-2xl text-[#1A1A1A] font-bold line-through decoration-red-500">
                            {formatNumber(item.pricesV2[0].price / (item.pricesV2[0].discount / 100))}
                          </span>
                        ) : (
                          ''
                        )}
                        <div className="flex flex-row xl:flex-col w-full items-center justify-self-end xl:justify-center gap-2">
                          <span className="text-2xl xl:text-3xl text-[#1A1A1A] font-bold ">
                            {item.monthly && item.pricesV2 ? `${formatNumber(item.pricesV2[0].price)} VND` : 'Liên hệ'}
                          </span>
                          <span className="text-[#9795B5]">{'/month'}</span>
                        </div>
                      </div>
                      <div className="hidden xl:block bg-[#F9FAFB] rounded text-[#9795B5] p-5 flex-1">
                        {item.descriptionEn}
                      </div>
                    </div>

                    <div className="order-2 py-4">
                      {item.monthly && item.pricesV2 && item.pricesV2.length > 0 && item.pricesV2[0].price > 0 ? (
                        <div
                          className="font-bold text-base rounded-[10px] mx-[42px] py-4 bg-gradient-to-r from-[#029c8d] to-[#0577c8] text-white cursor-pointer"
                          onClick={() => handleBuyPackage(item)}
                        >
                          Nâng cấp
                        </div>
                      ) : (
                        <div
                          className="text-[#1A1A1A] cursor-pointer font-bold text-base rounded-[10px] mx-[42px] py-4 border-solid border-2 border-[#8b93a1]"
                          onClick={() => handleBuyPackage(item)}
                        >
                          {item.monthly ? 'Sử dụng ngay' : 'Liên hệ'}
                        </div>
                      )}
                    </div>

                    <div className="order-3 w-full h-[1.5px] bg-[#D4D2E3] mb-5"></div>

                    <div className="order-4 flex flex-col gap-3 ">
                      {item.use.map((value, ids) => (
                        <div key={ids} className="flex items-center gap-3">
                          <Image src={iconCheck} alt="" />
                          <span className="text-xs md:text-sm xl:text-base font-bold xl:font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
          </div>
        </div>
        <ModalInfo isOpen={isVisible} onCancel={handleCancel} packageItem={packageItem} typePrices={typePrices} />
      </div>
    </>
  );
};

export default PackageItem;
