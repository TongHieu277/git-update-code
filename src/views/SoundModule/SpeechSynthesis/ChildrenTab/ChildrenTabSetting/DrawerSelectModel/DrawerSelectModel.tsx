'use client';

import type { FC, ReactNode } from 'react';

import type { ModelElevenlabRes } from '@/types/api/sound-module';
import type { SoundModuleDrawerSelectModelProps } from '@/types/components';

import { clsx } from 'clsx';
import { useTranslations } from 'next-intl';
import { memo, useMemo } from 'react';

import { faCircleCheck } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Drawer, Tooltip } from 'antd';

import { soundModuleSelector } from '@/api/sound-module';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useAppSelector } from '@/hooks';
import { usePathname } from '@/i18n/routing';

import cssModuleClasses from './DrawerSelectModel.module.scss';

const DrawerSelectModel: FC<SoundModuleDrawerSelectModelProps> = ({ onSelectModel, ...props }) => {
  const t = useTranslations('SpeechSynthesis');
  const nextPathname = usePathname();

  const { pendingGetModelElevenlab, resModelElevenlab, valuesFormSettingSpeechSynthesis } =
    useAppSelector(soundModuleSelector);

  const renderUILanguages = (languages: ModelElevenlabRes['languages']): ReactNode => {
    if (languages && languages.length > 0) {
      if (languages.length > 4) {
        /**
         * Nếu length lớn hơn 4 thì hiển thị 3 cái đầu,
         * cục cuối hiển thịt tooltip những ngôn ngữ còn lại
         */
        return (
          <>
            {languages.slice(0, 3).map(({ language_id, name }) => (
              <div
                className="inline-flex items-center justify-center text-xs px-2.5 h-6 rounded-xl overflow-hidden font-medium whitespace-nowrap bg-slate-200"
                key={language_id}
              >
                <span>{name}</span>
              </div>
            ))}

            <Tooltip
              title={
                <div className="flex flex-col gap-y-1">
                  {languages.slice(3).map(({ language_id, name }) => (
                    <div className="font-medium" key={language_id}>
                      <span>{name}</span>
                    </div>
                  ))}
                </div>
              }
            >
              <div className="inline-flex items-center justify-center text-xs px-2.5 h-6 rounded-xl overflow-hidden font-medium whitespace-nowrap bg-slate-200">
                <span>
                  +&nbsp;{languages.slice(3).length}&nbsp;{t('text_more')}
                </span>
              </div>
            </Tooltip>
          </>
        );
      } else {
        return languages.map(({ language_id, name }) => (
          <div
            className="inline-flex items-center justify-center text-xs px-2.5 h-6 rounded-xl overflow-hidden font-medium whitespace-nowrap bg-slate-200"
            key={language_id}
          >
            <span>{name}</span>
          </div>
        ));
      }
    }

    return null;
  };

  const dataModelElevenlab = useMemo(() => {
    const { SPEECH_TO_SPEECH, TEXT_TO_SPEECH } = PRIVATE_ROUTERS.SOUND_MODULE.SPEECH_SYNTHESIS;

    if (resModelElevenlab && resModelElevenlab.data && resModelElevenlab.data.length > 0) {
      if (nextPathname.includes(TEXT_TO_SPEECH)) {
        return resModelElevenlab.data.filter(({ can_do_text_to_speech }) => can_do_text_to_speech);
      } else if (nextPathname.includes(SPEECH_TO_SPEECH)) {
        return resModelElevenlab.data.filter(({ can_do_voice_conversion }) => can_do_voice_conversion);
      }

      return [];
    }

    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resModelElevenlab]);

  return (
    <Drawer
      {...props}
      destroyOnClose
      placement="right"
      className={cssModuleClasses['dsm__drawer']}
      classNames={{
        body: clsx('flex flex-col gap-y-3', cssModuleClasses['dsm-drawer__body']),
      }}
    >
      {!pendingGetModelElevenlab &&
        dataModelElevenlab?.map(({ model_id, name, description, languages }) => (
          <div
            className={clsx('w-full cursor-pointer relative', cssModuleClasses['model__item'])}
            key={model_id}
            onClick={() => {
              onSelectModel(model_id);
            }}
          >
            {valuesFormSettingSpeechSynthesis?.modelId === model_id && (
              <FontAwesomeIcon icon={faCircleCheck} className="absolute right-2.5 top-2.5" />
            )}

            <div
              className={clsx(
                'flex flex-col gap-y-1 p-3 rounded-xl overflow-hidden',
                cssModuleClasses['item-model__wrap'],
                valuesFormSettingSpeechSynthesis?.modelId === model_id &&
                  cssModuleClasses['item-model__wrap--selected'],
              )}
            >
              <div className={clsx(cssModuleClasses['item-model__title'])}>
                <div className={clsx('font-medium', cssModuleClasses['model__title'])}>
                  <span>{name}</span>
                </div>
              </div>

              <div className={clsx('line-clamp-3', cssModuleClasses['item-model__des'])}>
                <span>{description}</span>
              </div>

              <div className={clsx('flex items-center gap-x-1 mt-1', cssModuleClasses['item-model__languages'])}>
                {renderUILanguages(languages)}
              </div>

              {/* <div className={clsx(cssModuleClasses[''])}></div> */}
            </div>
          </div>
        ))}
    </Drawer>
  );
};

export default memo(DrawerSelectModel);
