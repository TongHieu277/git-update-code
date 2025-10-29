import { ChatSource } from '@/config/enum';
import DepartmentWorkspace from '@/views/WorkSpace/WorkSpaceSetup/DepartmentWorkspace';
import { NextPage } from 'next';

const DepartmentWorkspacePage: NextPage = () => {
  return <DepartmentWorkspace chatSource={ChatSource.GPT} />;
};

export default DepartmentWorkspacePage;
