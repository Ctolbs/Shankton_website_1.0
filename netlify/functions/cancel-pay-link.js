// POST /.netlify/functions/cancel-pay-link  (Playa only, X-Playa-Key)
// Body: { property_id, checkin, first_name }  -> turns off every unpaid short link for that stay,
// so a guest who cancelled on Booking.com can't pay for it. Paid links are left alone.
const Stripe = require('stripe');
const crypto = require('crypto');
const { store } = require('./paylink-store');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  const key = String(event.headers['x-playa-key'] || ''), want = String(process.env.PLAYA_PAYLINK_KEY || '');
  if (!want || key.length !== want.length || !crypto.timingSafeEqual(Buffer.from(key), Buffer.from(want))) {
    return json(401, { error: 'Unauthorized' });
  }
  let b;
  try { b = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid JSON' }); }
  const { property_id, checkin, first_name } = b;
  if (!property_id || !checkin || !first_name) return json(400, { error: 'property_id, checkin, first_name required' });

  const s = store(event);
  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  const { blobs } = await s.list();
  const cancelled = [], skipped = [];
  for (const { key: code } of blobs) {
    const rec = await s.get(code, { type: 'json' });
    const md = (rec && rec.params && rec.params.metadata) || {};
    if (!rec || rec.cancelled || String(md.property_id) !== String(property_id) || md.checkin !== checkin ||
        (md.first_name || '').toLowerCase() !== String(first_name).toLowerCase()) continue;
    try {
      const sess = await stripe.checkout.sessions.retrieve(rec.session_id);
      if (sess.status === 'complete' || sess.payment_status === 'paid') { skipped.push(code + ' (paid)'); continue; }
      if (sess.status === 'open') await stripe.checkout.sessions.expire(rec.session_id);
    } catch (err) { console.error('cancel-pay-link: stripe', code, err.message); }
    await s.setJSON(code, { ...rec, cancelled: Date.now() });
    cancelled.push(code);
  }
  console.log(`cancel-pay-link ${property_id} ${checkin} ${first_name}: off=${cancelled.join(',') || '-'} kept=${skipped.join(',') || '-'}`);
  return json(200, { cancelled, skipped });
};

function json(statusCode, body) {
  return { statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}
