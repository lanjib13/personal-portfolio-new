'use client';

import * as React from 'react';
import Image from 'next/image';
import { ExternalLink, FileText, Save, Upload } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { adminGet, adminPut, adminUpload, AdminApiError } from '@/lib/admin-api';
import { isValidHttpUrl } from '@/lib/utils';
import type { Profile } from '@/types/api';

export default function AdminProfilePage() {
  const { showToast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [uploadingCv, setUploadingCv] = React.useState(false);

  const [name, setName] = React.useState('');
  const [headline, setHeadline] = React.useState('');
  const [bio, setBio] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [location, setLocation] = React.useState('');
  const [photoUrl, setPhotoUrl] = React.useState<string | null>(null);
  const [cvUrl, setCvUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    adminGet<Profile>('/profile')
      .then((data) => {
        setName(data.name ?? '');
        setHeadline(data.headline ?? '');
        setBio(data.bio ?? '');
        setEmail(data.email ?? '');
        setPhone(data.phone ?? '');
        setLocation(data.location ?? '');
        setPhotoUrl(data.photoUrl ?? null);
        setCvUrl(data.cvUrl ?? null);
      })
      .catch(() => {
        // Profil belum ada; biarkan form kosong siap diisi
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await adminPut<Profile>('/admin/profile', {
        name: name.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
        email: email.trim() || null,
        phone: phone.trim() || null,
        location: location.trim() || null,
      });
      setPhotoUrl(updated.photoUrl);
      setCvUrl(updated.cvUrl);
      showToast('Profil berhasil disimpan');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menyimpan profil', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingPhoto(true);
    try {
      const updated = await adminUpload<Profile>('/admin/profile/photo', formData);
      setPhotoUrl(updated.photoUrl);
      showToast('Foto profil berhasil diunggah ke Supabase Storage');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal mengunggah foto', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingCv(true);
    try {
      const updated = await adminUpload<Profile>('/admin/profile/cv', formData);
      setCvUrl(updated.cvUrl);
      showToast('CV PDF berhasil diunggah ke Supabase Storage');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal mengunggah CV', 'error');
    } finally {
      setUploadingCv(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-border" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Profile</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola informasi pribadi, foto profil (bucket <code>profile</code>), dan CV PDF (bucket{' '}
          <code>documents</code>).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSave} className="space-y-5 lg:col-span-8">
          <Card className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">Nama Lengkap *</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Nama Anda"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">Lokasi</label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Jakarta, Indonesia"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">Headline *</label>
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                required
                placeholder="Full-Stack Developer & UI Engineer"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">Bio / Personal Story *</label>
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                required
                className="min-h-[180px]"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">Email Kontak</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@example.com"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">No. Telepon</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 812..."
                />
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Profil'}</span>
              </Button>
            </div>
          </Card>
        </form>

        <div className="space-y-6 lg:col-span-4">
          <Card className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-text">Foto Profil</h2>
            <div className="relative mx-auto aspect-square w-44 overflow-hidden rounded-2xl border border-border bg-bg">
              {isValidHttpUrl(photoUrl) ? (
                <Image src={photoUrl} alt="Foto profil" fill sizes="176px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-muted">
                  Belum ada foto
                </div>
              )}
            </div>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent">
              <Upload className="h-4 w-4 text-accent" />
              <span>{uploadingPhoto ? 'Mengunggah...' : 'Upload Foto Baru'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="sr-only"
              />
            </label>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-text">CV (PDF)</h2>
            {isValidHttpUrl(cvUrl) ? (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-border bg-bg px-4 py-3 text-sm font-medium text-text hover:border-accent"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-4 w-4 text-accent" />
                  <span>CV Saat Ini</span>
                </span>
                <ExternalLink className="h-4 w-4 text-muted" />
              </a>
            ) : (
              <p className="text-xs text-muted">Belum ada CV diunggah (maks 10 MB PDF).</p>
            )}

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent">
              <Upload className="h-4 w-4 text-accent" />
              <span>{uploadingCv ? 'Mengunggah...' : 'Upload CV PDF'}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleCvUpload}
                disabled={uploadingCv}
                className="sr-only"
              />
            </label>
          </Card>
        </div>
      </div>
    </div>
  );
}
