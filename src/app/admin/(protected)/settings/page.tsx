'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Layers, Save, Upload } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { adminGet, adminPut, adminUpload, AdminApiError } from '@/lib/admin-api';
import { getLanyardPresets, isValidHexColor, isValidLanyardColor } from '@/lib/lanyard-theme';
import { isValidHttpUrl } from '@/lib/utils';
import type { SiteSettings } from '@/types/api';

const ACCENT_PRESETS = [
  { hex: '#FF4D00', label: 'Flame Orange' },
  { hex: '#2F5BFF', label: 'Electric Blue' },
  { hex: '#C6F432', label: 'Acid Lime' },
  { hex: '#0EA5E9', label: 'Sky Blue' },
  { hex: '#10B981', label: 'Emerald' },
  { hex: '#F97316', label: 'Signal Orange' },
] as const;

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [uploadingFavicon, setUploadingFavicon] = React.useState(false);
  const [uploadingHeroBg, setUploadingHeroBg] = React.useState(false);

  const [siteName, setSiteName] = React.useState('');
  const [seoTitle, setSeoTitle] = React.useState('');
  const [seoDescription, setSeoDescription] = React.useState('');
  const [accentColor, setAccentColor] = React.useState('#FF4D00');
  const [lanyardColor, setLanyardColor] = React.useState('obsidian');
  const [defaultTheme, setDefaultTheme] = React.useState<'light' | 'dark' | 'system'>('system');
  const [privacyPolicy, setPrivacyPolicy] = React.useState('');
  const [faviconUrl, setFaviconUrl] = React.useState<string | null>(null);
  const [heroBgUrl, setHeroBgUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    adminGet<SiteSettings>('/settings')
      .then((data) => {
        setSiteName(data.site_name ?? '');
        setSeoTitle(data.seo_title ?? '');
        setSeoDescription(data.seo_description ?? '');
        setAccentColor(data.accent_color ?? '#FF4D00');
        setLanyardColor(
          isValidLanyardColor(data.lanyard_color) ? data.lanyard_color : 'obsidian',
        );
        if (
          data.default_theme === 'light' ||
          data.default_theme === 'dark' ||
          data.default_theme === 'system'
        ) {
          setDefaultTheme(data.default_theme);
        }
        setPrivacyPolicy(data.privacy_policy_content ?? '');
        setFaviconUrl(data.favicon_url ?? null);
        setHeroBgUrl(data.hero_bg_url ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await adminPut<SiteSettings>('/admin/settings', {
        ...(siteName.trim() ? { site_name: siteName.trim() } : {}),
        ...(seoTitle.trim() ? { seo_title: seoTitle.trim() } : {}),
        ...(seoDescription.trim() ? { seo_description: seoDescription.trim() } : {}),
        accent_color: accentColor,
        lanyard_color: lanyardColor,
        default_theme: defaultTheme,
        privacy_policy_content: privacyPolicy,
      });
      setFaviconUrl(updated.favicon_url ?? faviconUrl);
      setHeroBgUrl(updated.hero_bg_url ?? heroBgUrl);
      showToast('Pengaturan website berhasil disimpan');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menyimpan pengaturan', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingFavicon(true);
    try {
      const updated = await adminUpload<SiteSettings>('/admin/settings/favicon', formData);
      setFaviconUrl(updated.favicon_url ?? null);
      showToast('Favicon berhasil diunggah ke bucket profile');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal mengunggah favicon', 'error');
    } finally {
      setUploadingFavicon(false);
    }
  };

  const handleHeroBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingHeroBg(true);
    try {
      const updated = await adminUpload<SiteSettings>('/admin/settings/hero-bg', formData);
      setHeroBgUrl(updated.hero_bg_url ?? null);
      showToast('Background Hero berhasil diunggah ke bucket profile');
    } catch (err) {
      showToast(
        err instanceof AdminApiError ? err.message : 'Gagal mengunggah background Hero',
        'error'
      );
    } finally {
      setUploadingHeroBg(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-border" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted">
          Atur identitas situs, SEO dasar, preset warna aksen WCAG, tema default, dan favicon.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-5 lg:col-span-8">
          <Card className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">Nama Website</label>
              <Input
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="Personal Portfolio"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">SEO Title</label>
              <Input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Nama — Full-Stack Developer"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">SEO Description</label>
              <Textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="min-h-[90px]"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-medium text-text">Warna Aksen (WCAG Presets)</p>
                <div className="flex flex-wrap gap-2.5">
                  {ACCENT_PRESETS.map((preset) => {
                    const active = accentColor.toUpperCase() === preset.hex;
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setAccentColor(preset.hex)}
                        title={preset.label}
                        className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2 text-xs font-medium text-text"
                      >
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-full border border-black/10"
                          style={{ backgroundColor: preset.hex }}
                        >
                          {active ? <Check className="h-3 w-3 text-white mix-blend-difference" /> : null}
                        </span>
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-text">Mode Tema Default</label>
                <select
                  value={defaultTheme}
                  onChange={(e) =>
                    setDefaultTheme(e.target.value as 'light' | 'dark' | 'system')
                  }
                  className="flex h-11 w-full rounded-xl border border-border bg-bg px-3.5 text-sm text-text"
                >
                  <option value="system">System</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-text">
                Warna Kartu Profil (Lanyard)
              </p>
              <div className="flex flex-wrap gap-2.5">
                {getLanyardPresets(accentColor).map((preset) => {
                  const active = lanyardColor === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setLanyardColor(preset.id)}
                      title={preset.label}
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2 text-xs font-medium text-text"
                    >
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded-full border border-black/10"
                        style={{ backgroundColor: preset.swatch }}
                      >
                        {active ? (
                          <Check className="h-3 w-3 text-white mix-blend-difference" />
                        ) : null}
                      </span>
                      <span>{preset.label}</span>
                    </button>
                  );
                })}

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2 text-xs font-medium text-text">
                  <span
                    className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full border border-black/10"
                    style={
                      isValidHexColor(lanyardColor)
                        ? { backgroundColor: lanyardColor }
                        : {
                            background:
                              'conic-gradient(#ff4d00, #f59e0b, #10b981, #0ea5e9, #6366f1, #ec4899, #ff4d00)',
                          }
                    }
                  >
                    <input
                      type="color"
                      value={isValidHexColor(lanyardColor) ? lanyardColor : '#1C524B'}
                      onChange={(e) => setLanyardColor(e.target.value.toUpperCase())}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </span>
                  <span>
                    {isValidHexColor(lanyardColor)
                      ? `Kustom (${lanyardColor})`
                      : 'Warna Kustom'}
                  </span>
                </label>
              </div>
              <p className="mt-1.5 text-xs text-muted">
                Warna default kartu ID gantung di halaman beranda dan /about. Pengunjung tetap
                dapat menggantinya secara langsung lewat pemilih warna di bawah kartu.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">
                Konten Privacy Policy (opsional)
              </label>
              <Textarea
                value={privacyPolicy}
                onChange={(e) => setPrivacyPolicy(e.target.value)}
                placeholder="Kosongkan untuk menggunakan teks kebijakan privasi bawaan..."
              />
            </div>

            <div className="border-t border-border pt-4">
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
              </Button>
            </div>
          </Card>
        </form>

        <div className="space-y-6 lg:col-span-4">
          <Card className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-text">Background Hero</h2>
            <p className="text-xs text-muted">
              Foto cadangan Hero beranda (bucket <code>profile</code>, maks 5 MB). Untuk memasang
              banyak foto sekaligus teks yang berubah otomatis, gunakan menu{' '}
              <Link href="/admin/hero" className="font-semibold text-accent hover:underline">
                Hero Slides
              </Link>
              .
            </p>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-bg">
              <Image
                src={isValidHttpUrl(heroBgUrl) ? heroBgUrl : '/images/hero-bg.jpg'}
                alt="Preview Background Hero"
                fill
                unoptimized
                sizes="360px"
                className="object-cover"
              />
            </div>

            <div className="space-y-2">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent">
                <Upload className="h-4 w-4 text-accent" />
                <span>{uploadingHeroBg ? 'Mengunggah...' : 'Upload Background Hero'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleHeroBgUpload}
                  disabled={uploadingHeroBg}
                  className="sr-only"
                />
              </label>

              <Link
                href="/admin/hero"
                className="flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Kelola Multi-Slide Hero</span>
              </Link>
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-text">Favicon</h2>
            <p className="text-xs text-muted">
              Format yang didukung: PNG, WebP, AVIF, atau ICO (disimpan di bucket{' '}
              <code>profile</code>).
            </p>

            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-border bg-bg">
              {isValidHttpUrl(faviconUrl) ? (
                <Image src={faviconUrl} alt="Favicon" width={48} height={48} />
              ) : (
                <span className="text-xs text-muted">Default</span>
              )}
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent">
              <Upload className="h-4 w-4 text-accent" />
              <span>{uploadingFavicon ? 'Mengunggah...' : 'Upload Favicon'}</span>
              <input
                type="file"
                accept="image/png,image/webp,image/avif,image/x-icon,.ico"
                onChange={handleFaviconUpload}
                disabled={uploadingFavicon}
                className="sr-only"
              />
            </label>
          </Card>
        </div>
      </div>
    </div>
  );
}
