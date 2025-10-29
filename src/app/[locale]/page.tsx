'use client';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { WorkSpaceCommunityView } from '@/views/WorkSpace/WorkSpaceCommunity';
import type { NextPage } from 'next';

const IndexPage: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <WorkSpaceCommunityView />
    </AppLayoutNoloading>
  );
};

export default IndexPage;
