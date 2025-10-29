import { GetConversationsRes } from '@/types/api/chatbot-dashboard';
import { useEffect, useState } from 'react';
interface Tag {
  label: string;
  value: string;
}
interface UseConversationFiltersProps {
  conversations: GetConversationsRes[];
}

export const useConversationFilters = ({ conversations }: UseConversationFiltersProps) => {
  const [filteredConversations, setFilteredConversations] = useState<GetConversationsRes[]>(conversations);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const getAllTags = (): Tag[] => {
    const ETag = [
      { value: 0, label: 'Chưa cần xử lý' },
      { value: 1, label: 'Cần xử lý gấp' },
      { value: 2, label: 'Hoàn thành' },
    ] as const;

    return ETag.map((tag) => ({ label: tag.label, value: tag.label }));
  };

  useEffect(() => {
    const applyFilters = (query: string, status: string, tags: string[]) => {
      let filtered = conversations;

      if (query) {
        filtered = filtered.filter(
          (conversation) =>
            conversation.emailCustomer?.toLowerCase().includes(query.toLowerCase()) ||
            conversation.summarized?.toLowerCase().includes(query.toLowerCase()) ||
            conversation.title?.toLowerCase().includes(query.toLowerCase()) ||
            conversation.chatbotName?.toLowerCase().includes(query.toLowerCase()) ||
            conversation.id.toString().includes(query.toLowerCase()),
        );
      }

      if (status !== 'all') {
        if (status === 'active') {
          filtered = filtered.filter((conversation) => conversation.updatedAt === conversation.updatedAt);
        } else if (status === 'completed') {
          filtered = filtered.filter((conversation) => conversation.updatedAt !== conversation.updatedAt);
        }
      }

      if (tags.length > 0) {
        filtered = filtered.filter((conversation) => {
          if (conversation.tag === undefined || conversation.tag === null) return false;

          const ETag = [
            { value: 0, label: 'Chưa cần xử lý' },
            { value: 1, label: 'Cần xử lý gấp' },
            { value: 2, label: 'Hoàn thành' },
          ] as const;

          const tagItem = ETag.find((item) => item.value === conversation.tag);
          const tagName = tagItem ? tagItem.label : `Tag ${conversation.tag}`;
          return tags.includes(tagName);
        });
      }

      setFilteredConversations(filtered);
    };

    applyFilters(searchQuery, statusFilter, selectedTags);
  }, [searchQuery, statusFilter, selectedTags, conversations]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleStatusFilter = (status: string) => {
    setStatusFilter(status);
  };

  const handleTagsFilter = (tags: string[]) => {
    setSelectedTags(tags);
  };

  return {
    filteredConversations,
    allTags: getAllTags(),
    handleSearch,
    handleStatusFilter,
    handleTagsFilter,
  };
};
