'use client';
import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { ManageUser } from '@/views/ManageUser';

export default function ManageOrderPage() {
  return (
    <AppLayoutNoloading>
      <ManageUser />
    </AppLayoutNoloading>
  );
}
