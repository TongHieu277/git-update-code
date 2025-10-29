import type { NextPage } from 'next';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { CreateImageNewView } from '@/views/CreateImageNew';

const CreateImageNewPage: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <CreateImageNewView />
    </AppLayoutNoloading>
  );
};

export default CreateImageNewPage;
