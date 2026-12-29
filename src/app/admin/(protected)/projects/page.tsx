'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Button, buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  adminDelete,
  adminGetPaginated,
  adminPatch,
  AdminApiError,
} from '@/lib/admin-api';
import { isValidHttpUrl } from '@/lib/utils';
import type { ContentStatus, PaginationMeta, Project } from '@/types/api';

export default function AdminProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [meta, setMeta] = React.useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | ContentStatus>('ALL');
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page: String(page), limit: '20' });
    if (search.trim()) qs.set('search', search.trim());
    if (statusFilter !== 'ALL') qs.set('status', statusFilter);

    adminGetPaginated<Project>(`/admin/projects?${qs.toString()}`)
      .then((res) => {
        setProjects(res.data);
        setMeta(res.meta);
      })
      .catch((err) => {
        showToast(err instanceof AdminApiError ? err.message : 'Gagal memuat proyek', 'error');
      })
      .finally(() => setLoading(false));
  }, [page, search, statusFilter, showToast]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id: string, status: ContentStatus) => {
    try {
      await adminPatch(`/admin/projects/${id}/status`, { status });
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      showToast(`Status proyek diubah menjadi ${status}`);
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal mengubah status', 'error');
    }
  };

  const handleDelete = async (project: Project) => {
    if (
      !window.confirm(
        `Hapus proyek "${project.title}"? Seluruh gambar di Supabase Storage juga akan dihapus.`
      )
    ) {
      return;
    }

    try {
      await adminDelete(`/admin/projects/${project.id}`);
      showToast('Proyek berhasil dihapus');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus proyek', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Projects</h1>
          <p className="mt-1 text-sm text-muted">
            Kelola portofolio proyek, status Draft/Published/Archived, dan galeri media.
          </p>
        </div>

        <Link
          href="/admin/projects/create"
          className={buttonClasses({ variant: 'primary', size: 'sm' })}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Project</span>
        </Link>
      </div>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Cari judul proyek..."
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['ALL', 'PUBLISHED', 'DRAFT', 'ARCHIVED'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setPage(1);
                setStatusFilter(status);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === status
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-border bg-bg text-muted hover:text-text'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </Card>

      <Card className="overflow-x-auto p-0">
        {loading ? (
          <div className="p-6 text-sm text-muted">Memuat proyek...</div>
        ) : projects.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted">
              <tr>
                <th className="px-6 py-3.5">Proyek</th>
                <th className="px-6 py-3.5">Kategori</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {projects.map((project) => (
                <tr key={project.id}>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-bg">
                        {isValidHttpUrl(project.thumbnailUrl) ? (
                          <Image
                            src={project.thumbnailUrl}
                            alt={project.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 font-medium text-text">
                          <span>{project.title}</span>
                          {project.isFeatured ? (
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          ) : null}
                        </div>
                        <p className="font-mono text-xs text-muted">/{project.slug}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-3.5 text-muted">{project.category || '-'}</td>

                  <td className="px-6 py-3.5">
                    <select
                      value={project.status}
                      onChange={(e) =>
                        handleStatusChange(project.id, e.target.value as ContentStatus)
                      }
                      aria-label={`Ubah status ${project.title}`}
                      className="rounded-lg border border-border bg-bg px-2.5 py-1.5 text-xs font-semibold text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </td>

                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/projects/${project.id}/edit`}
                        aria-label={`Edit ${project.title}`}
                        className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        aria-label={`Delete ${project.title}`}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-10 text-center text-sm text-muted">
            Belum ada proyek. Klik &ldquo;Add Project&rdquo; untuk membuat proyek baru.
          </div>
        )}
      </Card>

      {meta.totalPages > 1 ? (
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-muted">
            Halaman {meta.page} dari {meta.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
