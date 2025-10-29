import type { NextPage } from 'next';

import { GenFileType } from '@/config/enum';

import { CreaterImageView } from '@/views/CreaterImage';

const CreateImagePage: NextPage = () => {
  return <CreaterImageView genFileType={GenFileType.DALL_E} />;
};

export default CreateImagePage;
