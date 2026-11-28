import { NextResponse } from 'next/server';
import { enquiryTypes } from '@/content/enquiry';
import { site } from '@/content/site';
import type { EnquiryType } from '@/content/types';

/**
 * Enquiry endpoint. The form posts here; the message is validated again on the server and forwarded to
 * ENQUIRY_WEBHOOK_URL (a Zapier, Make, Formspree or Slack-style JSON webhook, or VIBE's own CRM).
 *
 * - No webhook set and NODE_ENV is production: answers 503, so an enquiry is never silently lost.
 * - No webhook set in development, or ENQUIRY_DEMO=true: logs the enquiry and answers 200 (for previews).
 */
export const dynamic = 'force-dynamic';

const LIMITS = { name: 120, email: 200, message: 4000, artist: 120 } as const;

interface Body {
  type?: unknown;
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  message?: unknown;
  artist?: unknown;
  website?: unknown;
}

const text = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  // Honeypot: bots fill the hidden field. Pretend it worked and send nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true });
  }

  const type = enquiryTypes.find((t) => t === body.type) as EnquiryType | undefined;
  const firstName = text(body.firstName, LIMITS.name);
  const lastName = text(body.lastName, LIMITS.name);
  const email = text(body.email, LIMITS.email);
  const message = text(body.message, LIMITS.message);
  const artist = text(body.artist, LIMITS.artist);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if (!type || !firstName || !lastName || !emailOk || !message) {
    return NextResponse.json({ ok: false, error: 'invalid_fields' }, { status: 422 });
  }

  const payload = {
    source: site.url,
    receivedAt: new Date().toISOString(),
    type,
    firstName,
    lastName,
    email,
    message,
    ...(artist ? { artist } : {}),
  };

  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (!webhook) {
    if (process.env.NODE_ENV !== 'production' || process.env.ENQUIRY_DEMO === 'true') {
      console.info('[enquiry] no ENQUIRY_WEBHOOK_URL set; enquiry not delivered:', JSON.stringify(payload));
      return NextResponse.json({ ok: true, delivered: false });
    }
    console.error('[enquiry] ENQUIRY_WEBHOOK_URL is not set; refusing to drop an enquiry.');
    return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });
  }

  try {
    const res = await fetch(webhook, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(process.env.ENQUIRY_WEBHOOK_SECRET ? { 'x-vibe-secret': process.env.ENQUIRY_WEBHOOK_SECRET } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`webhook answered ${res.status}`);
    return NextResponse.json({ ok: true, delivered: true });
  } catch (error) {
    console.error('[enquiry] delivery failed:', error);
    return NextResponse.json({ ok: false, error: 'delivery_failed' }, { status: 502 });
  }
}
