'use client';

import * as React from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  adminDelete,
  adminGet,
  adminPost,
  adminPut,
  AdminApiError,
} from '@/lib/admin-api';
import { formatDateRange } from '@/lib/utils';
import type { Experience } from '@/types/api';

export default function AdminExperiencePage() {
  const { showToast } = useToast();
  const [items, setItems] = React.useState<Experience[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [organization, setOrganization] = React.useState('');
  const [position, setPosition] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');
  const [isCurrent, setIsCurrent] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    adminGet<Experience[]>('/experiences')
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setOrganization('');
    setPosition('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    setIsCurrent(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        organization: organization.trim(),
        position: position.trim(),
        description: description.trim() || null,
        startDate,
        endDate: isCurrent || !endDate ? null : endDate,
        isCurrent,
      };
      if (editingId) {
        await adminPut(`/admin/experiences/${editingId}`, payload);
        showToast('Pengalaman diperbarui');
      } else {
        await adminPost('/admin/experiences', payload);
        showToast('Pengalaman ditambahkan');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menyimpan pengalaman', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: Experience) => {
    setEditingId(item.id);
    setOrganization(item.organization);
    setPosition(item.position);
    setDescription(item.description ?? '');
    setStartDate(item.startDate.slice(0, 10));
    setEndDate(item.endDate ? item.endDate.slice(0, 10) : '');
    setIsCurrent(item.isCurrent);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus riwayat pengalaman ini?')) return;
    try {
      await adminDelete(`/admin/experiences/${id}`);
      showToast('Pengalaman dihapus');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Experience</h1>
        <p className="mt-1 text-sm text-muted">Kelola riwayat pekerjaan, magang, dan organisasi.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text">
                Perusahaan / Organisasi *
              </label>
              <Input
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                required
                placeholder="PT Teknologi Nusantara"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text">Posisi / Peran *</label>
              <Input
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                required
                placeholder="Software Engineer"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 sm:items-end">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text">Tanggal Mulai *</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text">Tanggal Selesai</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={isCurrent}
              />
            </div>

            <div className="flex h-11 items-center gap-2">
              <input
                id="exp-current"
                type="checkbox"
                checked={isCurrent}
                onChange={(e) => setIsCurrent(e.target.checked)}
                className="h-4 w-4 accent-accent"
              />
              <label htmlFor="exp-current" className="text-sm font-medium text-text">
                Masih berlangsung
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text">Deskripsi</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px]"
              placeholder="Tanggung jawab dan pencapaian utama..."
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Simpan Perubahan' : 'Tambah Pengalaman'}</span>
            </Button>
            {editingId ? (
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {loading ? (
          <Card>Memuat pengalaman...</Card>
        ) : items.length > 0 ? (
          items.map((item) => (
            <Card key={item.id} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-lg font-bold text-text">{item.position}</h2>
                  <Badge variant={item.isCurrent ? 'accent' : 'outline'}>
                    {formatDateRange(item.startDate, item.endDate, item.isCurrent)}
                  </Badge>
                </div>
                <p className="text-sm font-medium text-muted">{item.organization}</p>
                {item.description ? (
                  <p className="mt-2 whitespace-pre-line text-sm text-muted">{item.description}</p>
                ) : null}
              </div>

              <div className="flex items-center gap-1 self-end sm:self-start">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  aria-label="Edit"
                  className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  aria-label="Delete"
                  className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))
        ) : (
          <Card className="py-8 text-center text-sm text-muted">Belum ada data pengalaman.</Card>
        )}
      </div>
    </div>
  );
}
