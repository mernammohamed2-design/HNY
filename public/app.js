const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
let visitor = '', token = '';
const show = id => { document.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.id === id)); scrollTo(0, 0); };

for (let i = 0; i < 10; i++) {
  const s = document.createElement('span'); s.textContent = '✦';
  s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = -Math.random() * 12 + 's';
  $('sparks').append(s);
}
async function post(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
const errorText = e => e.name === 'Error' ? e.message : 'Connection problem. Please try again.';

$('door').onclick = async () => { $('door').classList.add('open'); await wait(1500); show('s2'); };
$('go').onclick = () => {
  visitor = $('name').value.trim();
  if (!visitor) return $('e2').textContent = 'Please write your name first.';
  document.querySelectorAll('.who').forEach(e => e.textContent = visitor);
  show('s3');
};
$('open').onclick = async () => { $('open').disabled = true; $('env').classList.add('open'); await wait(1900); show('s4'); };
$('unlock').onclick = async () => {
  const b = $('unlock'); b.disabled = true; b.textContent = 'Unlocking…'; $('e4').textContent = '';
  try {
    const data = await post('/api/unlock', { password: $('pass').value });
    token = data.token;
    $('letter').replaceChildren(...data.letter.map((t, i) => {
      const p = document.createElement('p'); p.textContent = t; p.style.animationDelay = i * 0.2 + 's'; return p;
    }));
    show('s5');
  } catch (e) { $('e4').textContent = errorText(e); }
  b.disabled = false; b.textContent = 'Unlock ♡';
};
function finish(sent) {
  $('endTitle').textContent = sent ? 'Your little note is safely tucked away. 🤍' : 'Sometimes, just being here is enough. 🤍';
  $('endText').textContent = sent ? 'Thank you for taking a moment to write back. You made this little surprise even more special.' : '';
  show('s7');
}
$('done').onclick = async () => {
  const message = $('msg').value.trim(), b = $('done');
  if (!message) return $('e5').textContent = 'Write a few words first, or choose “Maybe next time”.';
  b.disabled = $('skip').disabled = true; b.textContent = 'Sending…'; $('e5').textContent = '';
  try {
    await post('/api/reply', { token, name: visitor, message });
    $('note').textContent = message; show('s6'); $('note').classList.add('drop');
    await wait(3400); finish(true);
  } catch (e) {
    $('e5').textContent = errorText(e);
    b.disabled = $('skip').disabled = false; b.textContent = 'Try again ♡';
  }
};
$('skip').onclick = () => finish(false);
$('name').addEventListener('keydown', e => { if (e.key === 'Enter') $('go').click(); });
$('pass').addEventListener('keydown', e => { if (e.key === 'Enter') $('unlock').click(); });
