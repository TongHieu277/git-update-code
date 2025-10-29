import type { NextPage } from 'next';

import { GenFileType } from '@/config/enum';

import { CreaterImageView } from '@/views/CreaterImage';

const CreateImagePage: NextPage = () => {
  return <CreaterImageView genFileType={GenFileType.LEONARDO} />;
};

export default CreateImagePage;
