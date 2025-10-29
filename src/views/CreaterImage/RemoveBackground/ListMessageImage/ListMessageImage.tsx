import { createImageSelector } from '@/api/create-image';
import { useAppSelector } from '@/hooks';
import { FC, Fragment, ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import logoBotAI from '@/assets/icons/brain_logo_white.svg';

import Image from 'next/image';
import { ItemMessageImage } from './ItemMessageImage';
import classes from './ListMessageImage.module.scss';

const ListMessageImage: FC = () => {
  const { pendingRemoveBackground, responseHistoryRemoveImage } = useAppSelector(createImageSelector);

  const boxMessageRef = useRef<HTMLUListElement>(null);
  const [isPendingListionSocketIO, setIsPendingListionSocketIO] = useState<boolean>(false);

  const renderLogoChatbot = useMemo((): ReactNode => {
    return (
      <div className="bg-[#fca402] rounded w-9 h-9 flex justify-center items-center">
        <Image src={logoBotAI} alt="" width={25} height={25} />
      </div>
    );
  }, []);

  const handleScrollToBottomBoxMessage = (): void => {
    if (boxMessageRef.current) {
      boxMessageRef.current.lastElementChild?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect((): void => {
    if (pendingRemoveBackground && !isPendingListionSocketIO) {
      setIsPendingListionSocketIO(true);
    } else {
      setIsPendingListionSocketIO(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingRemoveBackground]);

  useEffect((): void => {
    if (responseHistoryRemoveImage && responseHistoryRemoveImage.length > 0) {
      handleScrollToBottomBoxMessage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseHistoryRemoveImage]);

  return (
    <ul className={`flex flex-col items-start overflow-hidden ${classes['message-list']}`} ref={boxMessageRef}>
      {responseHistoryRemoveImage?.map((item, index) => (
        <Fragment key={index}>
          <ItemMessageImage {...item} logoBot={renderLogoChatbot} />
        </Fragment>
      ))}

      {isPendingListionSocketIO && (
        <li className={`${classes['message-item']} gap-2 flex flex-row items-center my-3 justify-start w-full`}>
          {renderLogoChatbot}

          <div className={classes['message-item-content-message']}>
            <div
              className={`break-words  ${classes['message-item-content--bot']} ${classes['message-item-content--pending']}`}
            >
              <span>.</span>
              <span>.</span>
              <span>.</span>
            </div>
          </div>
        </li>
      )}
    </ul>
  );
};

export default ListMessageImage;
