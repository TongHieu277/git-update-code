import Image from 'next/image';
import { FC, memo, useEffect, useState } from 'react';
import styles from './UrlPreview.module.scss';

const UrlPreview: FC<{ url: string; smallLink?: boolean; handleClickLink: (data: string) => void }> = ({
  url,
  smallLink,
  handleClickLink,
}) => {
  const [dataPreview, setDataPreview] = useState<
    { description: string; favicon: string; image: string; title: string; type: string } | undefined
  >();
  const [spinner, setSpinner] = useState(false);

  const handleClick = () => {
    if (!spinner) {
      handleClickLink(url);
    }
  };

  useEffect(() => {
    if (url) {
      const fetchData = async () => {
        setSpinner(true);
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_API_URL}api/v1/chat-bot/get-url-info?url=${url}`);
        response
          .json()
          .then(({ data }) => {
            setDataPreview(data);
            setSpinner(false);
          })
          .catch(() => setDataPreview(undefined));
      };
      if (!spinner) {
        fetchData();
      }
    }
  }, []);

  return (
    <div
      className={`flex rounded-[10px] border border-stone-300 border-solid w-4/5 hover:text-blue-400 min-h-[130px] ${
        styles.UrlPreview
      } ${smallLink && 'w-full'} max-w-[45vw]`}
      onClick={handleClick}
    >
      {spinner ? (
        <div className={`animate-pulse flex w-full ${smallLink && 'flex-col'}`}>
          <div
            className={`bg-slate-300 h-[130px]  ${
              smallLink ? 'w-full rounded-ss-[10px] rounded-se-[10px]' : 'w-[130px] rounded-s-[10px]'
            } `}
          ></div>
          <div className="flex-auto mx-2 space-y-6 py-1 flex flex-col justify-center">
            <div className="h-3 bg-slate-300 rounded"></div>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-4">
                <div className="h-3 bg-slate-300 rounded col-span-2"></div>
                <div className="h-3 bg-slate-300 rounded col-span-1"></div>
              </div>
              <div className="h-3 bg-slate-300 rounded"></div>
            </div>
          </div>
        </div>
      ) : (
        dataPreview &&
        (smallLink ? (
          <div className="flex flex-col w-full overflow-hidden">
            <div className="bg-white rounded-ss-[10px] rounded-se-[10px] py-1">
              <Image
                src={dataPreview.image && dataPreview.image.length > 0 ? dataPreview.image : dataPreview.favicon}
                width={170}
                height={170}
                alt=""
                className={`${styles.ImagePreview} mx-auto`}
                // onError={(e) =>
                //   e.type === 'error' &&
                //   dataPreview &&
                //   setDataPreview((prev) => prev && { ...prev, image: prev?.favicon })
                // }
              />
            </div>{' '}
            <div className="text-black bg-white border-t border-stone-300 border-solid p-2 flex flex-col justify-center overflow-hidden w-full  rounded-es-[10px] rounded-ee-[10px]">
              <div className={`text-lg ${styles.TextUrlPreviewSmall} truncate w-full`}>{dataPreview.title}</div>
              <div className={`my-2 text-sm ${styles.TextUrlPreviewSmall} line-clamp-2`}>{dataPreview.description}</div>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-s-[10px]">
              <Image
                src={dataPreview.image && dataPreview.image.length > 0 ? dataPreview.image : dataPreview.favicon}
                width={170}
                height={170}
                alt=""
                className={styles.ImagePreview}
                // onError={(e) =>
                //   e.type === 'error' &&
                //   dataPreview &&
                //   setDataPreview((prev) => prev && { ...prev, image: prev?.favicon })
                // }
              />
            </div>
            <div className="text-black p-2 flex flex-col justify-center overflow-hidden w-full">
              <div className={`text-xl ${styles.TextUrlPreview} truncate w-full`}>{dataPreview.title}</div>
              <div className={`py-2 ${styles.TextUrlPreview} line-clamp-2`}>{dataPreview.description}</div>
            </div>
          </>
        ))
      )}
    </div>
  );
};
export default memo(UrlPreview);
