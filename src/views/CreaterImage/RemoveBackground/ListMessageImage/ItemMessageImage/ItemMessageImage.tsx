import { ItemMessageImageProps } from '@/types/components';
import { FC } from 'react';

import { authSelector } from '@/api/auth';
import { convertRoleChatConversationFromValueToName, RoleChatConversation } from '@/config/enum';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppSelector } from '@/hooks';
import { tripleDESEncryptText } from '@/utils';
import {
  DownloadOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  SwapOutlined,
  UndoOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from '@ant-design/icons';
import { Image, Space } from 'antd';
import { useRouter } from 'nextjs-toploader/app';
import classes from './ItemMessageImage.module.scss';

const ItemMessageImage: FC<ItemMessageImageProps> = ({ role, title, mediaUrl, logoBot, id }) => {
  const { authInformation } = useAppSelector(authSelector);
  const nextRouter = useRouter();

  const onDownload = (imgUrl: string) => {
    fetch(imgUrl)
      .then((response) => response.blob())
      .then((blob) => {
        const url = URL.createObjectURL(new Blob([blob]));
        const link = document.createElement<'a'>('a');
        link.href = url;
        link.download = 'image.png';
        document.body.appendChild(link);
        link.click();
        URL.revokeObjectURL(url);
        link.remove();
      });
  };

  const handleCreateArticles = () => {
    nextRouter.push(
      `${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.INDEX}${
        PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT
      }?i=${window.encodeURIComponent(tripleDESEncryptText(id!.toString()) as string)}`,
    );
  };

  return (
    <li className={`flex flex-col items-start my-3 justify-start w-full ${classes['message-item']}`}>
      <div
        className={`flex flex-row w-full items-start gap-2 ${
          role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)?.toLowerCase()
            ? ''
            : ` ${classes['message-item--user-message']}`
        }`}
      >
        {role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)?.toLowerCase() &&
          logoBot}

        <div className={classes['message-item-content-message']}>
          <div
            className={` break-words ${
              classes[
                role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)?.toLowerCase()
                  ? 'message-item-content--bot'
                  : 'message-item-content--user'
              ]
            }`}
          >
            {mediaUrl ? (
              <div>
                <Image
                  src={mediaUrl}
                  alt=""
                  width={224}
                  height={224}
                  className="rounded-xl object-cover"
                  preview={{
                    toolbarRender: (
                      _,
                      {
                        image: { url },
                        transform: { scale },
                        actions: { onFlipY, onFlipX, onRotateLeft, onRotateRight, onZoomOut, onZoomIn, onReset },
                      },
                    ) => (
                      <Space size={18} className="toolbar-wrapper">
                        <DownloadOutlined onClick={() => onDownload(url)} />
                        <SwapOutlined rotate={90} onClick={onFlipY} />
                        <SwapOutlined onClick={onFlipX} />
                        <RotateLeftOutlined onClick={onRotateLeft} />
                        <RotateRightOutlined onClick={onRotateRight} />
                        <ZoomOutOutlined disabled={scale === 1} onClick={onZoomOut} />
                        <ZoomInOutlined disabled={scale === 50} onClick={onZoomIn} />
                        <UndoOutlined onClick={onReset} />
                      </Space>
                    ),
                  }}
                />
                <div
                  className="cursor-pointer text-xs text-primary py-0.5 px-2 mt-2 rounded-lg border border-dashed border-green-400 w-fit"
                  onClick={handleCreateArticles}
                >
                  Tạo bài viết
                </div>
              </div>
            ) : (
              title
            )}
          </div>
        </div>
        {role !== convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)?.toLowerCase() && (
          <div className="text-white font-semibold text-sm rounded w-9 h-9 bg-[#10a37f] flex justify-center items-center uppercase">
            {authInformation?.name?.charAt(0)}
          </div>
        )}
      </div>
    </li>
  );
};

export default ItemMessageImage;
