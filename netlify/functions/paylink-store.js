// Short pay links: shankton.com/pay/ABC123 -> the guest's Stripe Checkout session.
// Stored in Netlify Blobs so a link can outlive Stripe's 24h session (pay.js makes a fresh one).
const { getStore, connectLambda } = require('@netlify/blobs');
const crypto = require('crypto');

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L: easy to read aloud or retype

function store(event) {
  connectLambda(event);
  return getStore('paylinks');
}

function newCode() {
  const bytes = crypto.randomBytes(6);
  return Array.from(bytes, b => ALPHABET[b % ALPHABET.length]).join('');
}

async function saveShortLink(event, { params, session_id, url, siteUrl }) {
  const s = store(event);
  let code = newCode();
  for (let i = 0; i < 3 && (await s.get(code)); i++) code = newCode();
  await s.setJSON(code, { params, session_id, url, created: Date.now() });
  return `${siteUrl}/pay/${code}`;
}

module.exports = { store, saveShortLink, ALPHABET };
