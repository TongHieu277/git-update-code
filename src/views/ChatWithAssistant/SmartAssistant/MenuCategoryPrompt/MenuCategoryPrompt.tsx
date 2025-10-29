'use client';

import type { MenuProps } from 'antd';
import type { FC } from 'react';

import type { MenuCategoryPromptProps } from '@/types/components';

import { clsx } from 'clsx';
import { memo, useEffect, useMemo } from 'react';

import { ConfigProvider, Menu, Spin } from 'antd';
import { useTranslations } from 'next-intl';

import { categoryPromptSelector, getListCategoryPrompt } from '@/api/category-prompt';
import { LANGUAGE_EN } from '@/config/constants';
import { CategoryPromptType, PromptType } from '@/config/enum';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getLanguage } from '@/utils';

import cssModuleClasses from './MenuCategoryPrompt.module.scss';

export const KEY_MENU_ALL = 'KEY_MENU_ALL';
export const KEY_MENU_ASSISTANT = 'KEY_MENU_ASSISTANT';
export const KEY_MENU_ASSISTANT_CREATE_IMAGE = 'KEY_MENU_ASSISTANT_CREATE_IMAGE';

const MenuCategoryPrompt: FC<MenuCategoryPromptProps> = ({ onMenuSelect }) => {
  const t = useTranslations('ChatPage');

  const dispatch = useAppDispatch();

  const { resListCategoryPrompt, pendingGetListCategoryPrompt } = useAppSelector(categoryPromptSelector);

  const itemsCollapse = useMemo((): MenuProps['items'] => {
    if (resListCategoryPrompt && resListCategoryPrompt.items && resListCategoryPrompt.items.length > 0) {
      const resultItems: MenuProps['items'] = [
        {
          key: KEY_MENU_ALL,
          label: t('text_all'),
        },
        {
          key: KEY_MENU_ASSISTANT_CREATE_IMAGE,
          label: 'Trợ lý tạo ảnh',
        },
      ];

      Object.values(CategoryPromptType).forEach((categoryPromptType) => {
        if (typeof categoryPromptType === 'number' && categoryPromptType === CategoryPromptType.GPT) {
          const filterCategoryPromptByType = resListCategoryPrompt.items!.filter(
            ({ type }) => type === categoryPromptType,
          );

          if (filterCategoryPromptByType.length > 0)
            resultItems.push({
              key: categoryPromptType,
              label: t('text_category_gpt'),
              children: filterCategoryPromptByType!.reduce(
                (prev, { titleEn, titleVi, id, type }) =>
                  [
                    ...prev!,
                    {
                      key: `${id}-${type}`,
                      label: <span className="font-medium">{getLanguage() === LANGUAGE_EN ? titleEn : titleVi}</span>,
                      title: getLanguage() === LANGUAGE_EN ? titleEn : titleVi,
                    },
                  ] as MenuProps['items'],
                [] as MenuProps['items'],
              ),
            });
        }
      });

      return resultItems;
    }

    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resListCategoryPrompt]);

  useEffect((): void => {
    Object.values(CategoryPromptType).forEach((type) => {
      if (typeof type === 'number' && type === CategoryPromptType.GPT) {
        dispatch(getListCategoryPrompt({ type }));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ConfigProvider
      theme={{
        components: {
          Menu: {
            itemHeight: 32,
          },
        },
      }}
    >
      <div className={clsx('h-full overflow-hidden', cssModuleClasses['mcp__wrap'])}>
        <div
          className={clsx(
            'w-full h-full overflow-x-hidden overflow-y-auto p-0 lg:px-1.5 lg:py-3',
            cssModuleClasses['mcp__container'],
          )}
        >
          {pendingGetListCategoryPrompt ? (
            <div className="w-full h-full flex justify-center items-center">
              <Spin spinning />
            </div>
          ) : (
            <Menu
              onSelect={onMenuSelect}
              items={itemsCollapse}
              triggerSubMenuAction="click"
              mode="inline"
              defaultSelectedKeys={[KEY_MENU_ALL]}
              defaultOpenKeys={[PromptType.GPT.toString()]}
              className={clsx('max-h-full overflow-hidden', cssModuleClasses['mcp-menu__wrap'])}
            />
          )}
        </div>
      </div>
    </ConfigProvider>
  );
};

export default memo(MenuCategoryPrompt);
