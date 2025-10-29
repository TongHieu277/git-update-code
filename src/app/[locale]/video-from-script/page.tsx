import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { CreateVideoFromScriptView } from '@/views/CreateVideo/CreateVideoFromScript';
import type { NextPage } from 'next';

const CreateVideoFromScripts: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <CreateVideoFromScriptView />
    </AppLayoutNoloading>
  );
};

export default CreateVideoFromScripts;
