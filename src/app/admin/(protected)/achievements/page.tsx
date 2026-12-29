'use client';

import * as React from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  adminDelete,
  adminGet,
  adminPatch,
  adminPost,
  adminPut,
  adminUpload,
  AdminApiError,
} from '@/lib/admin-api';
import { formatMonthYear, isValidHttpUrl } from '@/lib/utils';
import type { Achievement } from '@/types/api';

export default function AdminAchievementsPage() {
  const { showToast } = useToast();
  const [items, setItems] = React.useState<Achievement[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [uploadingId, setUploadingId] = React.useState<string | null>(null);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState('');
  const [organizer, setOrganizer] = React.useState('');
  const [achievementDate, setAchievementDate] = React.useState('');
  const [sortOrder, setSortOrder] = React.useState(0);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    adminGet<Achievement[]>('/achievements')
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setOrganizer('');
    setAchievementDate('');
    setSortOrder(items.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        organizer: organizer.trim() || null,
        achievementDate,
        sortOrder: Number(sortOrder) || 0,
      };
      if (editingId) {
        await adminPut(`/admin/achievements/${editingId}`, payload);
        showToast('Prestasi diperbarui');
      } else {
        await adminPost('/admin/achievements', payload);
        showToast('Prestasi ditambahkan. Anda kini dapat mengunggah sertifikatnya.');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menyimpan prestasi', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadMedia = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingId(id);
    try {
      await adminUpload(`/admin/achievements/${id}/image`, formData);
      showToast('Sertifikat berhasil diunggah ke bucket achievements');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Upload gagal', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus prestasi ini beserta file sertifikatnya?')) return;
    try {
      await adminDelete(`/admin/achievements/${id}`);
      showToast('Prestasi dihapus');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus', 'error');
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const payload = copy.map((item, idx) => ({ id: item.id, sortOrder: idx }));
    setItems(copy.map((item, idx) => ({ ...item, sortOrder: idx })));

    try {
      await adminPatch('/admin/achievements/reorder', { items: payload });
      showToast('Urutan prestasi diperbarui');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal mengurutkan', 'error');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Achievements</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola prestasi & unggah gambar/PDF sertifikat ke bucket Supabase <code>achievements</code>.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label className="mb-1.5 block text-xs font-medium text-text">Judul Prestasi *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Juara 1 Hackathon Nasional"
            />
          </div>

          <div className="md:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-text">Penyelenggara</label>
            <Input
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              placeholder="AWS / Dicoding"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-text">Tanggal *</label>
            <Input
              type="date"
              value={achievementDate}
              onChange={(e) => setAchievementDate(e.target.value)}
              required
            />
          </div>

          <div className="md:col-span-1">
            <label className="mb-1.5 block text-xs font-medium text-text">Urutan</label>
            <Input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>

          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" disabled={saving} className="flex-1">
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Update' : 'Tambah'}</span>
            </Button>
            {editingId ? (
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {loading ? (
          <Card>Memuat prestasi...</Card>
        ) : items.length > 0 ? (
          items.map((item, idx) => {
            const hasMedia = isValidHttpUrl(item.imageUrl);
            const isPdf = hasMedia && item.imageUrl!.toLowerCase().endsWith('.pdf');

            return (
              <Card key={item.id} className="flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted">{formatMonthYear(item.achievementDate)}</p>
                    <h2 className="mt-1 font-heading text-lg font-bold text-text">{item.title}</h2>
                    {item.organizer ? (
                      <p className="text-sm text-muted">{item.organizer}</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === items.length - 1}
                      aria-label="Move down"
                      className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setTitle(item.title);
                        setOrganizer(item.organizer ?? '');
                        setAchievementDate(item.achievementDate.slice(0, 10));
                        setSortOrder(item.sortOrder);
                      }}
                      aria-label="Edit"
                      className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete"
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {hasMedia && !isPdf ? (
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-bg">
                    <Image
                      src={item.imageUrl!}
                      alt={item.title}
                      fill
                      sizes="400px"
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-medium text-text hover:border-accent">
                    <Upload className="h-3.5 w-3.5 text-accent" />
                    <span>
                      {uploadingId === item.id
                        ? 'Mengunggah...'
                        : hasMedia
                          ? 'Ganti Sertifikat'
                          : 'Upload Sertifikat'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
                      onChange={(e) => handleUploadMedia(item.id, e)}
                      disabled={uploadingId === item.id}
                      className="sr-only"
                    />
                  </label>

                  {hasMedia ? (
                    <a
                      href={item.imageUrl!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      <span>Buka file</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </Card>
            );
          })
        ) : (
          <Card className="py-8 text-center text-sm text-muted md:col-span-2">
            Belum ada data prestasi.
          </Card>
        )}
      </div>
    </div>
  );
}
