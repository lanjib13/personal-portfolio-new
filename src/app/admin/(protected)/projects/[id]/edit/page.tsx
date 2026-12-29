'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { ProjectForm } from '@/components/admin/project-form';
import { adminGet, AdminApiError } from '@/lib/admin-api';
import type { Project } from '@/types/api';

export default function AdminProjectEditPage() {
  const params = useParams<{ id: string }>();
  const [project, setProject] = React.useState<Project | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!params?.id) return;
    adminGet<Project>(`/admin/projects/${params.id}`)
      .then(setProject)
      .catch((err) => {
        setError(err instanceof AdminApiError ? err.message : 'Proyek tidak ditemukan');
      })
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-border" />;
  }

  if (error || !project) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-500">
        {error || 'Proyek tidak ditemukan'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">
          Edit: {project.title}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Perbarui detail proyek, teknologi, thumbnail, dan galeri gambar.
        </p>
      </div>

      <ProjectForm mode="edit" initialProject={project} />
    </div>
  );
}
