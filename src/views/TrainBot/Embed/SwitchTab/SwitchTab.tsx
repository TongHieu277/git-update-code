import type { GetAllChatBotResponse } from '@/types/api/chat';
import type { FC } from 'react';

import { useEffect, useState } from 'react';

import { getPageFacebookForBot, getUserInforFacebook, getUserInforZalo } from '@/api/bot';
import { resetResponseGetUrlLoginFaceBook, resetResponseGetUrlLoginZalo } from '@/api/chat';

import { useAppDispatch } from '@/hooks';
import { useTranslations } from 'next-intl';

import { DataCodeDip } from './DataCodeDip';

import { FaceBook } from './FaceBook';
import { ZaloOA } from './ZaloOA';
import { Segmented } from 'antd';

const SwitchTab: FC<{ recorDataChatBot: GetAllChatBotResponse }> = ({ recorDataChatBot }) => {
  const dispatch = useAppDispatch();
  const translation = useTranslations('TrainBot');

  const arrayTab = [
    { name: translation('embed_text_1'), key: 3 },
    { name: translation('embed_text_2'), key: 4 },
    { name: translation('embed_text_3'), key: 1 },
  ];

  const [indexTab, setIndexTab] = useState<number>(arrayTab[0].key);

  const handleChangeTab = (ids: number) => {
    setIndexTab(ids);
  };

  useEffect(() => {
    dispatch(getUserInforFacebook({ botId: recorDataChatBot.id }));
    dispatch(getUserInforZalo({ botId: recorDataChatBot.id }));
    dispatch(resetResponseGetUrlLoginZalo(undefined));
    dispatch(resetResponseGetUrlLoginFaceBook(undefined));
    dispatch(getPageFacebookForBot({ botId: recorDataChatBot.id }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderContentTab = () => {
    switch (indexTab) {
      case 1:
        return <ZaloOA recorDataChatBot={recorDataChatBot} />;
      case 3:
        return <FaceBook recorDataChatBot={recorDataChatBot} />;
      case 4:
        return <DataCodeDip recorDataChatBot={recorDataChatBot} />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* <div className="h-full w-full my-5 border-solid border-[1px] border-gray-300 rounded-lg p-5">
        <div className="text-[#343541] text-xl font-medium">Tích hợp hiện tại</div>
        <div className="flex flex-row gap-2 items-center justify-center my-2">
          {arrayTab.map((item) => (
            <div
              className="border-solid border-[1px] border-gray-300 rounded-lg p-5 w-1/3 flex flex-col gap-2 mt-5"
              key={item.key}
            >
              <div className="text-base font-medium">{item.name}</div>
              <div className="text-sm text-muted-foreground mt-2">Đã kết nối và đang hoạt động</div>
              <Button
                style={{
                  width: 'fit-content',
                  background: 'linear-gradient(90deg, #019d8a 0%, #0576cb 100%)',
                  border: 'none',
                  color: '#fff',
                }}
              >
                Quản lý
              </Button>
            </div>
          ))}
        </div>
      </div> */}
      <div className="h-full w-full my-5 border-solid border-[1px] border-gray-300 rounded-lg p-5">
        <div className="text-[#343541] text-xl font-medium mb-5">Thêm tích hợp mới</div>

        <div className="w-full mb-5">
          <Segmented
            block
            shape="round"
            defaultValue={arrayTab[0].key}
            onChange={(value) => handleChangeTab(value)}
            options={[
              {
                label: (
                  <div className="flex flex-row gap-2 items-center justify-center my-2">
                    <p>{translation('embed_text_1')}</p>
                  </div>
                ),
                value: 3,
              },
              {
                label: (
                  <div className="flex flex-row gap-2 items-center justify-center my-2">
                    <p>{translation('embed_text_2')}</p>
                  </div>
                ),
                value: 1,
              },
              {
                label: (
                  <div className="flex flex-row gap-2 items-center justify-center my-2">
                    <p>{translation('embed_text_3')}</p>
                  </div>
                ),
                value: 4,
              },
            ]}
            size="small"
          />
        </div>
        {renderContentTab()}
      </div>
    </>
  );
};

export default SwitchTab;
