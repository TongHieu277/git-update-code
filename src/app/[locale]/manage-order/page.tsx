'use client';
import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { ManageOrder } from '@/views/ManageOrder';

export default function ManageOrderPage() {
  return (
    <AppLayoutNoloading>
      <ManageOrder />
    </AppLayoutNoloading>
  );
}
