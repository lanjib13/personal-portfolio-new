'use client';

import * as React from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Badge } from '@/components/ui/badge';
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
import type { Skill } from '@/types/api';

const CATEGORY_PRESETS = ['Programming Languages', 'Frontend', 'Backend', 'Database', 'Tools'];

export default function AdminSkillsPage() {
  const { showToast } = useToast();
  const [skills, setSkills] = React.useState<Skill[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [name, setName] = React.useState('');
  const [category, setCategory] = React.useState('Frontend');
  const [icon, setIcon] = React.useState('');
  const [sortOrder, setSortOrder] = React.useState(0);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    adminGet<Skill[]>('/skills')
      .then(setSkills)
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setIcon('');
    setSortOrder(skills.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        category: category.trim(),
        icon: icon.trim() || null,
        sortOrder: Number(sortOrder) || 0,
      };
      if (editingId) {
        await adminPut(`/admin/skills/${editingId}`, payload);
        showToast('Skill diperbarui');
      } else {
        await adminPost('/admin/skills', payload);
        showToast('Skill ditambahkan');
      }
      resetForm();
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menyimpan skill', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus skill ini?')) return;
    try {
      await adminDelete(`/admin/skills/${id}`);
      showToast('Skill dihapus');
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus', 'error');
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= skills.length) return;
    const copy = [...skills];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const payload = copy.map((item, idx) => ({ id: item.id, sortOrder: idx }));
    setSkills(copy.map((item, idx) => ({ ...item, sortOrder: idx })));

    try {
      await adminPatch('/admin/skills/reorder', { items: payload });
      showToast('Urutan skill diperbarui');
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal mengurutkan', 'error');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Skills</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola daftar kemampuan dan pengelompokan kategori.
        </p>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCategory(preset)}
              className="rounded-full border border-border bg-bg px-3 py-1 text-xs font-medium text-muted hover:border-accent hover:text-text"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-text">Nama Skill *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="TypeScript / Next.js"
            />
          </div>

          <div className="md:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-text">Kategori *</label>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              placeholder="Frontend"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-text">Icon (opsional)</label>
            <Input
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="code"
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
          <div className="p-6 text-sm text-muted">Memuat skills...</div>
        ) : skills.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted">
              <tr>
                <th className="px-6 py-3.5">Skill</th>
                <th className="px-6 py-3.5">Kategori</th>
                <th className="px-6 py-3.5">Urutan</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {skills.map((skill, idx) => (
                <tr key={skill.id}>
                  <td className="px-6 py-3.5 font-medium text-text">{skill.name}</td>
                  <td className="px-6 py-3.5">
                    <Badge variant="outline">{skill.category}</Badge>
                  </td>
                  <td className="px-6 py-3.5 text-muted">{skill.sortOrder}</td>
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
                        disabled={idx === skills.length - 1}
                        aria-label="Move down"
                        className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(skill.id);
                          setName(skill.name);
                          setCategory(skill.category);
                          setIcon(skill.icon ?? '');
                          setSortOrder(skill.sortOrder);
                        }}
                        aria-label="Edit"
                        className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(skill.id)}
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
          <div className="p-8 text-center text-sm text-muted">Belum ada skill.</div>
        )}
      </Card>
    </div>
  );
}
