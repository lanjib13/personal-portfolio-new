'use client';

import * as React from 'react';
import Image from 'next/image';
import { ExternalLink, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  adminDelete,
  adminGet,
  adminPut,
  adminUpload,
  AdminApiError,
} from '@/lib/admin-api';
import { isValidHttpUrl } from '@/lib/utils';
import type { GalleryItem } from '@/types/api';

export default function AdminGalleryPage() {
  const { showToast } = useToast();
  const [items, setItems] = React.useState<GalleryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [uploadingId, setUploadingId] = React.useState<string | null>(null);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [saving, setSaving] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const load = React.useCallback(() => {
    adminGet<GalleryItem[]>('/gallery')
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId && !selectedFile) {
      showToast('Pilih file foto terlebih dahulu', 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminPut(`/admin/gallery/${editingId}`, {
          title: title.trim(),
          description: description.trim() || null,
        });
        showToast('Item galeri diperbarui');
      } else {
        const formData = new FormData();
        formData.append('file', selectedFile!);
        formData.append('title', title.trim());
        if (description.trim()) {
          formData.append('description', description.trim());
        }
        await adminUpload('/admin/gallery', formData);
        showToast('Foto berhasil diunggah ke bucket Supabase gallery');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menyimpan item galeri', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReplaceImage = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingId(id);
    try {
      await adminUpload(`/admin/gallery/${id}/image`, formData);
      showToast('Foto galeri berhasil diperbarui');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Upload gagal', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus foto galeri ini secara permanen dari database dan Supabase Storage?')) {
      return;
    }
    try {
      await adminDelete(`/admin/gallery/${id}`);
      showToast('Item galeri dihapus');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Gallery</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola dokumentasi &amp; foto galeri publik di bucket Supabase <code>gallery</code>.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className={editingId ? 'md:col-span-5' : 'md:col-span-4'}>
            <label className="mb-1.5 block text-xs font-medium text-text">Judul Foto *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              minLength={2}
              maxLength={150}
              placeholder="Setup Ruang Kerja Kreatif"
            />
          </div>

          <div className={editingId ? 'md:col-span-5' : 'md:col-span-3'}>
            <label className="mb-1.5 block text-xs font-medium text-text">Deskripsi</label>
            <Textarea
              rows={1}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              placeholder="Keterangan singkat foto..."
              className="min-h-[42px] py-2"
            />
          </div>

          {!editingId ? (
            <div className="md:col-span-3">
              <label className="mb-1.5 block text-xs font-medium text-text">File Foto * (Maks 5MB)</label>
              <Input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required={!editingId}
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                className="cursor-pointer file:mr-3 file:rounded-lg file:border-0 file:bg-accent/10 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-accent"
              />
            </div>
          ) : null}

          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" disabled={saving} className="flex-1">
              <Plus className="h-4 w-4" />
              <span>{saving ? 'Menyimpan...' : editingId ? 'Update' : 'Unggah'}</span>
            </Button>
            {editingId ? (
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <Card>Memuat foto galeri...</Card>
        ) : items.length > 0 ? (
          items.map((item) => {
            const hasImage = isValidHttpUrl(item.imageUrl);
            return (
              <Card key={item.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  {hasImage ? (
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-bg">
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="400px"
                        className="object-cover"
                      />
                    </div>
                  ) : null}

                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-heading text-base font-bold text-text">
                        {item.title}
                      </h2>
                      {item.description ? (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                          {item.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setTitle(item.title);
                          setDescription(item.description ?? '');
                          setSelectedFile(null);
                        }}
                        aria-label="Edit item galeri"
                        className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Hapus item galeri"
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-medium text-text hover:border-accent">
                    <Upload className="h-3.5 w-3.5 text-accent" />
                    <span>{uploadingId === item.id ? 'Mengunggah...' : 'Ganti Foto'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) => handleReplaceImage(item.id, e)}
                      disabled={uploadingId === item.id}
                      className="sr-only"
                    />
                  </label>

                  {hasImage ? (
                    <a
                      href={item.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      <span>Buka foto</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </Card>
            );
          })
        ) : (
          <Card className="py-8 text-center text-sm text-muted sm:col-span-2 lg:col-span-3">
            Belum ada foto di galeri.
          </Card>
        )}
      </div>
    </div>
  );
}
