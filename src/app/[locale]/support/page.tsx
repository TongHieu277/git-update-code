'use client';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { HomeView } from '@/views/Home';
import { NextPage } from 'next';

const SupportPage: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <HomeView />
    </AppLayoutNoloading>
  );
};

export default SupportPage;
