/* eslint-disable @typescript-eslint/no-explicit-any */

import { Button, Image } from 'antd';
import { FC, memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import styles from './MemoUrlPreview.module.scss';
import { UrlPreview } from './UrlPreview';

const MemoUrlPreview: FC<{
  content: string;
  smallLink?: boolean;
  handleClickLink?: (data: string) => void;
  source?: any;
}> = ({ content, smallLink, handleClickLink, source }) => {
  const dataContent = useMemo(() => {
    return content;
  }, [content]);
  const validateEmail = (email: string) => {
    if (/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
      return true;
    }

    return false;
  };

  const handleClickPage = (
    filePath: any,
    pageLabel: any,
    // searchQuery: any,
  ) => {
    const pdfUrl = `${process.env.NEXT_PUBLIC_BASE_API_URL}api/v1/public/${filePath}#page=${pageLabel}`;
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          br: 'br',

          a: (props) =>
            ['jpg', 'png', 'jpeg', 'webp', 'svg'].some((item) => props.href?.includes(item)) && props.href ? (
              <Image className="w-full cursor-pointer" src={props.href} alt="" />
            ) : validateEmail(String(props.href?.replace('mailto:', ''))) ? (
              <a style={{ textDecoration: 'underline' }} target="_blank" rel="noopener noreferrer" href={props.href}>
                {String(props.href?.replace('mailto:', ''))}
              </a>
            ) : (
              handleClickLink && (
                <UrlPreview url={String(props.href)} smallLink={smallLink} handleClickLink={handleClickLink} />
              )
            ),

          img: (props) => props.src && <Image className="w-full cursor-pointer" src={props.src} />,
        }}
        className={`${styles.replyText} reply-text whitespace-pre-line`}
      >
        {dataContent}
      </ReactMarkdown>
      {Array.isArray(source) && source.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {source.map((item, index) => (
            <Button className="mt-2" key={index} onClick={() => handleClickPage(item.file_path, item.page_label)}>
              Page {item.page_label}
            </Button>
          ))}
        </div>
      )}

      {/* <ModalShowFilePdf isOpen={isShowFilePdf.value} onCancel={isShowFilePdf.setFalse} dataItemPdf={dataItemPdf} /> */}
    </>
  );
};

export default memo(MemoUrlPreview);
