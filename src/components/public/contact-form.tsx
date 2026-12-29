'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useLanguage } from '@/components/shared/language-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { API_BASE_URL } from '@/lib/api';
import { contactFormSchema } from '@/lib/validations/contact';

type FieldErrors = Partial<Record<'name' | 'email' | 'subject' | 'body', string>>;

export function ContactForm() {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [website, setWebsite] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setServerError(null);

    const parsed = contactFormSchema.safeParse({ name, email, subject, body, website });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const json = (await res.json()) as {
        success?: boolean;
        message?: string;
        errors?: Array<{ field: string; message: string }>;
      };

      if (!res.ok) {
        if (res.status === 422 && Array.isArray(json.errors)) {
          const nextErrors: FieldErrors = {};
          for (const err of json.errors) {
            const key = err.field as keyof FieldErrors;
            if (!nextErrors[key]) nextErrors[key] = err.message;
          }
          setFieldErrors(nextErrors);
        }
        setServerError(
          json.message ||
            (res.status === 429
              ? t(
                  'Terlalu banyak pesan dikirim. Silakan coba lagi beberapa menit lagi.',
                  'Too many messages sent. Please try again in a few minutes.'
                )
              : t(
                  'Gagal mengirim pesan. Periksa kembali isian Anda.',
                  'Failed to send message. Please check your entries.'
                ))
        );
        return;
      }

      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setBody('');
      setWebsite('');
    } catch {
      setServerError(
        t(
          'Tidak dapat terhubung ke server. Silakan coba beberapa saat lagi.',
          'Unable to connect to the server. Please try again shortly.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-[24px] border border-border bg-white p-7 text-center dark:bg-surface sm:p-8">
        <CheckCircle2 className="mx-auto h-12 w-12 text-accent" aria-hidden="true" />
        <h3 className="mt-4 font-heading text-2xl font-bold text-text">
          {t('Pesan Terkirim', 'Message Sent')}
        </h3>
        <p className="mt-2 max-w-sm text-sm text-muted">
          {t(
            'Terima kasih sudah menghubungi. Pesan Anda telah tersimpan dan akan segera saya balas.',
            'Thank you for reaching out. Your message has been saved and I will reply shortly.'
          )}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6 rounded-full"
          onClick={() => setSubmitted(false)}
        >
          {t('Kirim pesan lain', 'Send another message')}
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex h-full flex-col justify-between rounded-[24px] border border-border bg-white p-7 dark:bg-surface sm:p-8"
    >
      <div className="flex flex-1 flex-col">
        <div>
          <h3 className="font-heading text-xl font-bold text-text">
            {t('Kirim Pesan', 'Send a Message')}
          </h3>
          <p className="mt-1.5 text-sm text-muted">
            {t(
              'Tulis detail singkat pesan Anda di bawah ini.',
              'Share a brief summary of your inquiry below.'
            )}
          </p>
        </div>

        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="mt-6 flex flex-1 flex-col space-y-5">
          {serverError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {serverError}
            </div>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-text">
                {t('Nama', 'Name')}
              </label>
              <Input
                id="contact-name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('Nama lengkap Anda', 'Your full name')}
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name ? (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{fieldErrors.name}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-text">
                Email
              </label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('anda@contoh.com', 'you@example.com')}
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email ? (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{fieldErrors.email}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium text-text">
              {t('Subjek', 'Subject')}
            </label>
            <Input
              id="contact-subject"
              name="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t(
                'Diskusi proyek, kolaborasi, atau rekrutmen',
                'Project discussion, collaboration, or hiring'
              )}
              aria-invalid={Boolean(fieldErrors.subject)}
            />
            {fieldErrors.subject ? (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{fieldErrors.subject}</p>
            ) : null}
          </div>

          <div className="flex flex-1 flex-col">
            <label htmlFor="contact-body" className="mb-1.5 block text-sm font-medium text-text">
              {t('Pesan', 'Message')}
            </label>
            <Textarea
              id="contact-body"
              name="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t(
                'Ceritakan tentang proyek, linimasa, atau peluang yang ingin didiskusikan...',
                'Tell me about the project, timeline, or opportunity you want to discuss...'
              )}
              aria-invalid={Boolean(fieldErrors.body)}
              className="min-h-[140px] flex-1"
            />
            {fieldErrors.body ? (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{fieldErrors.body}</p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Button type="submit" size="lg" disabled={loading} className="w-full rounded-full sm:w-auto">
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{loading ? t('Mengirim...', 'Sending...') : t('Kirim Pesan', 'Send Message')}</span>
        </Button>
      </div>
    </form>
  );
}
