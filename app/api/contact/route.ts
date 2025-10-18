import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX || 5);
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 10 * 60 * 1000);

const limiter = new Map<string, { count: number; resetAt: number }>();

function getIp(req: NextRequest) {
  const xfwd = req.headers.get('x-forwarded-for');
  if (xfwd) return xfwd.split(',')[0].trim();
  const real = req.headers.get('x-real-ip');
  if (real) return real;
  return 'unknown';
}

function checkRate(ip: string) {
  const now = Date.now();
  const rec = limiter.get(ip);
  if (!rec) return { limited: false };
  if (now > rec.resetAt) {
    limiter.delete(ip);
    return { limited: false };
  }
  if (rec.count >= RATE_LIMIT_MAX) return { limited: true, retryAfterMs: rec.resetAt - now };
  return { limited: false };
}

function addHit(ip: string) {
  const now = Date.now();
  const rec = limiter.get(ip);
  if (!rec || now > rec.resetAt) {
    limiter.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    rec.count += 1;
    limiter.set(ip, rec);
  }
}

const schema = z.object({
  name: z.string().min(2, 'Please enter your full name.'),
  email: z.string().email('Please enter a valid email address.'),
  topic: z.enum([
    'Product Acceleration',
    'Automation & Data',
    'Experience Design',
    'Innovation Residency',
  ], {
    invalid_type_error: 'Please select a project focus.',
    required_error: 'Please select a project focus.',
  }),
  message: z.string().min(10, 'Please provide a bit more detail (at least 10 characters).'),
  website: z.string().max(0).optional().or(z.literal('')),
});

function escapeHtml(str: string) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function tryResend(data: any) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, reason: 'missing_key' } as const;
  try {
    const mod = await import('resend').catch(() => null);
    const Resend = mod && (mod as any).Resend;
    if (!Resend) return { ok: false, reason: 'module_missing' } as const;

    const resend = new Resend(key);
    const to = process.env.SEND_TO || process.env.RESEND_SEND_TO;
    const from = process.env.SEND_FROM || 'Website <noreply@no-domain.local>';
    if (!to) return { ok: false, reason: 'missing_to' } as const;

    await resend.emails.send({
      to,
      from,
      subject: `New contact form submission from ${data.name}`,
      text: `New contact form submission\n\nName: ${data.name}\nEmail: ${data.email}\nTopic: ${data.topic}\n\nMessage:\n${data.message}`,
      html: `<div><h2>New Contact Form Submission</h2><p><strong>Name:</strong> ${escapeHtml(
        data.name
      )}</p><p><strong>Email:</strong> ${escapeHtml(data.email)}</p><p><strong>Topic:</strong> ${escapeHtml(
        data.topic
      )}</p><p><strong>Message:</strong></p><pre style="white-space:pre-wrap">${escapeHtml(
        data.message
      )}</pre></div>`,
      reply_to: data.email,
    });

    return { ok: true } as const;
  } catch (err) {
    return { ok: false, reason: 'send_error' } as const;
  }
}

async function tryFormspree(data: any) {
  const id = process.env.FORMSPREE_ID || process.env.FORMSPREE_FORM_ID;
  if (!id) return { ok: false, reason: 'missing_id' } as const;
  const res = await fetch(`https://formspree.io/f/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
  }).catch(() => null);
  if (!res || !res.ok) return { ok: false, reason: 'bad_status' } as const;
  return { ok: true } as const;
}

export async function POST(req: NextRequest) {
  const ip = getIp(req);
  const rate = checkRate(ip);
  if (rate.limited) {
    const secs = Math.ceil((rate.retryAfterMs || 0) / 1000);
    return NextResponse.json(
      { success: false, message: `Too many submissions. Please try again in ${secs}s.` },
      { status: 429 }
    );
  }

  let json: any;
  try {
    json = await req.json();
  } catch (_) {
    return NextResponse.json({ success: false, message: 'Invalid JSON body' }, { status: 400 });
  }

  const res = schema.safeParse(json);
  if (!res.success) {
    const errors: Record<string, string> = {};
    const fields = res.error.formErrors.fieldErrors as Record<string, string[]>;
    for (const k in fields) errors[k] = fields[k]?.[0] || 'Invalid value';
    return NextResponse.json({ success: false, message: 'Validation failed', errors }, { status: 400 });
  }

  addHit(ip);

  // honeypot
  if (res.data.website) {
    return NextResponse.json({ success: true, message: 'Thank you! We will be in touch shortly.' });
  }

  const payload = res.data;

  const r1 = await tryResend(payload);
  if (r1.ok) return NextResponse.json({ success: true, message: 'Message sent successfully.' });

  const r2 = await tryFormspree(payload);
  if (r2.ok) return NextResponse.json({ success: true, message: 'Message sent successfully.' });

  // no-op success
  return NextResponse.json({ success: true, message: 'Message received.' });
}
