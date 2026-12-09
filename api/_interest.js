// Shared "express interest" handler: validates the form and posts it to Slack.
// The webhook URL stays server-side (SLACK_WEBHOOK_URL); the browser never sees it.
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{7,20}$/;
const clean = (v, max) => String(v ?? '').trim().slice(0, max);
const slackSafe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');   // stop <!channel>, links and mention injection

export async function handleInterest(body, webhook) {
  if (!body || typeof body !== 'object') return [400, {error: 'Invalid request.'}];
  if (clean(body.website, 200)) return [200, {ok: true}];   // honeypot: bots fill the hidden field; pretend success
  const name = clean(body.name, 100), contact = clean(body.contact, 120), note = clean(body.note, 1000);
  const isEmail = EMAIL.test(contact), isPhone = !isEmail && PHONE.test(contact) && contact.replace(/\D/g, '').length >= 7;
  if (!isEmail && !isPhone) return [400, {error: 'Please enter a valid email or phone number.'}];
  if (!webhook) return [500, {error: 'Not configured yet. Please try again later.'}];
  const text = [`*New interest* via syne website`, `*Name:* ${slackSafe(name || '—')}`,
    `*${isEmail ? 'Email' : 'Phone'}:* ${slackSafe(contact)}`, note && `*Note:* ${slackSafe(note)}`].filter(Boolean).join('\n');
  const r = await fetch(webhook, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({text})}).catch(() => null);
  return r && r.ok ? [200, {ok: true}] : [502, {error: 'Could not send right now. Please try again.'}];
}
