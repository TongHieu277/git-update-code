import { Button, Modal, ModalProps } from 'antd';
import { FC, MouseEvent, useState } from 'react';

import Image from 'next/image';

import cssModuleClasses from './ModalCreateNew.module.scss';

import imageAssistant from '@/assets/images/image_assistaint.png';
import imageChatPlatform from '@/assets/images/image_chat_ai.png';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useResize } from '@/hooks';
import { ModalAddBot } from '@/views/TrainBot/ModalAddBot';
import clsx from 'clsx';
import { useRouter } from 'nextjs-toploader/app';
import { useBoolean } from 'usehooks-ts';

const CREATE = 'CREATE';

const ModalCreateNew: FC<ModalProps> = ({ ...props }) => {
  const nextRouter = useRouter();
  const isShowCreateBot = useBoolean(false);
  const { screenWidth } = useResize();

  const [dataCreateBot, setDataCreateBot] = useState<string | undefined>(undefined);

  const handleBtn = (key?: string) => {
    if (props.onCancel) {
      props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
      if (key === CREATE) {
        setDataCreateBot(CREATE);
        isShowCreateBot.setTrue();
      } else {
        nextRouter.push(
          `${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.INDEX}${PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT.CHAT_WITH_CHATGPT}`,
        );
      }
    }
  };

  const handleCloseModal = () => {
    isShowCreateBot.setFalse();
    setDataCreateBot(undefined);
  };

  return (
    <>
      <Modal
        {...props}
        footer={null}
        title="Tạo mới"
        width={screenWidth > 768 ? '50%' : '100%'}
        className={cssModuleClasses['modal-create']}
      >
        <div className="flex justify-between gap-3 flex-col lg:flex-row">
          <div
            className={clsx(
              cssModuleClasses['child-item'],
              'cursor-pointer rounded-lg border border-solid border-[#52649a21] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.08),_0_8px_24px_0_rgba(0,0,0,0.04)]',
            )}
          >
            <div className="px-2 pt-2 pb-4 flex flex-col items-center">
              <div className="mb-5">
                <Image src={imageAssistant} alt="" height={240} className="w-full rounded-lg object-cover" />
              </div>

              <div className="mb-1 text-xl font-medium">Trợ lý ảo AI</div>
              <div className={cssModuleClasses['title-des']}>
                Trợ lý ảo là AI hỗ trợ tự động hóa tác vụ, cung cấp thông tin và tương tác thông minh.
              </div>
              <div className={cssModuleClasses['btn-create']}>
                <Button type="primary" className="w-20" onClick={() => handleBtn(CREATE)}>
                  Tạo
                </Button>
              </div>
            </div>
          </div>

          <div
            className={clsx(
              cssModuleClasses['child-item'],
              'cursor-pointer rounded-lg border border-solid border-[#52649a21] hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.08),_0_8px_24px_0_rgba(0,0,0,0.04)]',
            )}
          >
            <div className="px-2 pt-2 pb-4 flex flex-col items-center">
              <div className="mb-5">
                <Image src={imageChatPlatform} alt="" height={240} className="w-full rounded-lg object-cover" />
              </div>

              <div className="mb-1 text-xl font-medium">Chat AI tất cả trong một</div>
              <div className={cssModuleClasses['title-des']}>
                Kết nối và sử dụng đồng thời nhiều mô hình AI trên một nền tảng.
              </div>
              <div className={cssModuleClasses['btn-create']}>
                <Button type="primary" className="w-20" onClick={() => handleBtn()}>
                  Chat
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <ModalAddBot isOpen={isShowCreateBot.value} onCancel={handleCloseModal} dataCreateBot={dataCreateBot} />
    </>
  );
};

export default ModalCreateNew;
