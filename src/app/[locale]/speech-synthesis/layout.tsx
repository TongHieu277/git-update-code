import type { ReactNode } from 'react';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';

export default function SpeechSynthesisLayout({ children }: { children: ReactNode }) {
  return <AppLayoutNoloading>{children}</AppLayoutNoloading>;
}
