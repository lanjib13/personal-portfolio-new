import { ProjectForm } from '@/components/admin/project-form';

export default function AdminProjectCreatePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Tambah Proyek</h1>
        <p className="mt-1 text-sm text-muted">
          Isi detail proyek terlebih dahulu, lalu lanjutkan dengan upload thumbnail dan galeri.
        </p>
      </div>

      <ProjectForm mode="create" />
    </div>
  );
}
