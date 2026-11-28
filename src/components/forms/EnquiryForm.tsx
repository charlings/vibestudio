'use client';

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { enquiryTypes } from '@/content/enquiry';
import type { EnquiryType } from '@/content/types';
import { track } from '@/lib/analytics';
import { cx } from '@/lib/cx';
import styles from './EnquiryForm.module.css';

type FieldName = 'firstName' | 'lastName' | 'email' | 'message';
type Status = 'idle' | 'sending' | 'success' | 'error';

interface Props {
  /** Chip that starts selected (from ?type= or a service row). Defaults to Event */
  defaultType?: EnquiryType;
  /** Artist being booked, sent in a hidden field (spec 6.8) */
  artist?: string;
  /** Shown in the failure message so a lost enquiry is never a dead end */
  phone: { label: string; href: string };
  whatsapp: string;
  /** Wrap the form in a card (surface, 2 px red rule) from 768 px up */
  card?: boolean;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: Record<FieldName, string>): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};
  if (!values.firstName.trim()) errors.firstName = 'Enter your first name.';
  if (!values.lastName.trim()) errors.lastName = 'Enter your last name.';
  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL.test(values.email.trim())) errors.email = 'Enter a valid email address, like name@example.com.';
  if (!values.message.trim()) errors.message = 'Tell us a little about what you need.';
  return errors;
}

/**
 * The enquiry form (spec 6.8). Radio chips for the type, four required fields, and the states
 * default, focus, error, disabled, sending and success. On a failed submit focus moves to the first invalid field.
 */
export function EnquiryForm({ defaultType = 'Event', artist, phone, whatsapp, card = true }: Props) {
  const uid = useId();
  const [type, setType] = useState<EnquiryType>(defaultType);
  const [values, setValues] = useState<Record<FieldName, string>>({ firstName: '', lastName: '', email: '', message: '' });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const refs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  const doneRef = useRef<HTMLHeadingElement>(null);

  const sending = status === 'sending';

  const onChange = (name: FieldName) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [name]: e.target.value };
    setValues(next);
    // Once a field has shown an error, clear it as soon as the value is fixed
    if (errors[name]) {
      const fixed = validate(next)[name];
      setErrors((prev) => ({ ...prev, [name]: fixed }));
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const found = validate(values);
    setErrors(found);
    const first = (['firstName', 'lastName', 'email', 'message'] as FieldName[]).find((n) => found[n]);
    if (first) {
      refs.current[first]?.focus();
      return;
    }

    setStatus('sending');
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          type,
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
          artist: artist || undefined,
          website: String(data.get('website') ?? ''),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track('enquiry_submit', { type });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  // Move focus to the thank-you heading once it is on the page. An effect (not a timer) cannot run before it exists.
  useEffect(() => {
    if (status === 'success') doneRef.current?.focus();
  }, [status]);

  if (status === 'success') {
    return (
      <div className={cx(styles.shell, card && styles.card)} role="status">
        <div className={styles.doneIcon}>
          <Icon name="check" size={28} />
        </div>
        <h2 ref={doneRef} tabIndex={-1} className={cx('display', styles.doneTitle)}>
          Thanks, we have your message
        </h2>
        <p className={cx('body', styles.doneText)}>We will reply to the email address you gave us.</p>
        <div className={styles.doneAction}>
          <Button href="/" kind="outline" arrow>
            Back to home
          </Button>
        </div>
      </div>
    );
  }

  const control = (name: FieldName) => ({
    id: `${uid}-${name}`,
    name,
    value: values[name],
    onChange: onChange(name),
    'aria-required': true as const,
    'aria-invalid': errors[name] ? (true as const) : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-error` : undefined,
  });

  const error = (name: FieldName) =>
    errors[name] ? (
      <p id={`${uid}-${name}-error`} className={styles.error}>
        <Icon name="alert" size={16} />
        <span>{errors[name]}</span>
      </p>
    ) : null;

  return (
    <form className={cx(styles.shell, card && styles.card)} onSubmit={onSubmit} noValidate aria-busy={sending}>
      <fieldset className={styles.reset} disabled={sending}>
        <fieldset className={styles.types}>
          <legend className={cx('label', styles.legend)}>I am looking for</legend>
          <div className={styles.chips}>
            {enquiryTypes.map((t) => (
              <label key={t} className={styles.chip}>
                <input
                  type="radio"
                  name="type"
                  value={t}
                  checked={type === t}
                  onChange={() => setType(t)}
                  className={styles.radio}
                />
                <span className={styles.face}>{t}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.names}>
          <div className={styles.field}>
            <label htmlFor={`${uid}-firstName`} className={cx('label', styles.label)}>
              First name<span className={styles.star} aria-hidden="true"> *</span>
            </label>
            <input
              {...control('firstName')}
              ref={(el) => {
                refs.current.firstName = el;
              }}
              type="text"
              autoComplete="given-name"
              required
              className={styles.control}
            />
            {error('firstName')}
          </div>
          <div className={styles.field}>
            <label htmlFor={`${uid}-lastName`} className={cx('label', styles.label)}>
              Last name<span className={styles.star} aria-hidden="true"> *</span>
            </label>
            <input
              {...control('lastName')}
              ref={(el) => {
                refs.current.lastName = el;
              }}
              type="text"
              autoComplete="family-name"
              required
              className={styles.control}
            />
            {error('lastName')}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor={`${uid}-email`} className={cx('label', styles.label)}>
            Email<span className={styles.star} aria-hidden="true"> *</span>
          </label>
          <input
            {...control('email')}
            ref={(el) => {
              refs.current.email = el;
            }}
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            className={styles.control}
          />
          {error('email')}
        </div>

        <div className={styles.field}>
          <label htmlFor={`${uid}-message`} className={cx('label', styles.label)}>
            Message<span className={styles.star} aria-hidden="true"> *</span>
          </label>
          <textarea
            {...control('message')}
            ref={(el) => {
              refs.current.message = el;
            }}
            rows={4}
            required
            className={cx(styles.control, styles.area)}
          />
          {error('message')}
        </div>

        {/* Spam trap: people never see or fill this */}
        <div className={styles.trap} aria-hidden="true">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {status === 'error' && (
          <div className={styles.alert} role="alert">
            <Icon name="alert" size={20} />
            <p>
              We could not send your enquiry. Please try again, or{' '}
              <a href={phone.href}>call {phone.label}</a> or <a href={whatsapp}>message us on WhatsApp</a>.
            </p>
          </div>
        )}

        <div className={styles.submit}>
          <Button type="submit" size="form" full arrow={!sending} disabled={sending}>
            {sending ? 'Sending' : 'Send enquiry'}
          </Button>
        </div>
      </fieldset>
      <p className="sr-only" aria-live="polite">
        {sending ? 'Sending your enquiry' : ''}
      </p>
    </form>
  );
}
