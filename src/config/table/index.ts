import type { TablePaginationConfig } from 'antd';

import { PAGE_SIZE_TABLE } from '@/config/constants';

export const PAGINATION_TABLE_CONFIG: TablePaginationConfig = {
  pageSize: PAGE_SIZE_TABLE,
  showLessItems: true,
  showSizeChanger: false,
};
