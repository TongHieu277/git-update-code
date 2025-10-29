import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { BotType } from '@/config/enum/chatbot-ai';
import { TrainBot } from '@/views/TrainBot';

export default function TrainBotPage() {
  return (
    <AppLayoutNoloading>
      <TrainBot type={BotType.GPT_ASSITANT}/>
    </AppLayoutNoloading>
  );
}
