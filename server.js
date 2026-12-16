require('dotenv').config();
const path = require('path'), crypto = require('crypto');
const express = require('express'), rateLimit = require('express-rate-limit');
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const TO = (process.env.TO_EMAIL || 'mernammohamed2@gmail.com').trim();
const SECRET = crypto.randomBytes(32);
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));
const makeToken = () => { const exp = String(Date.now() + 864e5); return exp + '.' + sign(exp); };
const validToken = t => { const [exp, mac] = String(t || '').split('.'); return !!mac && same(mac, sign(exp)) && Date.now() < +exp; };

const LETTER = [
"Thank you for being a part of my 2026, for every laugh, every conversation, every little moment, and every memory we’ve shared.",
"Maybe some moments seemed ordinary when they happened, but looking back, I realize that the people in them are what made them special. And I’m genuinely happy that I got to share some of those moments with you.",
"I’m grateful for every time we laughed until we couldn’t stop, every random conversation, every little joke, every time we showed up for each other, and even the simplest moments that might not mean much to anyone else but will always mean something to me.",
"I hope 2027 brings each one of you everything your heart has been quietly wishing for. I hope it is gentle with you, full of beautiful surprises, new beginnings, genuine happiness, and dreams finally coming true.",
"I hope you find reasons to smile even on difficult days, people who make you feel appreciated, places where you feel at home, and moments that remind you how beautiful life can be.",
"And more than anything, I hope we get to make many more memories together.",
"Sometimes life takes us in different directions, but I truly hope that never changes the place we have in each other’s lives. I hope we always remember each other with a smile.",
"I hope that no matter how much time passes, we never become strangers to the beautiful memories we once shared.",
"You are all a little part of my story, and I’m thankful for that more than words can explain.",
"And if 2027 brings us a thousand new things, I hope it also gives us a thousand more reasons to stay connected.",
"Thank you for being here. Thank you for being you. And thank you for making some chapters of my life a little more beautiful."
];

const limit = max => rateLimit({ windowMs: 15 * 60e3, max, message: { error: 'Too many tries. Please wait a few minutes.' } });

app.post('/api/unlock', limit(30), (req, res) => {
  // Any word together with 2027 opens the letter, e.g. sara2027
  const pass = String(req.body.password || '').trim();
  const ok = pass.includes('2027') && pass.replace('2027', '').trim().length > 0;
  if (!ok) return res.status(401).json({ error: 'Not quite! Try again, there’s something lovely waiting for you. 🤍' });
  res.json({ token: makeToken(), letter: LETTER });
});


app.post('/api/reply', limit(10), async (req, res) => {
  if (!validToken(req.body.token)) return res.status(401).json({ error: 'Your session expired. Copy your note, refresh, and try again.' });
  const name = String(req.body.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const message = String(req.body.message || '').trim().slice(0, 600);
  if (!name) return res.status(400).json({ error: 'Please enter your name first.' });
  const date = new Date().toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short', timeZone: process.env.TZ_NAME || 'Africa/Cairo' });
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${(process.env.RESEND_API_KEY || '').trim()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'New Year Letter <onboarding@resend.dev>', to: [TO], subject: 'A Little New Year Reply – 2027',
        text: `A new reply from your New Year letter!\n\nVisitor’s name:\n${name}\n\nTheir message:\n${message || 'No reply'}\n\nSubmission date and time:\n${date}` }),
      signal: AbortSignal.timeout(15000)
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
    res.json({ ok: true });
  } catch (e) {
    console.error('Mail error:', e.message);
    res.status(502).json({ error: 'Your note couldn’t be sent. Please try again.' });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Running'));
