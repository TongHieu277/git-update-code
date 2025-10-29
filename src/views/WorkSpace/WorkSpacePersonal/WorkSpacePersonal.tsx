import { WorkSpaceType } from '@/config/enum';
import { FC } from 'react';
import { WorkSpaceView } from '..';

const WorkSpacePersonal: FC = () => {
  return <WorkSpaceView typeView={WorkSpaceType.Personal} />;
};

export default WorkSpacePersonal;
