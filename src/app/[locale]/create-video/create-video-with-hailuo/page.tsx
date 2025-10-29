import type { NextPage } from 'next';

import { GenFileType } from '@/config/enum';

import { CreateVideoView } from '@/views/CreateVideo';

const CreateVideoPage: NextPage = () => {
  return <CreateVideoView genFileType={GenFileType.VIDEO_HAILUO} />;
};

export default CreateVideoPage;
