import { MarkdownMessageProps } from '@/types/components';
import { FC } from 'react';

import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { prism } from 'react-syntax-highlighter/dist/esm/styles/prism';

import 'highlight.js/styles/github.css';
import 'katex/dist/katex.min.css';

import { Image, message } from 'antd';

import { convertRoleChatConversationFromValueToName, RoleChatConversation } from '@/config/enum';
import cssModuleClasses from './MarkdownMessage.module.scss';

const MarkdownMessage: FC<MarkdownMessageProps> = ({ content, role }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleCopied = (code: any) => {
    navigator.clipboard.writeText(code);
    message.success('Copied success');
  };

  const processedText = (message: string) => {
    return message
      .replace(/\\\[/g, '$$$') // Replace all occurrences of \[ with $$
      .replace(/\\\]/g, '$$$') // Replace all occurrences of \] with $$
      .replace(/\\\(/g, '$$$') // Replace all occurrences of \( with $$
      .replace(/\\\)/g, '$$$'); // Replace all occurrences of \) with $$
  };

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkBreaks, remarkMath]}
      rehypePlugins={[rehypeRaw, rehypeKatex]}
      className={`${cssModuleClasses['replyText']} ${
        role !== convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
          ? cssModuleClasses['reply_text-user']
          : ''
      }`}
      // skipHtml={true}
      components={{
        code: ({ children, className }) => {
          const match = /language-(\w+)/.exec(className || '');
          const isCodeBlock = className && className.startsWith('language-');

          return match && isCodeBlock ? (
            <div className={cssModuleClasses['css-code']}>
              <div className="text-[#5d5d5d] text-xs px-4 py-2">{match[1]}</div>
              <div
                className="flex gap-1 absolute top-2 right-4 items-center cursor-pointer"
                onClick={() => handleCopied(String(children).replace(/\n$/, ''))}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="icon-sm"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M7 5C7 3.34315 8.34315 2 10 2H19C20.6569 2 22 3.34315 22 5V14C22 15.6569 20.6569 17 19 17H17V19C17 20.6569 15.6569 22 14 22H5C3.34315 22 2 20.6569 2 19V10C2 8.34315 3.34315 7 5 7H7V5ZM9 7H14C15.6569 7 17 8.34315 17 10V15H19C19.5523 15 20 14.5523 20 14V5C20 4.44772 19.5523 4 19 4H10C9.44772 4 9 4.44772 9 5V7ZM5 9C4.44772 9 4 9.44772 4 10V19C4 19.5523 4.44772 20 5 20H14C14.5523 20 15 19.5523 15 19V10C15 9.44772 14.5523 9 14 9H5Z"
                    fill="#5d5d5d"
                  ></path>
                </svg>
                {/* <Image src={iconCopy} alt="" className="w-4 h-4" /> */}
                <span className="text-[#5d5d5d]">Copy</span>
              </div>
              <SyntaxHighlighter style={prism} language={match[1]} PreTag="div">
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            </div>
          ) : (
            <SyntaxHighlighter style={prism} language={'html'}>
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          );
        },
        a: (props) => {
          if (['jpg', 'png', 'jpeg', 'webp', 'svg'].some((item) => props.href?.includes(item)) && props.href) {
            return <Image className="w-2/5 cursor-pointer" src={props.href} alt="" style={{ width: '40%' }} />;
          }
          return <a {...props} target="_blank" rel="noopener noreferrer" />;
        },
        img: (props) => <Image className="w-2/5 cursor-pointer" src={props.src} style={{ width: '40%' }} />,
      }}
    >
      {typeof content === 'string' && content.trim() !== ''
        ? processedText(content)
        : role === convertRoleChatConversationFromValueToName(RoleChatConversation.ROLE_ASSISTANT)
        ? ''
        : 'Không có bản ghi'}
    </ReactMarkdown>
  );
};

export default MarkdownMessage;
