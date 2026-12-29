'use client';

import * as React from 'react';
import { Mail, Trash2 } from 'lucide-react';
import { useToast } from '@/components/admin/toast-provider';
import { Badge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  adminDelete,
  adminGetPaginated,
  adminPatch,
  AdminApiError,
} from '@/lib/admin-api';
import { cn, formatMonthYear } from '@/lib/utils';
import type { Message, MessageStatus } from '@/types/api';

export default function AdminMessagesPage() {
  const { showToast } = useToast();
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [selected, setSelected] = React.useState<Message | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | MessageStatus>('ALL');
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page: '1', limit: '50' });
    if (statusFilter !== 'ALL') qs.set('status', statusFilter);

    adminGetPaginated<Message>(`/admin/messages?${qs.toString()}`)
      .then((res) => {
        setMessages(res.data);
        setSelected((prev) => {
          if (!prev) return res.data[0] ?? null;
          return res.data.find((m) => m.id === prev.id) ?? res.data[0] ?? null;
        });
      })
      .catch((err) => {
        showToast(err instanceof AdminApiError ? err.message : 'Gagal memuat pesan', 'error');
      })
      .finally(() => setLoading(false));
  }, [statusFilter, showToast]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (id: string, status: MessageStatus) => {
    try {
      const updated = await adminPatch<Message>(`/admin/messages/${id}/status`, { status });
      setMessages((prev) => prev.map((m) => (m.id === id ? updated : m)));
      setSelected((prev) => (prev?.id === id ? updated : prev));
      showToast(`Status pesan diubah menjadi ${status}`);
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal memperbarui status', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus pesan ini secara permanen?')) return;
    try {
      await adminDelete(`/admin/messages/${id}`);
      showToast('Pesan dihapus');
      setSelected((prev) => (prev?.id === id ? null : prev));
      load();
    } catch (err) {
      showToast(err instanceof AdminApiError ? err.message : 'Gagal menghapus pesan', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text sm:text-3xl">Messages</h1>
          <p className="mt-1 text-sm text-muted">Inbox pesan dari pengunjung formulir Contact.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['ALL', 'UNREAD', 'READ', 'REPLIED'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                statusFilter === status
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-border bg-surface text-muted hover:text-text'
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="divide-y divide-border overflow-hidden p-0 lg:col-span-5">
          {loading ? (
            <div className="p-6 text-sm text-muted">Memuat pesan...</div>
          ) : messages.length > 0 ? (
            messages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => setSelected(msg)}
                className={cn(
                  'block w-full p-4 text-left transition-colors hover:bg-bg',
                  selected?.id === msg.id ? 'bg-bg' : ''
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-text">{msg.name}</span>
                  <Badge variant={msg.status === 'UNREAD' ? 'accent' : 'outline'}>
                    {msg.status}
                  </Badge>
                </div>
                <p className="mt-1 truncate text-sm text-text/90">{msg.subject}</p>
                <p className="mt-1 text-xs text-muted">{formatMonthYear(msg.createdAt)}</p>
              </button>
            ))
          ) : (
            <div className="p-8 text-center text-sm text-muted">Tidak ada pesan masuk.</div>
          )}
        </Card>

        <Card className="lg:col-span-7">
          {selected ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                <div>
                  <h2 className="font-heading text-xl font-bold text-text">{selected.subject}</h2>
                  <p className="mt-1 text-sm text-muted">
                    Dari <strong className="text-text">{selected.name}</strong> ({selected.email})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      handleStatusChange(selected.id, e.target.value as MessageStatus)
                    }
                    aria-label="Ubah status pesan"
                    className="rounded-xl border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-text"
                  >
                    <option value="UNREAD">UNREAD</option>
                    <option value="READ">READ</option>
                    <option value="REPLIED">REPLIED</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDelete(selected.id)}
                    aria-label="Hapus pesan"
                    className="rounded-xl border border-border p-2 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="whitespace-pre-line text-sm leading-relaxed text-text sm:text-base">
                {selected.body}
              </div>

              <div className="border-t border-border pt-4">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  onClick={() => {
                    if (selected.status !== 'REPLIED') {
                      void handleStatusChange(selected.id, 'REPLIED');
                    }
                  }}
                  className={buttonClasses({ variant: 'primary', size: 'sm' })}
                >
                  <Mail className="h-4 w-4" />
                  <span>Balas via Email</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-muted">
              Pilih pesan di sebelah kiri untuk membaca detailnya.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
