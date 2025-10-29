import type { NextPage } from 'next';

// import { AppLayout } from '@/components/AppLayout';
import { TermsOfUseView } from '@/views/TermsOfUse';

const Payment: NextPage = () => {
  return (
    // <AppLayout>
    <div className='overflow-auto'>
      <TermsOfUseView />
    </div>
    // </AppLayout>
  );
};

export default Payment;
