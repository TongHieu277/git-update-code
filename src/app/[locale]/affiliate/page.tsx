import type { NextPage } from 'next';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { AffiliateView } from '@/views/Affiliate';

const AffiliatePage: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <AffiliateView />
    </AppLayoutNoloading>
  );
};

export default AffiliatePage;
