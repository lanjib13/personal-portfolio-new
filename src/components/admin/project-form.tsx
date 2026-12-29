'use client';

import * as React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, ImagePlus, Link2, Plus, Save, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  adminDelete,
  adminGet,
  adminPatch,
  adminPost,
  adminPut,
  adminUpload,
  AdminApiError,
} from '@/lib/admin-api';
import { cn, isValidHttpUrl } from '@/lib/utils';
import type {
  ContentStatus,
  Project,
  ProjectExtraLink,
  ProjectImage,
  Technology,
} from '@/types/api';

interface ProjectFormProps {
  mode: 'create' | 'edit';
  initialProject?: Project;
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function ProjectForm({ mode, initialProject }: ProjectFormProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [title, setTitle] = React.useState(initialProject?.title ?? '');
  const [slug, setSlug] = React.useState(initialProject?.slug ?? '');
  const [summary, setSummary] = React.useState(initialProject?.summary ?? '');
  const [description, setDescription] = React.useState(initialProject?.description ?? '');
  const [category, setCategory] = React.useState(initialProject?.category ?? '');
  const [githubUrl, setGithubUrl] = React.useState(initialProject?.githubUrl ?? '');
  const [githubFrontendUrl, setGithubFrontendUrl] = React.useState(
    initialProject?.githubFrontendUrl ?? ''
  );
  const [githubBackendUrl, setGithubBackendUrl] = React.useState(
    initialProject?.githubBackendUrl ?? ''
  );
  const [demoUrl, setDemoUrl] = React.useState(initialProject?.demoUrl ?? '');
  const [extraLinks, setExtraLinks] = React.useState<ProjectExtraLink[]>(
    Array.isArray(initialProject?.extraLinks) ? initialProject.extraLinks : []
  );
  const [status, setStatus] = React.useState<ContentStatus>(initialProject?.status ?? 'DRAFT');
  const [isFeatured, setIsFeatured] = React.useState(initialProject?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = React.useState<number>(initialProject?.sortOrder ?? 0);

  const [technologies, setTechnologies] = React.useState<Technology[]>([]);
  const [selectedTechIds, setSelectedTechIds] = React.useState<string[]>(
    initialProject?.technologies.map((item) => item.technologyId) ?? []
  );

  const [thumbnailUrl, setThumbnailUrl] = React.useState<string | null>(
    initialProject?.thumbnailUrl ?? null
  );
  const [galleryImages, setGalleryImages] = React.useState<ProjectImage[]>(
    initialProject?.images ?? []
  );

  const [saving, setSaving] = React.useState(false);
  const [uploadingThumb, setUploadingThumb] = React.useState(false);
  const [uploadingGallery, setUploadingGallery] = React.useState(false);

  React.useEffect(() => {
    adminGet<Technology[]>('/technologies')
      .then(setTechnologies)
      .catch(() => {
        // Biarkan kosong jika gagal memuat teknologi
      });
  }, []);

  const toggleTech = (techId: string) => {
    setSelectedTechIds((prev) =>
      prev.includes(techId) ? prev.filter((id) => id !== techId) : [...prev, techId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      summary: summary.trim(),
      description: description.trim(),
      category: category.trim() || null,
      githubUrl: githubUrl.trim() || null,
      githubFrontendUrl: githubFrontendUrl.trim() || null,
      githubBackendUrl: githubBackendUrl.trim() || null,
      demoUrl: demoUrl.trim() || null,
      extraLinks: extraLinks
        .map((item) => ({ label: item.label.trim(), url: item.url.trim() }))
        .filter((item) => item.label.length > 0 && item.url.length > 0),
      status,
      isFeatured,
      sortOrder: Number(sortOrder) || 0,
      technologyIds: selectedTechIds,
    };

    try {
      if (mode === 'create') {
        const created = await adminPost<Project>('/admin/projects', payload);
        showToast('Proyek dibuat! Anda sekarang bisa mengunggah thumbnail dan galeri.');
        router.push(`/admin/projects/${created.id}/edit`);
        return;
      }

      if (!initialProject) return;
      const updated = await adminPut<Project>(`/admin/projects/${initialProject.id}`, payload);
      setSlug(updated.slug);
      showToast('Perubahan proyek berhasil disimpan');
    } catch (err) {
      const message =
        err instanceof AdminApiError ? err.message : 'Gagal menyimpan proyek';
      showToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !initialProject) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingThumb(true);
    try {
      const updated = await adminUpload<Project>(
        `/admin/projects/${initialProject.id}/thumbnail`,
        formData
      );
      setThumbnailUrl(updated.thumbnailUrl);
      showToast('Thumbnail proyek berhasil diunggah');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Upload thumbnail gagal', 'error');
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !initialProject) return;

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('files', file));
    e.target.value = '';

    setUploadingGallery(true);
    try {
      const updatedGallery = await adminUpload<ProjectImage[]>(
        `/admin/projects/${initialProject.id}/images`,
        formData
      );
      setGalleryImages(updatedGallery);
      showToast('Gambar galeri berhasil diunggah');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Upload galeri gagal', 'error');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleMoveImage = async (index: number, direction: -1 | 1) => {
    if (!initialProject) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= galleryImages.length) return;

    const reordered = [...galleryImages];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    const items = reordered.map((img, idx) => ({ id: img.id, sortOrder: idx }));
    setGalleryImages(reordered.map((img, idx) => ({ ...img, sortOrder: idx })));

    try {
      await adminPatch(`/admin/projects/${initialProject.id}/images/reorder`, { items });
      showToast('Urutan galeri diperbarui');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal mengurutkan galeri', 'error');
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!initialProject) return;
    try {
      await adminDelete(`/admin/projects/${initialProject.id}/images/${imageId}`);
      setGalleryImages((prev) => prev.filter((img) => img.id !== imageId));
      showToast('Gambar galeri dihapus');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus gambar', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">Judul Proyek *</label>
              <Input
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (mode === 'create' && !slug) {
                    setSlug(toSlug(e.target.value));
                  }
                }}
                required
                placeholder="E-Commerce Dashboard"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-text">Slug URL</label>
                <button
                  type="button"
                  onClick={() => setSlug(toSlug(title))}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Generate dari judul
                </button>
              </div>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e-commerce-dashboard"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text">Ringkasan Singkat *</label>
            <Input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
              maxLength={300}
              placeholder="Ringkasan 1-2 kalimat untuk kartu proyek"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text">Deskripsi Lengkap *</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="min-h-[180px]"
              placeholder="Jelaskan masalah, arsitektur teknis, solusi, dan hasil..."
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">Kategori</label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Web App / SaaS / API"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ContentStatus)}
                className="flex h-11 w-full rounded-xl border border-border bg-bg px-3.5 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">Sort Order</label>
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="space-y-5 rounded-2xl border border-border bg-bg/50 p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2 className="font-heading text-sm font-bold text-text">Tautan Proyek</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text">
                  Live Demo / Website URL
                </label>
                <Input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://demo.example.com"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-text">
                  GitHub Repository (Umum / Monorepo)
                </label>
                <Input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/repo"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-text">
                  GitHub Frontend URL
                </label>
                <Input
                  type="url"
                  value={githubFrontendUrl}
                  onChange={(e) => setGithubFrontendUrl(e.target.value)}
                  placeholder="https://github.com/username/repo-frontend"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-text">
                  GitHub Backend URL
                </label>
                <Input
                  type="url"
                  value={githubBackendUrl}
                  onChange={(e) => setGithubBackendUrl(e.target.value)}
                  placeholder="https://github.com/username/repo-backend"
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-text">Tautan Lainnya</p>
                  <p className="text-[11px] text-muted">
                    Tambahkan link tambahan seperti Desain Figma, Dokumentasi API, Video Demo, atau
                    Artikel.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setExtraLinks((prev) => [...prev, { label: '', url: '' }])}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tambah Link</span>
                </Button>
              </div>

              {extraLinks.length > 0 ? (
                <div className="space-y-2.5">
                  {extraLinks.map((item, idx) => (
                    <div key={`extra-link-${idx}`} className="grid gap-2 sm:grid-cols-12">
                      <div className="sm:col-span-4">
                        <Input
                          value={item.label}
                          onChange={(e) =>
                            setExtraLinks((prev) =>
                              prev.map((row, rowIdx) =>
                                rowIdx === idx ? { ...row, label: e.target.value } : row
                              )
                            )
                          }
                          maxLength={60}
                          placeholder="Label (mis. Desain Figma)"
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <Input
                          type="url"
                          value={item.url}
                          onChange={(e) =>
                            setExtraLinks((prev) =>
                              prev.map((row, rowIdx) =>
                                rowIdx === idx ? { ...row, url: e.target.value } : row
                              )
                            )
                          }
                          placeholder="https://..."
                        />
                      </div>
                      <div className="flex items-center sm:col-span-1 sm:justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setExtraLinks((prev) => prev.filter((_, rowIdx) => rowIdx !== idx))
                          }
                          aria-label="Hapus link tambahan"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-red-500 transition-colors hover:border-red-500/40 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted">Belum ada tautan tambahan.</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="project-featured"
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            <label htmlFor="project-featured" className="text-sm font-medium text-text">
              Tampilkan sebagai Featured Project di Homepage
            </label>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-text">Teknologi yang Digunakan</p>
            {technologies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {technologies.map((tech) => {
                  const selected = selectedTechIds.includes(tech.id);
                  return (
                    <button
                      key={tech.id}
                      type="button"
                      onClick={() => toggleTech(tech.id)}
                      className={cn(
                        'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                        selected
                          ? 'border-accent bg-accent text-accent-foreground'
                          : 'border-border bg-bg text-muted hover:text-text'
                      )}
                    >
                      {tech.name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted">
                Belum ada teknologi. Tambahkan terlebih dahulu di menu Technologies.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {saving
                  ? 'Menyimpan...'
                  : mode === 'create'
                    ? 'Simpan & Lanjut Upload Media'
                    : 'Simpan Perubahan'}
              </span>
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push('/admin/projects')}>
              Kembali
            </Button>
          </div>
        </Card>
      </form>

      {mode === 'edit' && initialProject ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Thumbnail Uploader */}
          <Card className="space-y-4 lg:col-span-5">
            <h2 className="font-heading text-lg font-bold text-text">Thumbnail Proyek</h2>
            <p className="text-xs text-muted">
              Disimpan ke bucket Supabase <code>projects</code> (maks 5 MB: JPEG, PNG, WebP, AVIF).
            </p>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-bg">
              {isValidHttpUrl(thumbnailUrl) ? (
                <Image
                  src={thumbnailUrl}
                  alt={title || 'Thumbnail'}
                  fill
                  sizes="(max-width: 1024px) 100vw, 400px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-muted">
                  Belum ada thumbnail
                </div>
              )}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent">
              <Upload className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>{uploadingThumb ? 'Mengunggah...' : 'Upload / Ganti Thumbnail'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleThumbnailUpload}
                disabled={uploadingThumb}
                className="sr-only"
              />
            </label>
          </Card>

          {/* Gallery Manager */}
          <Card className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-text">Galeri Proyek</h2>
                <p className="text-xs text-muted">
                  Unggah beberapa screenshot proyek sekaligus dan atur urutan tampilnya.
                </p>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>{uploadingGallery ? 'Mengunggah...' : 'Tambah Gambar'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleGalleryUpload}
                  disabled={uploadingGallery}
                  className="sr-only"
                />
              </label>
            </div>

            {galleryImages.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {galleryImages.map((img, idx) => (
                  <div
                    key={img.id}
                    className="overflow-hidden rounded-xl border border-border bg-bg"
                  >
                    <div className="relative aspect-[16/10] w-full">
                      {isValidHttpUrl(img.imageUrl) ? (
                        <Image
                          src={img.imageUrl}
                          alt={img.caption || `Gallery ${idx + 1}`}
                          fill
                          sizes="300px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between p-2.5">
                      <span className="text-xs font-medium text-muted">#{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveImage(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move up"
                          className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-text disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveImage(idx, 1)}
                          disabled={idx === galleryImages.length - 1}
                          aria-label="Move down"
                          className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-text disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteImage(img.id)}
                          aria-label="Delete image"
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border py-10 text-center text-xs text-muted">
                Belum ada gambar galeri untuk proyek ini.
              </div>
            )}
          </Card>
        </div>
      ) : null}
    </div>
  );
}
