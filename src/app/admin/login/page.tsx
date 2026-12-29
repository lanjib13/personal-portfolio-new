'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, LogIn } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { adminPost, AdminApiError, resetCsrfCache } from '@/lib/admin-api';
import type { AdminUser } from '@/types/api';

const loginFormSchema = z.object({
  email: z.string().trim().email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Input tidak valid');
      return;
    }

    setLoading(true);
    try {
      await adminPost<{ admin: AdminUser }>('/auth/login', parsed.data);
      resetCsrfCache();

      const safeNext =
        nextPath && nextPath.startsWith('/admin') && !nextPath.startsWith('/admin/login')
          ? nextPath
          : '/admin';

      router.replace(safeNext);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : 'Tidak dapat terhubung ke server autentikasi'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-bg p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link href="/" className="font-heading text-sm font-bold text-text hover:text-accent">
          ← Kembali ke Portfolio
        </Link>
      </div>

      <div className="mx-auto w-full max-w-md py-10">
        <Card className="p-7 sm:p-9">
          <div className="mb-6 flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-heading text-2xl font-bold text-text">Admin Login</h1>
              <p className="text-xs text-muted">Masuk untuk mengelola konten portofolio</p>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-text">
                Email
              </label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-text">
                Password
              </label>
              <Input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Memproses...' : 'Masuk ke Dashboard'}</span>
            </Button>
          </form>
        </Card>
      </div>

      <p className="text-center text-xs text-muted">
        Protected Admin Area · HTTP-only JWT Cookie Session
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg text-sm text-muted">
          Memuat halaman login...
        </div>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}
