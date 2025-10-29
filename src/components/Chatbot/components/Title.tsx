import type { DetailInfoBot } from '@/types/api/chat';
import iconChatBot from '@/assets/images/iconChatBot.png';
import Image from 'next/image';

export const ChatbotTitle = ({ data }: { data: DetailInfoBot }) => {
  return (
    <div className="flex flex-row gap-5 p-5">
      <div className="flex items-center w-16 h-16 rounded-full overflow-hidden">
        <Image src={data.note ? JSON.parse(data.note).imageBot : iconChatBot} width={64} height={64} alt="Bot chat" />
      </div>
      <div className="flex flex-col">
        <p className="text-xl font-bold">{data.name}</p>
        <p className="text-muted-foreground">{data.description}</p>
        <div className="flex flex-row gap-2 items-center">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-gradient-to-r from-[#029794] to-[#057CC2] text-white hover:bg-primary/80">
            {data.deleted ? 'Deleted' : 'Active'}
          </div>
          <p className="text-xs text-muted-foreground">ID: {data?.id || 'Bot'}</p>
        </div>
      </div>
    </div>
  );
};
