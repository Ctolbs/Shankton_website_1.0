// Golf cart agreement (peninsula/golf-cart-waiver.html): emails the signed copy, with the signature
// image attached, to contact@shankton.com, and a copy to the guest if they gave an email.
const RULES = [
  "Who drives: only adults 21 or older with a valid driver's license. No one under 21 drives, even for a moment.",
  'Where: Peninsula and neighborhood streets posted 25 mph or less. Never on faster roads (such as Pacific Coast Highway), sidewalks, the beach or the beach bike path.',
  'Riders: no more people than seats. Everyone sits, seat belts on, no kids on laps, arms and legs inside.',
  'Sober driving only: never drive after drinking or using drugs. Follow all traffic laws. Headlights on after dark.',
  'After each ride: park it back in the garage and plug it in. Roll up the cord and store it under the seat when you take it out.',
  'Before each ride: check the back driver-side tire. It loses air slowly; the yellow Ryobi pump is on the garage shelf.',
  'Problems: tell us right away about any accident, damage or anything that feels off, and stop using the cart.',
  "Damage and tickets: I'm responsible for damage, loss or theft of the cart caused by me or my group (beyond normal wear), and for any tickets, fines or towing.",
  "Risk and release: I understand golf carts can tip, collide and cause injury, and I choose to use it at my own risk. To the fullest extent the law allows, I release Shankton Properties, CRT International Inc., the owner and their team from claims for injury, loss or damage arising from my group's use of the cart, except claims caused by their gross negligence or willful misconduct.",
  "Others: I'll cover claims by other people (including my guests) caused by my group's use of the cart.",
  "Our call: we can end cart use for the stay if these rules aren't followed.",
];

const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  let d;
  try { d = JSON.parse(event.body || '{}'); } catch { return { statusCode: 400, body: JSON.stringify({ error: 'Bad request' }) }; }
  if (d.company) return { statusCode: 200, body: JSON.stringify({ ok: true }) }; // honeypot
  const name = String(d.name || '').trim().slice(0, 120);
  const phone = String(d.phone || '').trim().slice(0, 40);
  const email = String(d.email || '').trim().slice(0, 160);
  const drivers = String(d.drivers || '').trim().slice(0, 300);
  const stay = String(d.stay || '').trim().slice(0, 80);
  const sig = String(d.signature || '');
  if (!name || !phone) return { statusCode: 400, body: JSON.stringify({ error: 'Name and phone are required' }) };
  if (!sig.startsWith('data:image/png;base64,') || sig.length > 1500000) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Signature missing' }) };
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return { statusCode: 500, body: JSON.stringify({ error: 'Signing is not set up yet' }) };

  const signedAt = new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles', dateStyle: 'long', timeStyle: 'short' }) + ' PT';
  const ip = event.headers['x-nf-client-connection-ip'] || event.headers['x-forwarded-for'] || '';
  const b64 = sig.split(',')[1];
  const html = `
<div style="font-family:Helvetica,Arial,sans-serif;max-width:620px;color:#1A1F1E;line-height:1.55">
  <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#3A6560;margin:0">Shankton · Peninsula · 45 62nd Pl, Long Beach</p>
  <h2 style="margin:6px 0 14px;font-family:Georgia,serif;color:#1A332F">Golf Cart Agreement (signed)</h2>
  <table style="font-size:14px;border-collapse:collapse">
    <tr><td style="padding:2px 12px 2px 0;color:#6B7170">Name</td><td><strong>${esc(name)}</strong></td></tr>
    <tr><td style="padding:2px 12px 2px 0;color:#6B7170">Phone</td><td>${esc(phone)}</td></tr>
    ${email ? `<tr><td style="padding:2px 12px 2px 0;color:#6B7170">Email</td><td>${esc(email)}</td></tr>` : ''}
    ${drivers ? `<tr><td style="padding:2px 12px 2px 0;color:#6B7170">Other drivers</td><td>${esc(drivers)}</td></tr>` : ''}
    ${stay ? `<tr><td style="padding:2px 12px 2px 0;color:#6B7170">Stay</td><td>${esc(stay)}</td></tr>` : ''}
    <tr><td style="padding:2px 12px 2px 0;color:#6B7170">Signed</td><td>${esc(signedAt)}</td></tr>
  </table>
  <p style="font-size:14px;margin:14px 0 6px">Confirmed: 21 or older with a valid driver's license; read and agreed to these rules for themselves and their group:</p>
  <ol style="font-size:13px;padding-left:20px">${RULES.map((r) => `<li style="margin-bottom:6px">${esc(r)}</li>`).join('')}</ol>
  <p style="font-size:13px;margin-top:12px">Signature (also attached):</p>
  <img src="cid:signature" alt="Signature" style="max-width:100%;border:1px solid #DDD5C4;border-radius:6px;background:#fff">
  <p style="font-size:11px;color:#999;margin-top:14px">Device time: ${esc(String(d.signed_local || '').slice(0, 80))} · IP ${esc(ip)} · ${esc((event.headers['user-agent'] || '').slice(0, 120))}</p>
</div>`;

  const send = (to, subject, extra = {}) => fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Shankton <contact@shankton.com>', to, subject, html,
      attachments: [{ filename: `golf-cart-signature-${name.replace(/[^A-Za-z0-9]+/g, '-')}.png`, content: b64, content_id: 'signature' }],
      ...extra,
    }),
  });

  const r = await send('contact@shankton.com', `Golf cart agreement signed: ${name}`, email ? { reply_to: email } : {});
  if (!r.ok) {
    console.error('sign-waiver: resend', r.status, await r.text());
    return { statusCode: 502, body: JSON.stringify({ error: "Couldn't save your signature" }) };
  }
  if (email) {
    const g = await send(email, 'Your signed golf cart agreement · Shankton Peninsula');
    if (!g.ok) console.error('sign-waiver: guest copy', g.status);
  }
  console.log(`Golf cart agreement signed: ${name} · ${phone} · ${stay}`);
  return { statusCode: 200, body: JSON.stringify({ ok: true }) };
};
