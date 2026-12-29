'use client';

import * as React from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  adminDelete,
  adminGet,
  adminPost,
  adminPut,
  AdminApiError,
} from '@/lib/admin-api';
import type { Technology } from '@/types/api';

export default function AdminTechnologiesPage() {
  const { showToast } = useToast();
  const [items, setItems] = React.useState<Technology[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [name, setName] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [icon, setIcon] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    adminGet<Technology[]>('/technologies')
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setIcon('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        icon: icon.trim() || null,
      };
      if (editingId) {
        await adminPut(`/admin/technologies/${editingId}`, payload);
        showToast('Teknologi diperbarui');
      } else {
        await adminPost('/admin/technologies', payload);
        showToast('Teknologi ditambahkan');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menyimpan teknologi', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus teknologi ini?')) return;
    try {
      await adminDelete(`/admin/technologies/${id}`);
      showToast('Teknologi dihapus');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Technologies</h1>
        <p className="mt-1 text-sm text-muted">
          Master daftar teknologi untuk tagging & filter halaman Projects publik.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label className="mb-1.5 block text-xs font-medium text-text">Nama Teknologi *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Next.js / PostgreSQL"
            />
          </div>

          <div className="md:col-span-4">
            <label className="mb-1.5 block text-xs font-medium text-text">
              Slug (otomatis jika kosong)
            </label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="nextjs"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-text">Icon</label>
            <Input
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="layers"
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
          <div className="p-6 text-sm text-muted">Memuat teknologi...</div>
        ) : items.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted">
              <tr>
                <th className="px-6 py-3.5">Nama</th>
                <th className="px-6 py-3.5">Slug Filter</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((tech) => (
                <tr key={tech.id}>
                  <td className="px-6 py-3.5 font-medium text-text">{tech.name}</td>
                  <td className="px-6 py-3.5 font-mono text-xs text-muted">{tech.slug}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(tech.id);
                          setName(tech.name);
                          setSlug(tech.slug);
                          setIcon(tech.icon ?? '');
                        }}
                        aria-label="Edit"
                        className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tech.id)}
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
          <div className="p-8 text-center text-sm text-muted">Belum ada teknologi.</div>
        )}
      </Card>
    </div>
  );
}
