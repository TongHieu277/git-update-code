'use client';

import { Button, Col, Input, Row, Select, Space, Tag } from 'antd';
import { Filter, Search } from 'lucide-react';
import { memo, useCallback, useState } from 'react';

const { Option } = Select;

interface ConversationFiltersProps {
  onSearch: (query: string) => void;
  onStatusChange: (status: string) => void;
  onTagsChange: (tags: string[]) => void;
  onApiFilterChange?: (filters: { keyword?: string; tags?: number[] }) => void;
  allTags: { label: string; value: string }[];
}

const ConversationFiltersComponent: React.FC<ConversationFiltersProps> = ({
  onSearch,
  onStatusChange,
  onTagsChange,
  onApiFilterChange,
  allTags,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleSearch = useCallback(
    (value: string) => {
      setSearchQuery(value);
      onSearch(value);
      if (onApiFilterChange) {
        onApiFilterChange({ keyword: value || undefined });
      }
    },
    [onSearch, onApiFilterChange],
  );

  const handleStatusChange = useCallback(
    (value: string) => {
      setStatusFilter(value);
      onStatusChange(value);
    },
    [onStatusChange],
  );

  const handleTagsChange = useCallback(
    (value: string[]) => {
      setSelectedTags(value);
      onTagsChange(value);
      if (onApiFilterChange) {
        const tagNumbers = value.map((tag) => {
          const tagIndex = allTags.findIndex((t) => t.value === tag);
          return tagIndex >= 0 ? tagIndex + 1 : 1;
        });
        onApiFilterChange({ tags: tagNumbers.length > 0 ? tagNumbers : undefined });
      }
    },
    [onTagsChange, onApiFilterChange, allTags],
  );

  const handleRemoveTag = useCallback(
    (tagToRemove: string) => {
      const newTags = selectedTags.filter((tag) => tag !== tagToRemove);
      setSelectedTags(newTags);
      onTagsChange(newTags);

      if (onApiFilterChange) {
        const tagNumbers = newTags.map((tag) => {
          const tagIndex = allTags.findIndex((t) => t.value === tag);
          return tagIndex >= 0 ? tagIndex + 1 : 1;
        });
        onApiFilterChange({ tags: tagNumbers.length > 0 ? tagNumbers : undefined });
      }
    },
    [selectedTags, onTagsChange, onApiFilterChange, allTags],
  );

  const handleClearAllTags = useCallback(() => {
    setSelectedTags([]);
    onTagsChange([]);

    if (onApiFilterChange) {
      onApiFilterChange({ tags: undefined });
    }
  }, [onTagsChange, onApiFilterChange]);

  return (
    <div className="">
      <Space direction="vertical" className="w-full" size="small">
        <Input
          placeholder="Tìm kiếm hội thoại..."
          prefix={<Search size={16} />}
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          allowClear
        />

        <Row gutter={[8, 8]}>
          <Col span={12}>
            <Select placeholder="Trạng thái" value={statusFilter} onChange={handleStatusChange} className="w-full">
              <Option value="all">Tất cả</Option>
              <Option value="active">Đang hoạt động</Option>
              <Option value="completed">Hoàn thành</Option>
            </Select>
          </Col>
          <Col span={12}>
            <Select
              mode="multiple"
              placeholder="Thẻ"
              value={selectedTags}
              onChange={handleTagsChange}
              className="w-full"
              suffixIcon={<Filter size={14} />}
              maxTagCount={1}
              // maxTagPlaceholder={(omittedValues) =>
              //   `+${Array.isArray(omittedValues) ? omittedValues.length : 0} thẻ khác`
              // }
              showSearch
              filterOption={(input, option) =>
                (option?.label as string)?.toLowerCase().includes(input.toLowerCase()) ||
                (option?.value as string)?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {allTags.map((tag) => (
                <Option key={tag.value} value={tag.value}>
                  {tag.label}
                </Option>
              ))}
            </Select>
          </Col>
        </Row>

        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {selectedTags.map((tag) => (
              <Tag
                className="!rounded-xl font-semibold"
                key={tag}
                closable
                onClose={() => handleRemoveTag(tag)}
                color="green"
              >
                {tag}
              </Tag>
            ))}
            <Button type="text" size="small" onClick={handleClearAllTags}>
              <span className="text-xs">Xóa tất cả</span>
            </Button>
          </div>
        )}
      </Space>
    </div>
  );
};

export const ConversationFilters = memo(ConversationFiltersComponent);
