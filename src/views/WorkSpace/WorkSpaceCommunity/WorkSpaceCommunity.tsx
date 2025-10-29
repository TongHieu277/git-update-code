import { WorkSpaceType } from '@/config/enum';
import { FC } from 'react';
import { WorkSpaceView } from '..';

const WorkSpaceCommunity: FC = () => {
  return <WorkSpaceView typeView={WorkSpaceType.Community} />;
};

export default WorkSpaceCommunity;
