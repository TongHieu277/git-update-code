import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { GenerateVideoFromScriptView } from '@/views/CreateVideo/CreateVideoFromScript/GenerateVideoFromScript';
import type { NextPage } from 'next';

const GenerateVideoFromScripts: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <GenerateVideoFromScriptView />
    </AppLayoutNoloading>
  );
};

export default GenerateVideoFromScripts;
