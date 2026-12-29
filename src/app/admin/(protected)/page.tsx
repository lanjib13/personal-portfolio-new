'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  FolderKanban,
  Mail,
  Plus,
  Wrench,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { adminGet } from '@/lib/admin-api';
import { formatMonthYear } from '@/lib/utils';
import type { DashboardStats, Message, RecentProjectSummary } from '@/types/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [recentProjects, setRecentProjects] = React.useState<RecentProjectSummary[]>([]);
  const [recentMessages, setRecentMessages] = React.useState<Message[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    Promise.all([
      adminGet<DashboardStats>('/admin/dashboard/stats'),
      adminGet<RecentProjectSummary[]>('/admin/dashboard/recent-projects'),
      adminGet<Message[]>('/admin/dashboard/recent-messages'),
    ])
      .then(([statsData, projectsData, messagesData]) => {
        setStats(statsData);
        setRecentProjects(projectsData);
        setRecentMessages(messagesData);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-9 w-56 rounded-xl bg-border" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-28 rounded-2xl bg-border" />
          <div className="h-28 rounded-2xl bg-border" />
          <div className="h-28 rounded-2xl bg-border" />
          <div className="h-28 rounded-2xl bg-border" />
        </div>
      </div>
    );
  }

  const totalProjects = stats?.totalProjects ?? 0;
  const publishedPct = totalProjects
    ? Math.round(((stats?.projectsByStatus.published ?? 0) / totalProjects) * 100)
    : 0;
  const draftPct = totalProjects
    ? Math.round(((stats?.projectsByStatus.draft ?? 0) / totalProjects) * 100)
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Ringkasan konten portofolio, status publikasi, dan pesan masuk.
          </p>
        </div>

        <Link
          href="/admin/projects/create"
          className={buttonClasses({ variant: 'primary', size: 'sm' })}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Proyek</span>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Total Projects</p>
            <p className="mt-2 font-heading text-3xl font-bold text-text">
              {stats?.totalProjects ?? 0}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <FolderKanban className="h-5 w-5" />
          </span>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Total Skills</p>
            <p className="mt-2 font-heading text-3xl font-bold text-text">
              {stats?.totalSkills ?? 0}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <Wrench className="h-5 w-5" />
          </span>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Unread Messages</p>
            <p className="mt-2 font-heading text-3xl font-bold text-text">
              {stats?.unreadMessages ?? 0}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <Mail className="h-5 w-5" />
          </span>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              Experience & Awards
            </p>
            <p className="mt-2 font-heading text-3xl font-bold text-text">
              {(stats?.totalExperiences ?? 0) + (stats?.totalAchievements ?? 0)}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
            {(stats?.totalExperiences ?? 0) >= (stats?.totalAchievements ?? 0) ? (
              <Briefcase className="h-5 w-5" />
            ) : (
              <Award className="h-5 w-5" />
            )}
          </span>
        </Card>
      </div>

      {/* Draft vs Published Ratio */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-bold text-text">
            Rasio Status Proyek (Draft vs Published)
          </h2>
          <div className="flex flex-wrap gap-3 text-xs text-muted">
            <span>Published: {stats?.projectsByStatus.published ?? 0}</span>
            <span>Draft: {stats?.projectsByStatus.draft ?? 0}</span>
            <span>Archived: {stats?.projectsByStatus.archived ?? 0}</span>
          </div>
        </div>

        <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-bg">
          <div
            style={{ width: `${publishedPct}%` }}
            className="bg-accent transition-all"
            title={`Published ${publishedPct}%`}
          />
          <div
            style={{ width: `${draftPct}%` }}
            className="bg-amber-400 transition-all"
            title={`Draft ${draftPct}%`}
          />
        </div>
      </Card>

      {/* Recent Projects & Messages */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-text">Proyek Terbaru</h2>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>Kelola semua</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentProjects.length > 0 ? (
            <div className="divide-y divide-border">
              {recentProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/projects/${project.id}/edit`}
                      className="block truncate font-medium text-text hover:text-accent"
                    >
                      {project.title}
                    </Link>
                    <p className="text-xs text-muted">
                      Updated {formatMonthYear(project.updatedAt)}
                    </p>
                  </div>
                  <Badge variant={project.status === 'PUBLISHED' ? 'accent' : 'outline'}>
                    {project.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-sm text-muted">Belum ada proyek.</p>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-text">Pesan Terbaru</h2>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>Lihat inbox</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentMessages.length > 0 ? (
            <div className="divide-y divide-border">
              {recentMessages.map((msg) => (
                <div key={msg.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-text">{msg.subject}</p>
                    <p className="truncate text-xs text-muted">
                      {msg.name} ({msg.email})
                    </p>
                  </div>
                  <Badge variant={msg.status === 'UNREAD' ? 'accent' : 'outline'}>
                    {msg.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-sm text-muted">Belum ada pesan masuk.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
