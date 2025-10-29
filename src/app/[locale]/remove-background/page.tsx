import type { NextPage } from 'next';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { RemoveBackground } from '@/views/CreaterImage/RemoveBackground';

const RemoveBackgroundPage: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <RemoveBackground />
    </AppLayoutNoloading>
  );
};

export default RemoveBackgroundPage;
