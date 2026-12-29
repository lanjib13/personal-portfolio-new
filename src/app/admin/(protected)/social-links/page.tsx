'use client';

import * as React from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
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
  AdminApiError,
} from '@/lib/admin-api';
import type { SocialLink } from '@/types/api';

export default function AdminSocialLinksPage() {
  const { showToast } = useToast();
  const [items, setItems] = React.useState<SocialLink[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [platform, setPlatform] = React.useState('');
  const [url, setUrl] = React.useState('');
  const [sortOrder, setSortOrder] = React.useState(0);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    adminGet<SocialLink[]>('/social-links')
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setPlatform('');
    setUrl('');
    setSortOrder(items.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await adminPut(`/admin/social-links/${editingId}`, {
          platform: platform.trim(),
          url: url.trim(),
          sortOrder: Number(sortOrder) || 0,
        });
        showToast('Social link diperbarui');
      } else {
        await adminPost('/admin/social-links', {
          platform: platform.trim(),
          url: url.trim(),
          sortOrder: Number(sortOrder) || 0,
        });
        showToast('Social link ditambahkan');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Operasi gagal', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: SocialLink) => {
    setEditingId(item.id);
    setPlatform(item.platform);
    setUrl(item.url);
    setSortOrder(item.sortOrder);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus social link ini?')) return;
    try {
      await adminDelete(`/admin/social-links/${id}`);
      showToast('Social link dihapus');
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
      await adminPatch('/admin/social-links/reorder', { items: payload });
      showToast('Urutan social link diperbarui');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal mengurutkan', 'error');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Social Links</h1>
        <p className="mt-1 text-sm text-muted">Kelola tautan sosial media yang tampil di Hero, About, dan Footer.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-text">Platform *</label>
            <Input
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              required
              placeholder="GitHub / LinkedIn"
            />
          </div>

          <div className="md:col-span-5">
            <label className="mb-1.5 block text-xs font-medium text-text">URL *</label>
            <Input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              placeholder="https://github.com/username"
            />
          </div>

          <div className="md:col-span-2">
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

      <Card className="overflow-x-auto p-0">
        {loading ? (
          <div className="p-6 text-sm text-muted">Memuat data...</div>
        ) : items.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted">
              <tr>
                <th className="px-6 py-3.5">Platform</th>
                <th className="px-6 py-3.5">URL</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="px-6 py-3.5 font-medium text-text">{item.platform}</td>
                  <td className="px-6 py-3.5 text-muted">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-border hover:text-accent"
                    >
                      {item.url}
                    </a>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === items.length - 1}
                        aria-label="Move down"
                        className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-8 text-center text-sm text-muted">Belum ada social link.</div>
        )}
      </Card>
    </div>
  );
}
