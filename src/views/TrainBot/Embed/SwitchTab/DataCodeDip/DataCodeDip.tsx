import type { FC } from 'react';

import type { GetAllChatBotResponse } from '@/types/api/chat';

import { message } from 'antd';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { authSelector } from '@/api/auth';
import { PackageType } from '@/config/enum';
import { useAppSelector, useEffectOnce } from '@/hooks';
import { copyToClipboard, tripleDESEncryptText } from '@/utils';

import { chatSelector } from '@/api/chat';
import styles from './styles.module.scss';

const DataCodeDip: FC<{ recorDataChatBot?: GetAllChatBotResponse }> = ({ recorDataChatBot }) => {
  const htmlCodeElementRef = useRef<HTMLElement>(null);
  const { authInformation } = useAppSelector(authSelector);
  const { responseDetailBot } = useAppSelector(chatSelector);
  const translation = useTranslations('TrainBot');
  const [hostname, setHostname] = useState<string | undefined>(undefined);

  const handleCopyToClipboard = (): void => {
    if (
      htmlCodeElementRef.current &&
      htmlCodeElementRef.current.textContent &&
      htmlCodeElementRef.current.textContent?.trim() !== ''
    ) {
      copyToClipboard(htmlCodeElementRef.current.textContent.trim());

      message.success(translation('embed_script_text_15'));
    } else {
      message.warning(translation('embed_script_text_16'));
    }
  };

  const handleClickOpen = () => {
    if (responseDetailBot) {
      window.open(
        `https://chatbot.cakeai.vn/dist/index.html?token=${window.encodeURIComponent(
          tripleDESEncryptText(responseDetailBot.code) as string,
        )}`,
        'blank',
      );
    }
  };

  useEffectOnce(() => {
    setHostname(window.location.origin);
  });

  return (
    <div>
      <div className="mb-10">
        <p className={`text-gray-7 text-md mb-2 font-medium ${styles.text_allowed}`}>
          {translation('embed_script_text_1')}
        </p>
        <p className={`text-gray-6 text-sm mb-2 ${styles.text_websites}`}>{translation('embed_script_text_2')}</p>
        <p className={styles.text_need}>
          {translation('embed_script_text_3')}

          {/* <a className="underline underline-offset-4 cursor-pointer" onClick={() => router.push('/payment')}>
              {translation('embed_script_text_4')}
            </a> */}
        </p>
        {authInformation?.packageId === PackageType.PACKAGE_FREE ||
        authInformation?.packageId === PackageType.PACKAGE_PRO ||
        authInformation?.packageId === PackageType.PACKAGE_PLUS ||
        dayjs(authInformation?.expirationDate).isBefore(dayjs()) ? (
          <></>
        ) : (
          <div className="mt-3 cursor-pointer hover:text-[#10a37f] underline" onClick={handleClickOpen}>
            Link thử nghiệm
          </div>
        )}
      </div>
      <div className={styles.data_code_snippets}>
        {authInformation?.packageId === PackageType.PACKAGE_FREE ||
        authInformation?.packageId === PackageType.PACKAGE_PRO ||
        authInformation?.packageId === PackageType.PACKAGE_PLUS ||
        dayjs(authInformation?.expirationDate).isBefore(dayjs()) ? (
          <div></div>
        ) : (
          <div className="relative flex justify-end left-[-5px] top-10 ">
            <button className="bg-white px-3 py-2" onClick={handleCopyToClipboard}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                aria-hidden="true"
                className="text-gray-600 h-4 w-4 focus:text-gray-700"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5A3.375 3.375 0 006.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0015 2.25h-1.5a2.251 2.251 0 00-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 00-9-9z"
                ></path>
              </svg>
            </button>
          </div>
        )}
        <pre className="bg-gray-800 text-xxs">
          <code
            className={`${styles['language-html']} ${styles['hljs']} ${styles['language-xml']}`}
            ref={htmlCodeElementRef}
          >
            {authInformation?.packageId === PackageType.PACKAGE_FREE ||
            authInformation?.packageId === PackageType.PACKAGE_PRO ||
            authInformation?.packageId === PackageType.PACKAGE_PLUS ||
            dayjs(authInformation?.expirationDate).isBefore(dayjs()) ? (
              <div className="p-10 backdrop-blur text-center text-base whitespace-pre-wrap">
                {authInformation?.packageId === PackageType.PACKAGE_FREE ||
                authInformation?.packageId === PackageType.PACKAGE_PLUS ||
                authInformation?.packageId === PackageType.PACKAGE_PRO
                  ? translation('embed_script_text_5')
                  : dayjs(authInformation?.expirationDate).isBefore(dayjs()) && translation('embed_script_text_6')}
              </div>
            ) : (
              <div className="p-2">
                <span className={styles['hljs-tag']}>
                  &lt;<span className={styles['hljs-name']}>script</span>&gt;
                </span>
                <span className={styles['language-javascript']}>
                  <br />
                  {'('}
                  <span className={styles['hljs-keyword']}>function</span> (
                  <span className={styles['hljs-params']}>w, d, s, o, f, js, fjs</span>) {'{'}
                  <br />
                  {'  '}w[<span className={styles['hljs-string']}>&quot;CakeAIChatbotApp_widget&quot;</span>] = o;
                  <br />
                  {'  '}w[o] =<br />
                  {'        '}w[o] ||
                  <br />
                  {'        '}
                  <span className={styles['hljs-keyword']}>function</span> (
                  <span className={styles['hljs-params']}></span>) {'{'}
                  <br />
                  {'          '}(w[o].<span className={styles['hljs-property']}>q</span> = w[o].
                  <span className={styles['hljs-property']}>q</span> || []).
                  <span className={`${styles['hljs-title']} ${styles['function_']}`}>push</span>(
                  <span className={`${styles['hljs-variable']} ${styles['language_']}`}>arguments</span>);
                  <br />
                  {'        '}
                  {'}'};<br />
                  {'  '}(js = d.
                  <span className={`${styles['hljs-title']} ${styles['function_']}`}>createElement</span>
                  (s)), (fjs = d.
                  <span className={`${styles['hljs-title']} ${styles['function_']}`}>getElementsByTagName</span>(s)[
                  <span className={styles['hljs-number']}>0</span>]);
                  <br />
                  {'  '}js.
                  <span className={styles['hljs-property']}>id</span> = o;
                  <br />
                  {'  '}js.
                  <span className={styles['hljs-property']}>src</span> = f;
                  <br />
                  {'  '}js.
                  <span className={styles['hljs-property']}>async</span>
                  &nbsp;=&nbsp;
                  <span className={styles['hljs-number']}>1</span>;
                  <br />
                  {/* {'  '}js. */}
                  {/* <span className={styles['hljs-property']}>type</span>
                    &nbsp;=&nbsp;
                    <span className={styles['hljs-string']}>&quot;module&quot;</span>;
                    <br /> */}
                  {'  '}js.
                  <span className={styles['hljs-property']}>crossOrigin</span>
                  &nbsp;=&nbsp;
                  <span className={styles['hljs-string']}>&quot;anonymous&quot;</span>;
                  <br />
                  {'  '}fjs.
                  <span className={styles['hljs-property']}>parentNode</span>.
                  <span className={`${styles['hljs-title']} ${styles['function_']}`}>insertBefore</span>(js, fjs);
                  <br />
                  {'})'}(<span className={`${styles['hljs-variable']} ${styles['language_']}`}>window</span>,{' '}
                  <span className={`${styles['hljs-variable']} ${styles['language_']}`}>document</span>,{' '}
                  <span className={styles['hljs-string']}>&quot;script&quot;</span>,{' '}
                  <span className={styles['hljs-title']}>&quot;CakeAIChatbotApp&quot;</span>,{' '}
                  <span className={styles['hljs-string']}>&quot;https://chatbot.84soft.vn/index.min.js&quot;,</span>{' '}
                  {/* <span className={styles['hljs-string']}>&quot;https://chatbot.84soft.vn/index.min.css&quot;</span> */}
                  );
                  <br />
                  <span className={`${styles['hljs-title']} ${styles['class_']}`}>CakeAIChatbotApp</span>
                  {'('}
                  <span className={styles['hljs-string']}>&quot;init&quot;</span>, {'{'}
                  <br />
                  {/* {'    '}
              <span className={styles['hljs-attr']}>serviceBaseUrl</span>:&nbsp;
              <span className={styles['hljs-string']}>&quot;https://api.writesonic.com&quot;</span>,
              <br /> */}
                  {'    '}
                  <span className={styles['hljs-attr']}>token</span>:&nbsp;
                  <span className={styles['hljs-string']}>&quot;{recorDataChatBot?.code || ''}&quot;</span>,
                  <br />
                  {/* {'    '}
                    <span className={styles['hljs-attr']}>primaryColor</span>:&nbsp;
                    <span className={styles['hljs-string']}>&quot;rgba(16, 163, 127, 1)&quot;</span>,
                    <br /> */}
                  {'});'}
                </span>
                <br />
                <span className={styles['hljs-tag']}>
                  &lt;/<span className={styles['hljs-name']}>script</span>&gt;
                </span>
              </div>
            )}
          </code>
        </pre>
        {/* <div className="flex mt-6">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M4.50002 20.25C4.49878 19.9542 4.55613 19.6611 4.66876 19.3875C4.7814 19.114 4.94708 18.8654 5.15626 18.6563C5.36544 18.4471 5.61397 18.2814 5.88752 18.1688C6.16106 18.0561 6.4542 17.9988 6.75002 18H19.5V3.00002H6.75002C6.4542 2.99878 6.16106 3.05613 5.88752 3.16876C5.61397 3.2814 5.36544 3.44708 5.15626 3.65626C4.94708 3.86544 4.7814 4.11397 4.66876 4.38752C4.55613 4.66106 4.49878 4.9542 4.50002 5.25002V20.25Z"
                  stroke="#705CF6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
                <path
                  d="M4.5 20.25V21H18"
                  stroke="#705CF6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
              </svg>
              <p className="text-purple-1 font-semibold text-xs ml-2 underline underline-offset-4">
                <a href="https://docs.writesonic.com/docs/botsonic#embeddable-widget" target="_blank" rel="noreferrer">
                  Learn more about using Embed Script
                </a>
              </p>
            </div> */}
      </div>
      <div className={styles.step_user_manual}>
        <div className={styles.step_user_manual__box}>
          <div className={styles.step_user_manual__title}>
            <span> {translation('embed_script_text_7')}</span>
          </div>
          <ol className={styles.user_manual__list}>
            {/* <li className={styles.user_manual__item}>{translation('embed_script_text_10')}</li> */}
            <li className={styles.user_manual__item}>
              {translation('embed_script_text_11')}&nbsp;-&nbsp;<span className={styles['step-name']}>script</span>{' '}
              {translation('embed_script_text_12')}
            </li>
            <li className={styles.user_manual__item}>
              {hostname === 'https://tqmai.vn'
                ? 'Dán đoạn mã đã sao chép vào mã HTML nơi bạn muốn hiển thị chatbot TQMAI.'
                : translation('embed_script_text_13')}
              {/* <span>path/index.min.js</span>, <span>path/index.min.css</span> {translation('embed_script_text_14')} */}
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default DataCodeDip;
