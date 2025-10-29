'use client';

import { AppLayoutNoloading } from '@/components/AppLayoutNoloading';
import { Payment } from '@/views/Payment';

export default function PaymentPage() {
  return (
    <AppLayoutNoloading>
      <Payment />
    </AppLayoutNoloading>
  );
}
