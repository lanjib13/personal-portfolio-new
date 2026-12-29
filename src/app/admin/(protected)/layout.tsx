import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/admin-shell';
import { ToastProvider } from '@/components/admin/toast-provider';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin CMS',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <AdminShell>{children}</AdminShell>
    </ToastProvider>
  );
}
