import type { ConversationItem } from '@/types/api/chat';
import type { FC, KeyboardEvent } from 'react';

import { Form, Input } from 'antd';
import { createHash } from 'crypto';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

import { addAssistantItem } from '@/api/chat';
import { KEY_CAKEAI_CHAT } from '@/config/constants';
import { useAppDispatch } from '@/hooks';

import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import styles from './InputContainer.module.scss';

const InputContainer: FC<{ chatBotMessage: ConversationItem; handleScrollBottomBoxChat: () => void }> = ({
  chatBotMessage,
}) => {
  const [form] = Form.useForm();
  const translation = useTranslations('ChatPage');
  const dispatch = useAppDispatch();

  const isHoldShiftKey = useRef<boolean>(false);
  const isCompleteAssistantTyping = useRef<boolean>(true);
  const buttonSendMessageRef = useRef<HTMLDivElement>(null);

  const onChangeKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // if (event.key === 'Shift') {
    //   setIsKeyDownShift(true);
    // }
    // if (event.key === 'Enter') {
    //   if (screenWidth && screenWidth < 576 ? true : isKeyDownShift) {
    //     setValueInput({ content: valueInput.content + '\n', title: valueInput.title + '\n' });
    //   } else {
    //     event.preventDefault();
    //     sendChat();
    //   }
    // }
    const inputTypingElement = event.target as HTMLTextAreaElement;

    if (event.key === 'Shift') {
      isHoldShiftKey.current = true;
    } else if (event.key === 'Enter') {
      if (inputTypingElement?.value?.trim()) {
        if (!isHoldShiftKey.current && isCompleteAssistantTyping.current) {
          event.preventDefault();
          event.stopPropagation();

          handleSendMessage();
        }
      } else {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  };

  const onChangeKeyUp = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const inputTypingElement = event.target as HTMLTextAreaElement;

    if (event.key === 'Shift' && isHoldShiftKey.current) {
      isHoldShiftKey.current = false;
    }

    if (inputTypingElement) {
      if (inputTypingElement.value?.trim()) {
        if (
          buttonSendMessageRef.current &&
          buttonSendMessageRef.current.classList.contains(styles['button-send-message--disabled'])
        ) {
          buttonSendMessageRef.current.classList.remove(styles['button-send-message--disabled']);
        }
      } else if (
        buttonSendMessageRef.current &&
        !buttonSendMessageRef.current.classList.contains(styles['button-send-message--disabled'])
      ) {
        buttonSendMessageRef.current.classList.add(styles['button-send-message--disabled']);
      }
    }
  };

  const handleSendMessage = () => {
    if (form.getFieldValue('content')?.trim()) {
      isCompleteAssistantTyping.current = false;
      const contentBase64 = Buffer.from(form.getFieldValue('content').trim(), 'utf8')
        .toString('base64')
        .replaceAll(' ', '+');
      const dataString = contentBase64 + chatBotMessage.chatId + KEY_CAKEAI_CHAT;
      const hash = createHash('sha256').update(dataString).digest('hex');

      dispatch(addAssistantItem({ chatId: chatBotMessage.chatId, content: contentBase64, hash }))
        .unwrap()
        .then((data) => {
          if (data) {
            form.setFieldsValue({ content: undefined });
            isCompleteAssistantTyping.current = true;

            if (
              buttonSendMessageRef.current &&
              !buttonSendMessageRef.current.classList.contains(styles['button-send-message--disabled'])
            ) {
              buttonSendMessageRef.current.classList.add(styles['button-send-message--disabled']);
            }
          }
        });
    }
  };

  return (
    <div className="py-3">
      <Form form={form}>
        <div className="flex items-center justify-between w-full px-16">
          <div
            className={`flex flex-auto flex-col w-full flex-grow relative rounded-[8px] bg-[#fff] ${styles['input-group__input-box']}`}
          >
            <div className={styles['input-typing__wrap']}>
              <Form.Item name="content" className={styles['input-typing__input']}>
                <Input.TextArea
                  autoSize={false}
                  onKeyDown={onChangeKeyDown}
                  onKeyUp={onChangeKeyUp}
                  placeholder={translation('text_input_type_a_message')}
                />
              </Form.Item>

              <div
                className={`flex items-center justify-center cursor-pointer ${styles['button-send-message']} ${styles['button-send-message--disabled']}`}
                onClick={() => {
                  handleSendMessage();
                }}
                ref={buttonSendMessageRef}
              >
                <FontAwesomeIcon icon={faPaperPlane} className="text-white" />
              </div>
            </div>
            {/* <button
              onClick={() => sendChat()}
              className="top-[50%] flex items-center justify-center border-none rounded-full translate-y-[-50%] absolute bottom-3 right-2 focus:outline-none text-[#343541] w-[30px] h-[30px]"
            >
              <FontAwesomeIcon icon={faPaperPlane} className="text-white" />
              <Image
                src={valueInput.content.length === 0 ? sendIconBlack : sendIconGreen}
                alt="send-icon"
                width={20}
                height={20}
              />
            </button> */}
          </div>
        </div>
      </Form>
    </div>
  );
};
export default InputContainer;
