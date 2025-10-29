'use client';

import type { ChangeEvent, FC } from 'react';

import type { InputTypingRefType } from '@/types/components';

import { Button, Spin } from 'antd';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import {
  changeBackground,
  createImageSelector,
  getHistoryRemoveImage,
  getImageDetail,
  removeResponseUploadBackground,
  updateHistoryRemoveImage,
  uploadImageBot,
} from '@/api/create-image';
import {
  convertRoleChatConversationFromValueToName,
  GenFileType,
  RoleChatConversation,
  TypeChangeValueAddUpload,
} from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';

// import { InputTyping } from '@/views/ChatWithAssistant/SmartPdfAssistant/InputTyping';
import { ListMessageImage } from './ListMessageImage';

import closeIcon from '@/assets/icons/close-icon-NGC4VEGW.svg';
import imagePicture from '@/assets/images/picture.png';

import { PRIVATE_ROUTERS } from '@/config/routers';
import { tripleDESDecryptText } from '@/utils';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'nextjs-toploader/app';
import cssModuleClasses from './RemoveBackground.module.scss';

const RemoveBackground: FC = () => {
  const t = useTranslations('CreateImagePage');

  const nextSearchParams = useSearchParams();
  const nextRouter = useRouter();
  const dispatch = useAppDispatch();

  const {
    responseUploadRemoveBackground,
    pendingRemoveBackground,
    responseHistoryRemoveImage,
    pendingGetRemoveImages,
    responseGetImageDetail,
  } = useAppSelector(createImageSelector);

  const textareaRef = useRef<InputTypingRefType>(null);
  const [disableSend, setDisableSend] = useState<boolean>(false);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>): void => {
    if (e.target.files && e.target.files.length > 0) {
      dispatch(uploadImageBot({ type: TypeChangeValueAddUpload.REMOVE_BG, payload: e.target.files[0] }));
    }
  };

  const handleRemoveImage = (): void => {
    dispatch(removeResponseUploadBackground(undefined));
  };

  const handleSendImage = (): void => {
    if (textareaRef.current && textareaRef.current.getValue()) {
      if (nextSearchParams.has('i')) {
        nextRouter.push(`${PRIVATE_ROUTERS.CREATE_IMAGE.REMOVE_BACKGROUND.INDEX}`);
      }
      const message = textareaRef.current.getValue();

      textareaRef.current.clearValue();
      setDisableSend(false);

      const imageUrl =
        responseGetImageDetail &&
        responseGetImageDetail.pathFile &&
        JSON.parse(responseGetImageDetail?.pathFile as string).generated_images;

      dispatch(
        updateHistoryRemoveImage({
          role: convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_USER)!.toLowerCase(),
          title: message,
        }),
      );

      dispatch(
        changeBackground({
          prompt: message,
          promptVi: message,
          url: responseUploadRemoveBackground?.originUrl
            ? responseUploadRemoveBackground?.originUrl
            : responseGetImageDetail?.pathFile
            ? imageUrl[0].url
            : null,
        }),
      );
    }
  };

  // const handleKeyUpInputMessage = useCallback((e: KeyboardEvent<HTMLTextAreaElement>): void => {
  //   e.stopPropagation();
  //   if (textareaRef.current) {
  //     if (textareaRef.current.getValue()) {
  //       setDisableSend(true);
  //     } else {
  //       setDisableSend(false);
  //     }
  //   }
  // }, []);

  // gửi tin nhắn có hình ảnh -> hình ảnh lấy từ phần tạo hình ảnh
  useEffect(() => {
    if (nextSearchParams.has('i') && nextSearchParams.get('i')) {
      dispatch(
        getImageDetail({
          id: Number(window.decodeURIComponent(tripleDESDecryptText(nextSearchParams.get('i')!) as string)),
        }),
      );
    }
  }, [nextSearchParams.get('i')]);

  useEffectOnce(() => {
    dispatch(getHistoryRemoveImage({ page: 0, type: GenFileType.REMOVE_BACKGROUND }));
    return () => {
      dispatch(removeResponseUploadBackground(undefined));
    };
  });

  return (
    <div className={`flex ${cssModuleClasses['box-chat-body-wrapper']}`}>
      <div className={`relative ${cssModuleClasses['box-message-wrapper']}`}>
        {pendingGetRemoveImages ? (
          <div className="flex items-center justify-center h-full flex-col">
            <Spin />
          </div>
        ) : responseHistoryRemoveImage && responseHistoryRemoveImage.length <= 0 ? (
          <div className="flex items-center justify-center h-full flex-col">
            <Image src={imagePicture} alt="No data" className="w-10 h-10 lg:w-32 lg:h-32" />
            <div>{t('text_no_data')}</div>
          </div>
        ) : (
          <div className={cssModuleClasses['box-message']}>
            <ListMessageImage />
          </div>
        )}
      </div>

      <div className={` ${cssModuleClasses['box-chat-typing-wrapper']}`}>
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <div className="w-full lg:min-w-64">
            <div className="transition-colors rounded-lg border border-dashed border-green-400 min-h-10 relative">
              <label htmlFor="file-input" className="cursor-pointer absolute w-full h-full "></label>
              <input id="file-input" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              <div className="text-center flex flex-col items-center justify-center min-h-10 h-full hover:bg-green-50 rounded-lg cursor-pointer">
                {responseUploadRemoveBackground || responseGetImageDetail?.pathFile ? (
                  <div className="flex py-1 relative">
                    <Image
                      width={100}
                      height={100}
                      className="object-cover rounded-lg"
                      src={
                        responseUploadRemoveBackground?.originUrl ||
                        JSON.parse(responseGetImageDetail?.pathFile as string).generated_images[0].url
                      }
                      alt=""
                      unoptimized
                    />
                    <div className={`${cssModuleClasses['close-icon']}`} onClick={handleRemoveImage}>
                      <Image src={closeIcon} alt="" width={20} height={20} />
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <span className="text-primary text-sm font-bold">{t('text_click_upload')}&nbsp;</span>
                      <span className="text-sm text-[#6f6e6e]">{t('text_or_drag_drop')}</span>
                    </div>
                    <div className="text-xs text-[#6f6e6e]">
                      <span>{t('text_remove_background')}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
            {/* <InputTyping
              placeholderText={t('text_ideas')}
              onKeyDown={() => {}}
              onKeyUp={handleKeyUpInputMessage}
              ref={textareaRef}
            /> */}
          </div>
          <div className={`flex gap-x-1 self-end ml-auto ${cssModuleClasses['button-send-message']}`}>
            <Button
              type="primary"
              loading={pendingRemoveBackground}
              disabled={
                (responseUploadRemoveBackground || responseGetImageDetail?.pathFile) && disableSend ? false : true
              }
              onClick={handleSendImage}
            >
              {t('text_generate')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RemoveBackground;
