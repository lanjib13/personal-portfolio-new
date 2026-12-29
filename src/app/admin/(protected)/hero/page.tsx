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
import type { HeroSlide } from '@/types/api';

export default function AdminHeroSlidesPage() {
  const { showToast } = useToast();
  const [slides, setSlides] = React.useState<HeroSlide[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [uploadingId, setUploadingId] = React.useState<string | null>(null);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [subtitle, setSubtitle] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [sortOrder, setSortOrder] = React.useState('0');
  const [isActive, setIsActive] = React.useState(true);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [saving, setSaving] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const load = React.useCallback(() => {
    adminGet<HeroSlide[]>('/admin/hero-slides')
      .then(setSlides)
      .catch((err) => {
        showToast(
          err instanceof AdminApiError ? err.message : 'Gagal memuat slide hero',
          'error'
        );
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  React.useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setSubtitle('');
    setTitle('');
    setDescription('');
    setSortOrder(String(slides.length));
    setIsActive(true);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId && !selectedFile) {
      showToast('Pilih foto latar slide terlebih dahulu', 'error');
      return;
    }

    const parsedOrder = Number.parseInt(sortOrder, 10);
    const orderValue = Number.isFinite(parsedOrder) && parsedOrder >= 0 ? parsedOrder : 0;

    setSaving(true);
    try {
      if (editingId) {
        await adminPut(`/admin/hero-slides/${editingId}`, {
          title: title.trim(),
          subtitle: subtitle.trim() || null,
          description: description.trim() || null,
          sortOrder: orderValue,
          isActive,
        });
        showToast('Slide hero berhasil diperbarui');
      } else {
        const formData = new FormData();
        formData.append('file', selectedFile!);
        formData.append('title', title.trim());
        if (subtitle.trim()) {
          formData.append('subtitle', subtitle.trim());
        }
        if (description.trim()) {
          formData.append('description', description.trim());
        }
        formData.append('sortOrder', String(orderValue));
        formData.append('isActive', String(isActive));
        await adminUpload('/admin/hero-slides', formData);
        showToast('Slide hero berhasil ditambahkan ke bucket Supabase profile');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(
        err instanceof AdminApiError ? err.message : 'Gagal menyimpan slide hero',
        'error'
      );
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
      await adminUpload(`/admin/hero-slides/${id}/image`, formData);
      showToast('Foto slide hero berhasil diperbarui');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Upload gagal', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !window.confirm(
        'Hapus slide hero ini secara permanen dari database dan Supabase Storage?'
      )
    ) {
      return;
    }
    try {
      await adminDelete(`/admin/hero-slides/${id}`);
      showToast('Slide hero dihapus');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus', 'error');
    }
  };

  const handleStartEdit = (slide: HeroSlide) => {
    setEditingId(slide.id);
    setSubtitle(slide.subtitle ?? '');
    setTitle(slide.title);
    setDescription(slide.description ?? '');
    setSortOrder(String(slide.sortOrder));
    setIsActive(slide.isActive);
    setSelectedFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Hero Slides</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola banyak foto latar belakang beserta teks yang berubah otomatis di bagian Hero
          beranda (disimpan di bucket Supabase <code>profile</code>).
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-6">
              <label className="mb-1.5 block text-xs font-medium text-text">
                Judul Utama * (bisa tekan Enter untuk 2 baris)
              </label>
              <Textarea
                rows={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                minLength={2}
                maxLength={120}
                placeholder={'NATH\nPORTFOLIO'}
                className="min-h-[72px] py-2"
              />
            </div>

            <div className="space-y-4 md:col-span-6">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text">
                  Subtitle / Label Atas
                </label>
                <Input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  maxLength={160}
                  placeholder="Full-Stack Developer & Arsitek Web Kreatif"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-text">Urutan</label>
                  <Input
                    type="number"
                    min={0}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm font-medium text-text">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-accent"
                  />
                  <span>Tampilkan</span>
                </label>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            <div className={editingId ? 'md:col-span-9' : 'md:col-span-6'}>
              <label className="mb-1.5 block text-xs font-medium text-text">
                Deskripsi Singkat
              </label>
              <Textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={600}
                placeholder="Ceritakan konteks singkat dari foto dan teks pada slide ini..."
                className="min-h-[68px] py-2"
              />
            </div>

            {!editingId ? (
              <div className="md:col-span-4">
                <label className="mb-1.5 block text-xs font-medium text-text">
                  Foto Latar * (Maks 5MB)
                </label>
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
                <span>{saving ? 'Menyimpan...' : editingId ? 'Update' : 'Tambah'}</span>
              </Button>
              {editingId ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Batal
                </Button>
              ) : null}
            </div>
          </div>
        </form>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        {loading ? (
          <Card>Memuat slide hero...</Card>
        ) : slides.length > 0 ? (
          slides.map((slide, idx) => {
            const hasImage = isValidHttpUrl(slide.imageUrl);
            return (
              <Card key={slide.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-[#0b0d10]">
                    {hasImage ? (
                      <Image
                        src={slide.imageUrl}
                        alt={slide.title.replace(/\s+/g, ' ')}
                        fill
                        unoptimized
                        sizes="600px"
                        className="object-cover object-[center_28%]"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

                    <div className="absolute left-3 top-3 flex items-center gap-2">
                      <span className="rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        #{idx + 1} · Urutan {slide.sortOrder}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          slide.isActive
                            ? 'bg-emerald-500/90 text-white'
                            : 'bg-zinc-600/90 text-white'
                        }`}
                      >
                        {slide.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>

                    <div className="absolute inset-x-4 bottom-4 text-white">
                      {slide.subtitle ? (
                        <p className="truncate text-[11px] font-medium text-white/85">
                          {slide.subtitle}
                        </p>
                      ) : null}
                      <h2 className="mt-0.5 line-clamp-2 whitespace-pre-line font-heading text-lg font-extrabold uppercase leading-tight tracking-tight">
                        {slide.title}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {slide.description ? (
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted">
                          {slide.description}
                        </p>
                      ) : (
                        <p className="text-xs text-muted">Tanpa deskripsi tambahan.</p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(slide)}
                        aria-label="Edit slide hero"
                        className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(slide.id)}
                        aria-label="Hapus slide hero"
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
                    <span>{uploadingId === slide.id ? 'Mengunggah...' : 'Ganti Foto'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) => handleReplaceImage(slide.id, e)}
                      disabled={uploadingId === slide.id}
                      className="sr-only"
                    />
                  </label>

                  {hasImage ? (
                    <a
                      href={slide.imageUrl}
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
          <Card className="py-8 text-center text-sm text-muted md:col-span-2">
            Belum ada slide hero. Tambahkan foto dan teks pertama di formulir atas.
          </Card>
        )}
      </div>
    </div>
  );
}
