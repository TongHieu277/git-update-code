import type { NextPage } from 'next';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { BlogsPageView } from '@/views/Blogs';

const BlogsPage: NextPage = () => {
  return (
    <AppLayoutNoloading>
      <BlogsPageView />
    </AppLayoutNoloading>
  );
};

export default BlogsPage;
