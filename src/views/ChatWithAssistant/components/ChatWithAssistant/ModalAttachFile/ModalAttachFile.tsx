'use client';

import { FC, useEffect, useRef } from 'react';
import { useBoolean } from 'usehooks-ts';

import { uploadFileByChat } from '@/api/chat';
import { ChatSource } from '@/config/enum';
import { useAppDispatch } from '@/hooks';
import { faMicrophone, faUpload } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import cssModuleClasses from './ModalAttachFile.module.scss';

const VideoRecordingDialog = dynamic(() => import('../ModalRecord/ModalRecord'), { ssr: false });

const ModalAttachFile: FC<{ keyChatBot: number | string; onClose: () => void }> = ({ keyChatBot, onClose }) => {
  const t = useTranslations('ChatPage');
  const dispatch = useAppDispatch();

  const modalRef = useRef<HTMLDivElement>(null);

  const isModalRecord = useBoolean(false);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onClose();

      dispatch(uploadFileByChat({ file: file, source: Number(keyChatBot) }));
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleClickOutside = (event?: any) => {
    if (isModalRecord.value) return;

    if (modalRef.current && !modalRef.current.contains(event.target)) {
      onClose();
    }
  };

  const handleCloseModal = () => {
    isModalRecord.setFalse();
    onClose();
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isModalRecord.value]);

  return (
    <div className={cssModuleClasses['section-attach-file']} ref={modalRef}>
      <div className="py-2">
        <div className="mx-3 rounded-lg p-2 hover:bg-[#f5f5f5]">
          <label htmlFor="file-input" className="cursor-pointer flex items-center gap-2">
            <div className="w-5 flex justify-center">
              <FontAwesomeIcon icon={faUpload} />
            </div>
            {t('text_upload_file')}
          </label>
          <input id="file-input"
           type="file" 
           accept=".pdf, .jpg, .jpeg, .png"
           style={{ display: 'none' }} onChange={handleImageChange} />
        </div>
        {keyChatBot !== ChatSource.GPT && (
          <>
            <div
              className="mx-3 flex rounded-lg items-center gap-2 p-2 hover:bg-[#f5f5f5]  cursor-pointer"
              onClick={() => isModalRecord.setTrue()}
            >
              <div className="w-5 flex justify-center">
                <FontAwesomeIcon icon={faMicrophone} />
              </div>
              {t('text_title_record_audio')}
            </div>
            {/* <UploadFileGoogleDrive onCancel={handleCloseModal} /> */}
          </>
        )}
      </div>

      <VideoRecordingDialog isOpen={isModalRecord.value} onCancel={handleCloseModal} />
    </div>
  );
};

export default ModalAttachFile;
