'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Share2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { adminGet, adminPost, resetCsrfCache } from '@/lib/admin-api';
import { cn } from '@/lib/utils';
import type { AdminUser } from '@/types/api';

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/profile', label: 'Profile', icon: User },
  { href: '/admin/hero', label: 'Hero Slides', icon: Layers },
  { href: '/admin/social-links', label: 'Social Links', icon: Share2 },
  { href: '/admin/skills', label: 'Skills', icon: Wrench },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/technologies', label: 'Technologies', icon: Cpu },
  { href: '/admin/experience', label: 'Experience', icon: Briefcase },
  { href: '/admin/education', label: 'Education', icon: GraduationCap },
  { href: '/admin/achievements', label: 'Achievements', icon: Award },
  { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { href: '/admin/messages', label: 'Messages', icon: Mail },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Dashboard',
  profile: 'Profile',
  hero: 'Hero Slides',
  'social-links': 'Social Links',
  skills: 'Skills',
  projects: 'Projects',
  create: 'Create',
  edit: 'Edit',
  technologies: 'Technologies',
  experience: 'Experience',
  education: 'Education',
  achievements: 'Achievements',
  gallery: 'Gallery',
  messages: 'Messages',
  settings: 'Settings',
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = React.useState<AdminUser | null>(null);
  const [checking, setChecking] = React.useState(true);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    adminGet<AdminUser>('/auth/me')
      .then((user) => {
        if (active) {
          setAdmin(user);
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) {
          router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
        }
      });

    return () => {
      active = false;
    };
  }, [pathname, router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await adminPost('/auth/logout');
    } catch {
      // Tetap lanjutkan redirect ke login
    } finally {
      resetCsrfCache();
      router.replace('/admin/login');
    }
  };

  const breadcrumbs = React.useMemo(() => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map((segment, idx) => {
      const href = `/${parts.slice(0, idx + 1).join('/')}`;
      const isUuid = /^[0-9a-f-]{36}$/i.test(segment);
      const label = isUuid ? 'Detail' : SEGMENT_LABELS[segment] || segment;
      return { href, label };
    });
  }, [pathname]);

  if (checking || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-accent" />
          <p className="text-sm text-muted">Memverifikasi sesi admin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg text-text">
      {/* Mobile backdrop */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-screen w-64 flex-col border-r border-border bg-surface transition-transform duration-200 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link href="/admin" className="inline-flex items-center gap-2 font-heading font-bold">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
            <span>Portfolio CMS</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-muted hover:text-text lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted hover:bg-bg hover:text-text'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs font-medium text-text transition-colors hover:border-accent"
          >
            <span>Lihat Website Publik</span>
            <ExternalLink className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-bg/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-text lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-sm sm:flex">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.href}>
                  {idx > 0 ? <span className="text-muted">/</span> : null}
                  {idx === breadcrumbs.length - 1 ? (
                    <span className="font-semibold text-text">{crumb.label}</span>
                  ) : (
                    <Link href={crumb.href} className="text-muted hover:text-text">
                      {crumb.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted md:inline-block">
              {admin.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-sm font-medium text-text transition-colors hover:border-red-500/40 hover:text-red-500 disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{loggingOut ? 'Keluar...' : 'Logout'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
