import { FC } from 'react';

import { GetAllChatBotResponse } from '@/types/api/chat';
import { SwitchTab } from './SwitchTab';

const EmbedPage: FC<{ recorDataChatBot: GetAllChatBotResponse }> = ({ recorDataChatBot }) => {
  return (
    <div className={`flex flex-col flex-1 w-full h-full relative text-[#343541] overflow-y-scroll`}>
      <div className="py-3">
        <SwitchTab recorDataChatBot={recorDataChatBot} />
      </div>
    </div>
  );
};

export default EmbedPage;
