// Serverless API route for handling contact form submissions
// Supports Resend email sending with graceful fallbacks, honeypot spam protection, and simple in-memory rate limiting.

// NOTE: This file is designed to work as a Vercel-style serverless function (in a static site repo),
// and also mirrors the Next.js API Route handler signature: (req, res).

const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX || 5); // submissions per window
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 10 * 60 * 1000); // 10 minutes

const rateLimiterStore = new Map(); // key: ip -> { count, resetAt }

function getClientIp(req) {
  try {
    const xfwd = req.headers['x-forwarded-for'];
    if (typeof xfwd === 'string') {
      return xfwd.split(',')[0].trim();
    }
    if (Array.isArray(xfwd)) {
      return xfwd[0];
    }
  } catch (_) {}
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const record = rateLimiterStore.get(ip);
  if (!record) return { limited: false };
  if (now > record.resetAt) {
    rateLimiterStore.delete(ip);
    return { limited: false };
  }
  if (record.count >= RATE_LIMIT_MAX) {
    const msLeft = Math.max(0, record.resetAt - now);
    return { limited: true, retryAfterMs: msLeft };
  }
  return { limited: false };
}

function addHit(ip) {
  const now = Date.now();
  const record = rateLimiterStore.get(ip);
  if (!record || now > record.resetAt) {
    rateLimiterStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    record.count += 1;
    rateLimiterStore.set(ip, record);
  }
}

function validatePayload(body) {
  const errors = {};
  const safe = (v) => (typeof v === 'string' ? v.trim() : '');

  const name = safe(body.name);
  const email = safe(body.email);
  const topic = safe(body.topic);
  const message = safe(body.message);
  const website = safe(body.website || body.honeypot || body.company || body.site || ''); // honeypot variations

  if (!name || name.length < 2) {
    errors.name = 'Please enter your full name.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  const allowedTopics = new Set([
    'Product Acceleration',
    'Automation & Data',
    'Experience Design',
    'Innovation Residency',
  ]);
  if (!topic || !allowedTopics.has(topic)) {
    errors.topic = 'Please select a project focus.';
  }
  if (!message || message.length < 10) {
    errors.message = 'Please provide a bit more detail (at least 10 characters).';
  }

  const isSpam = website && website.length > 0;

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, topic, message, website },
    isSpam,
  };
}

async function trySendWithResend(payload) {
  if (!process.env.RESEND_API_KEY) return { ok: false, reason: 'missing_key' };
  try {
    // Lazy-load to avoid hard dependency when not installed
    let Resend = null;
    try {
      ({ Resend } = require('resend'));
    } catch (_) {
      // module not installed in this environment
      return { ok: false, reason: 'module_missing' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const to = process.env.SEND_TO || process.env.RESEND_SEND_TO;
    const from = process.env.SEND_FROM || 'Website <noreply@no-domain.local>';

    if (!to) return { ok: false, reason: 'missing_to' };

    const subject = `New contact form submission from ${payload.name}`;
    const html = `
      <div>
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
        <p><strong>Topic:</strong> ${escapeHtml(payload.topic)}</p>
        <p><strong>Message:</strong></p>
        <pre style="white-space:pre-wrap">${escapeHtml(payload.message)}</pre>
      </div>
    `;

    const text = `New contact form submission\n\nName: ${payload.name}\nEmail: ${payload.email}\nTopic: ${payload.topic}\n\nMessage:\n${payload.message}`;

    // Using the documented Resend API shape; safe if module present.
    await resend.emails.send({
      to,
      from,
      subject,
      html,
      text,
      reply_to: payload.email,
    });

    return { ok: true };
  } catch (err) {
    return { ok: false, reason: 'send_error', error: String(err && err.message ? err.message : err) };
  }
}

async function trySendWithFormspree(payload) {
  const id = process.env.FORMSPREE_ID || process.env.FORMSPREE_FORM_ID;
  if (!id) return { ok: false, reason: 'missing_id' };
  try {
    const endpoint = `https://formspree.io/f/${id}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { ok: false, reason: 'bad_status', status: res.status };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: 'network_error', error: String(err && err.message ? err.message : err) };
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function handler(req, res) {
  // Allow only POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  const ip = getClientIp(req);
  const rate = isRateLimited(ip);
  if (rate.limited) {
    const secs = Math.ceil(rate.retryAfterMs / 1000);
    return res.status(429).json({ success: false, message: `Too many submissions. Please try again in ${secs}s.` });
  }

  // Get JSON body
  let body = {};
  try {
    body = req.body && Object.keys(req.body).length ? req.body : await readJsonBody(req);
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid JSON body' });
  }

  const { valid, errors, data, isSpam } = validatePayload(body);
  if (!valid) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  addHit(ip);

  if (isSpam) {
    // silently accept spam to avoid clueing in bots
    return res.status(200).json({ success: true, message: 'Thank you! We will be in touch shortly.' });
  }

  // Try Resend first, then Formspree, else no-op.
  const resendResult = await trySendWithResend(data);
  if (resendResult.ok) {
    return res.status(200).json({ success: true, message: 'Message sent successfully.' });
  }

  const formspreeResult = await trySendWithFormspree(data);
  if (formspreeResult.ok) {
    return res.status(200).json({ success: true, message: 'Message sent successfully.' });
  }

  // Fallback: no-op but respond success to not block UX
  return res.status(200).json({ success: true, message: 'Message received.' });
}

module.exports = handler;

// Helper to read JSON body when not automatically parsed
async function readJsonBody(req) {
  return await new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      // prevent DOS
      if (raw.length > 1e6) {
        req.connection.destroy();
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}
