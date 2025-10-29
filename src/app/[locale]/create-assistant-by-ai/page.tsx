import type { NextPage } from 'next';

import { CreateAssistantByAIView } from '@/views/ChatAIAssistant/CreateAssistantByAI';

const CreateAssistantByAIPage: NextPage = () => {
  return (
    // <AppLayoutNoloading>
    <CreateAssistantByAIView />
    // </AppLayoutNoloading>
  );
};

export default CreateAssistantByAIPage;
