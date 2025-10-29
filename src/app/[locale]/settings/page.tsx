import type { NextPage } from 'next';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';

const SettingsPage: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <div className="h-full flex justify-center items-center">
        <div className="text-4xl animate-bounce">COMING SOON</div>
      </div>
    </AppLayoutNoloading>
  );
};

export default SettingsPage;
