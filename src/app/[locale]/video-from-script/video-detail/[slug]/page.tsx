import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { GenerateVideoFromScriptView } from '@/views/CreateVideo/CreateVideoFromScript/GenerateVideoFromScript';
import type { NextPage } from 'next';

const DetailVideoFromScripts: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <GenerateVideoFromScriptView />
    </AppLayoutNoloading>
  );
};

export default DetailVideoFromScripts;
