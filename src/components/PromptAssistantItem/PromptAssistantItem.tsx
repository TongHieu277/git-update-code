import { NEXT_PUBLIC_URL_IMAGE } from '@/config/constants';
import { PromptWordSpaceType, PromptWorkflowType } from '@/config/enum';
import { usePathname } from '@/i18n/routing';
import { GetPromptAssistantRes } from '@/types/api/prompt';
import { PromptAssistantItemProps } from '@/types/components';
import { convertToInternationalCurrencySystem, tripleDESEncryptText } from '@/utils';
import { saveLocalHistoryPage } from '@/utils/saveLocalHistoryPage';
import { Popconfirm, Popover } from 'antd';
import dayjs from 'dayjs';
import Image from 'next/image';
import { FC, useState } from 'react';

import { authSelector } from '@/api/auth';
import iconDate from '@/assets/icons/board.svg';
import iconEdit from '@/assets/icons/edit.png';
import iconHearted from '@/assets/icons/hearted.svg';
import iconHeart from '@/assets/icons/icon-heart.svg';
import iconComment from '@/assets/icons/icon_comment.svg';
import iconTrash from '@/assets/icons/recycle-bin.png';
import iconDefault from '@/assets/images/ic_img_avatar.svg';

import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppSelector } from '@/hooks';
import { faEllipsis } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRouter } from 'nextjs-toploader/app';
import { useTranslations } from 'next-intl';

const { INDEX, SMART_ASSISTANT, SMART_ASSISTANT_BY_AI, SMART_ASSISTANT_IMAGE } = PRIVATE_ROUTERS.CHAT_WITH_ASSISTANT;

const PromptAssistantItem: FC<PromptAssistantItemProps> = ({
  item,
  handleSeeDetail,
  handleSetHeart,
  handleDelete,
  type,
}) => {
  const { authInformation } = useAppSelector(authSelector);

  const pathName = usePathname();
  const nextRouter = useRouter();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const handleNextPrompt = (item: GetPromptAssistantRes) => {
    const encryptPromptId = window.encodeURIComponent(tripleDESEncryptText(item.id.toString())!);
    saveLocalHistoryPage(pathName);

    if (item.type === PromptWorkflowType.GPT) {
      nextRouter.push(`${INDEX}${SMART_ASSISTANT_BY_AI}/${encryptPromptId}`);
    } else if (item.type === PromptWorkflowType.IMAGE) {
      nextRouter.push(`${INDEX}${SMART_ASSISTANT_IMAGE}/${encryptPromptId}`);
    } else if (item.type === PromptWorkflowType.PROMPT_WORKFLOW || item.type === PromptWorkflowType.VIDEO) {
      nextRouter.push(`${INDEX}${SMART_ASSISTANT}/${encryptPromptId}`);
    }
  };

  const t = useTranslations('WorkSpace');

  return (
    <div className="flex flex-col gap-3 mb-5" onClick={() => handleNextPrompt(item)}>
      <div className="flex items-center gap-2 justify-center ">
        <div className="bg-[#FFFEDA] rounded-full w-8 h-8 flex justify-center items-center">
          <Image src={`${NEXT_PUBLIC_URL_IMAGE}${item.category?.imageUrl}`} alt="" width={15} height={15} />
        </div>

        <span
          className="text-[#1A1A1A] font-bold flex-1 line-clamp-1 text-left text-sm md:text-base lg:text-base"
          title={item.titleVi}
        >
          {item.titleVi}
        </span>
      </div>
      <div className="cursor-pointer flex flex-col gap-3 text-start border border-solid border-[#E5E7EB] rounded-[10px] p-2 lg:p-4">
        <span
          className="text-[#838383] line-clamp-3 h-[63px] text-sm"
          title={JSON.parse(item.descriptionEn).description}
        >
          {JSON.parse(item.descriptionEn).description}
        </span>

        <div className="flex justify-between items-center gap-3">
          <Image src={iconDefault} alt="" width={15} height={15} className="rounded-full" />

          <div className="flex gap-1 items-center">
            <Image src={iconDate} alt="" />
            <span className="text-xs text-[#B9BBC1]">{dayjs(item.createdAt).format('MMM DD')}</span>
          </div>
          <div className="flex gap-1 items-center">
            <Image src={iconComment} alt="" />
            <span className="text-xs text-[#B9BBC1]">{convertToInternationalCurrencySystem(item.numberUse || 0)}</span>
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            <Popover
              overlayClassName="popover-action"
              open={isPopoverOpen}
              onOpenChange={setIsPopoverOpen}
              content={
                <div className="flex flex-col gap-2">
                  {item.userId === authInformation?.id && (
                    <>
                      {type !== PromptWordSpaceType.PROMPT_NORMAL && (
                        <>
                          {handleDelete && (
                            <Popconfirm
                              title={t('title_delete')}
                              onConfirm={() => {
                                handleDelete(item.id);
                                setIsPopoverOpen(false);
                              }}
                            >
                              <div className="flex gap-2 items-center hover:bg-gray-100 px-2 py-0.5 rounded cursor-pointer">
                                <Image src={iconTrash} alt="" width={14} />
                                <span>{t('delete')}</span>
                              </div>
                            </Popconfirm>
                          )}
                          <div
                            className="flex gap-2 items-center hover:bg-gray-100 px-2 py-0.5 rounded cursor-pointer"
                            onClick={() => {
                              handleSeeDetail(item.id);
                              setIsPopoverOpen(false);
                            }}
                          >
                            <Image src={iconEdit} alt="" width={14} />
                            <span>{t('edit')}</span>
                          </div>
                        </>
                      )}
                    </>
                  )}

                  <div
                    className="flex gap-2 items-center hover:bg-gray-100 px-2 py-0.5 rounded cursor-pointer"
                    onClick={(e) => {
                      handleSetHeart(e, item, type);
                      setIsPopoverOpen(false);
                    }}
                  >
                    <Image src={item.saved ? iconHearted : iconHeart} alt="" />
                    <span>{item.saved ? t('unsave') : t('save')}</span>
                  </div>
                </div>
              }
            >
              <FontAwesomeIcon icon={faEllipsis} className="text-[#838383] text-base" />
            </Popover>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromptAssistantItem;
