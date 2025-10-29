import type { ReactNode } from 'react';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';

export default function CreateVideoLayout({ children }: { children: ReactNode }) {
  return <AppLayoutNoloading>{children}</AppLayoutNoloading>;
}
