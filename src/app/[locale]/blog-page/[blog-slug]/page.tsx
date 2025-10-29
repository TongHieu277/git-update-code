import type { NextPage } from 'next';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { BlogDetailView } from '@/views/Blogs/BlogDetail';

const BlogDetailPage: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <BlogDetailView />
    </AppLayoutNoloading>
  );
};

export default BlogDetailPage;
