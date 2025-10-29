import type { SelectProps } from 'antd/es/select';

import { LANGUAGE_VI } from '@/config/constants';
import { getLanguage } from '.';

const generateDefaultOptionsSelect = (defaultOptions?: SelectProps['options']): SelectProps['options'] => {
  return defaultOptions && defaultOptions.length > 0
    ? defaultOptions
    : [
        {
          label: getLanguage() === LANGUAGE_VI ? '--Không chọn--' : '-- Not selected --',
          value: null,
        },
      ];
};

export default generateDefaultOptionsSelect;
