// import { NavbarMobile } from '@/components/NavbarMobile';

import { PackageItemView } from './PackageItem';
import cssModuleClasses from './styles.module.scss';

const Payment = () => {
  return (
    <div className={cssModuleClasses['section-payment']}>
      <PackageItemView />
      {/* <div className="text-[#1A1A1A] text-[28px] font-bold">Cài đặt và gói dịch vụ</div>

      <div className={cssModuleClasses['tabs_key']}>
        {Object.values(TABS_KEY_PAYMENT).map((item) => (
          <div
            key={item}
            className={clsx(actionKey === item ? cssModuleClasses['tab-key_active'] : 'cursor-pointer', 'py-3')}
            onClick={() => handleSetKey(item)}
          >
            {item === TABS_KEY_PAYMENT.TABS_PACKAGE ? 'Gói dịch vụ' : 'Cài đặt'}
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-auto">
        {actionKey === TABS_KEY_PAYMENT.TABS_SETTINGS ? <div></div> : }
      </div> */}
    </div>
  );
};

export default Payment;
