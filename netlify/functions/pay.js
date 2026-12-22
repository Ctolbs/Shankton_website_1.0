// GET /pay/:code -> forwards the guest to their Stripe Checkout.
// Paid already: a thank-you page. Stripe session expired (24h): a fresh session with the same
// details. Existing reservations: active until check-out day. New bookings: 14 days. After that: a friendly "ask us" page.
const Stripe = require('stripe');
const { store, ALPHABET } = require('./paylink-store');

const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

exports.handler = async (event) => {
  // /pay/ABC123 arrives via a rewrite: read the code from the path (query placeholders aren't always passed).
  const fromPath = String(event.rawUrl || event.path || '').split('?')[0].split('/').filter(Boolean).pop();
  const raw = (event.queryStringParameters || {}).code || (fromPath && fromPath !== 'pay' ? fromPath : '');
  const code = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!code || code.length > 12 || [...code].some(c => !ALPHABET.includes(c))) return page(404, notFound());

  let s, rec;
  try {
    s = store(event);
    rec = await s.get(code, { type: 'json' });
  } catch (err) {
    console.error('pay: store error', err.message);
    return page(503, message('Something went wrong', 'Please try the link again in a minute, or reply to our message and we\'ll help.'));
  }
  if (!rec) return page(404, notFound());
  if (rec.cancelled) {
    return page(410, message('This booking was cancelled', 'There is nothing to pay. If that\'s a mistake, just reply to our message and we\'ll sort it out.'));
  }

  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  try {
    const session = await stripe.checkout.sessions.retrieve(rec.session_id);
    if (session.status === 'complete' || session.payment_status === 'paid') {
      return page(200, message('Already paid, thank you!', 'Your payment for this stay is complete. We look forward to welcoming you.'));
    }
    if (session.status === 'open') return redirect(session.url);

    // Expired: make a fresh session with the same details while the link is still young.
    if (Date.now() > linkExpiry(rec)) {
      return page(410, message('This link has expired', 'Just reply to our message and we\'ll send you a fresh one.'));
    }
    const fresh = await stripe.checkout.sessions.create(rec.params);
    await s.setJSON(code, { ...rec, session_id: fresh.id, url: fresh.url, renewed: Date.now() });
    return redirect(fresh.url);
  } catch (err) {
    console.error('pay: stripe error', err.message);
    return page(502, message('Something went wrong', 'Please try the link again in a minute, or reply to our message and we\'ll help.'));
  }
};

// Existing reservations stay payable until the end of check-out day (or 14 days, if later).
function linkExpiry(rec) {
  const base = rec.created + MAX_AGE_MS;
  const md = (rec.params && rec.params.metadata) || {};
  if (md.payment_type !== 'existing_reservation' || !md.checkout) return base;
  const end = Date.parse(md.checkout + 'T23:59:59-06:00');
  return isNaN(end) ? base : Math.max(base, end);
}

function redirect(url) {
  return { statusCode: 302, headers: { Location: url, 'Cache-Control': 'no-store' }, body: '' };
}

function notFound() {
  return message('We couldn\'t find that link', 'Please check the link, or reply to our message and we\'ll send a new one.');
}

function message(title, text) {
  return { title, text };
}

function page(statusCode, { title, text }) {
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return {
    statusCode,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    body: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)} · Shankton Properties</title><link rel="icon" href="/favicon.svg">
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#1f2a24;color:#f5f1e8;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif}
main{max-width:420px;padding:40px 28px;text-align:center}h1{font-family:Georgia,serif;font-weight:400;font-size:28px;margin:0 0 14px}
p{color:rgba(245,241,232,.75);line-height:1.6;font-size:16px;margin:0 0 28px}a{color:#c9a96e;text-decoration:none;font-size:14px;letter-spacing:.08em;text-transform:uppercase}</style></head>
<body><main><h1>${esc(title)}</h1><p>${esc(text)}</p><a href="/">Shankton Properties</a></main></body></html>`,
  };
}
