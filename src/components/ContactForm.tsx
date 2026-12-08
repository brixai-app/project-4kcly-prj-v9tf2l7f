import React, { useMemo, useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Send, User } from 'lucide-react';
import { toast } from 'sonner';
import type { ContactFormState } from '@/types';
import { cn } from '@/lib/utils';

type FieldErrors = Partial<Record<keyof ContactFormState, string>>;

export function ContactForm({ className = '' }: { className?: string }) {
  const [form, setForm] = useState<ContactFormState>({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactFormState, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (values: ContactFormState) => {
    const next: FieldErrors = {};
    if (!values.name.trim()) next.name = 'Name is required.';
    if (!values.email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'Enter a valid email address.';
    if (!values.subject.trim()) next.subject = 'Subject is required.';
    if (!values.message.trim()) next.message = 'Message is required.';
    else if (values.message.trim().length < 20) next.message = 'Message should be at least 20 characters.';
    return next;
  };

  const isValid = useMemo(() => Object.keys(validate(form)).length === 0, [form]);

  const handleChange = (field: keyof ContactFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleBlur = (field: keyof ContactFormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(form));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setTouched({ name: true, email: true, subject: true, message: true });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => null)) as { message?: string; error?: string } | null;
      if (!res.ok) throw new Error(data?.error ?? 'Unable to send your message.');
      toast.success(data?.message ?? 'Message sent successfully.');
      setForm({ name: '', email: '', subject: '', message: '' });
      setErrors({});
      setTouched({});
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBase =
    'w-full rounded-md border border-[#D4D5D1] bg-white px-4 py-3 text-sm text-[#222222] outline-none transition placeholder:text-[#62666B] focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/15';
  const labelBase = 'mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#62666B]';

  return (
    <section className={cn('w-full rounded-[8px] border border-[#D4D5D1] bg-[#F1F1EE] p-5 sm:p-6', className)}>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#62666B]">
            <MessageCircle className="h-4 w-4" />
            Contact
          </p>
          <h2 className="font-['Playfair_Display',serif] text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
            Start a conversation
          </h2>
        </div>
        <div className="hidden rounded-md border border-[#D4D5D1] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#62666B] sm:block">
          Response within 24h
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelBase} htmlFor="name">
              <User className="h-4 w-4" />
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              aria-invalid={Boolean(touched.name && errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
              className={inputBase}
              placeholder="Your full name"
            />
            {touched.name && errors.name ? (
              <p id="name-error" className="mt-2 text-sm text-red-600">
                {errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label className={labelBase} htmlFor="email">
              <Mail className="h-4 w-4" />
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              aria-invalid={Boolean(touched.email && errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              className={inputBase}
              placeholder="name@domain.com"
            />
            {touched.email && errors.email ? (
              <p id="email-error" className="mt-2 text-sm text-red-600">
                {errors.email}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label className={labelBase} htmlFor="subject">
            <Send className="h-4 w-4" />
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            value={form.subject}
            onChange={(e) => handleChange('subject', e.target.value)}
            onBlur={() => handleBlur('subject')}
            aria-invalid={Boolean(touched.subject && errors.subject)}
            aria-describedby={errors.subject ? 'subject-error' : undefined}
            className={inputBase}
            placeholder="Project inquiry, press, wholesale..."
          />
          {touched.subject && errors.subject ? (
            <p id="subject-error" className="mt-2 text-sm text-red-600">
              {errors.subject}
            </p>
          ) : null}
        </div>

        <div>
          <label className={labelBase} htmlFor="message">
            <MessageCircle className="h-4 w-4" />
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={6}
            value={form.message}
            onChange={(e) => handleChange('message', e.target.value)}
            onBlur={() => handleBlur('message')}
            aria-invalid={Boolean(touched.message && errors.message)}
            aria-describedby={errors.message ? 'message-error' : undefined}
            className={cn(inputBase, 'resize-none')}
            placeholder="Tell us about your product interest, timeline, or collaboration idea."
          />
          {touched.message && errors.message ? (
            <p id="message-error" className="mt-2 text-sm text-red-600">
              {errors.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 border-t border-[#D4D5D1] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#62666B]">
            By sending this form, you agree to be contacted about your inquiry.
          </p>
          <button
            type="submit"
            disabled={isSubmitting || !isValid}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#007AFF] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-[#0062CC] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <CheckCircle2 className="h-4 w-4 animate-pulse" />
                Sending
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send Message
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

export default ContactForm;