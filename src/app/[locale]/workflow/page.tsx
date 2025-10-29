import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { WorkflowView } from '@/views/ChatbotWorkflow';

export default function WorkflowVPage() {
  return (
    <AppLayoutNoloading>
      <WorkflowView />
    </AppLayoutNoloading>
  );
}
