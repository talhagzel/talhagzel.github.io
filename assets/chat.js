// Web sohbeti: akış Instagram botuyla aynı (Heroku /web). Sayfa yalnızca mesajları çizer.
const LOCAL = ['', 'localhost', '127.0.0.1'].includes(location.hostname);
const API = (LOCAL && new URLSearchParams(location.search).get('api')) || 'https://ephemerai-ig-bot-c453b87c5f16.herokuapp.com';
const log = document.getElementById('log');
const chips = document.getElementById('chips');
const form = document.getElementById('form');
const input = document.getElementById('input');
const sid = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
let busy = false;

// App Store bağlantıları, kişinin geldiği hesabın sayfasına gider (ör. /tt-tr): TikTok ve Instagram'ın
// iç tarayıcısı App Store'u doğrudan açamıyor; o sayfa doğru adımı gösterir ve kampanya kodunu taşır.
const PAGES = ['tt-tr', 'tt-zodiac', 'ig-tr', 'yt-tr', 'fb-tr'];
const from = new URLSearchParams(location.search).get('k');
const page = PAGES.includes(from) ? from
  : /TikTok|musical_ly|trill|Bytedance/i.test(navigator.userAgent) ? 'tt-tr'
  : /Instagram/i.test(navigator.userAgent) ? 'ig-tr' : '';
const appLink = (url) => (page && location.hostname === 'ephemerai.me' && /^https:\/\/apps\.apple\.com\/[^?]*\/id6831186174/.test(url) ? `/${page}` : url);
document.querySelectorAll('a[href*="apps.apple.com"]').forEach((a) => { a.href = appLink(a.href); });

function add(cls, content) {
  const el = document.createElement('div');
  el.className = cls;
  if (content) el.textContent = content;
  log.append(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

function draw(m) {
  const el = add('msg', m.text);
  if (m.type === 'quick') {
    chips.replaceChildren(...m.options.map((o) => button(o.title, () => send({ payload: o.payload }, o.title))));
  }
  for (const b of m.buttons || []) {
    if (b.url) {
      const a = document.createElement('a');
      a.className = 'btn';
      a.href = appLink(b.url);
      a.textContent = b.title;
      el.append(a);
    } else {
      const x = button(b.title, () => send({ payload: b.payload }, b.title));
      x.className = 'btn';
      el.append(x);
    }
  }
  log.scrollTop = log.scrollHeight;
}

function button(title, run) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = title;
  b.onclick = run;
  return b;
}

async function send(body, shown) {
  if (busy) return;
  busy = true;
  chips.replaceChildren();
  if (shown) add('msg me', shown);
  const dots = add('msg typing');
  dots.innerHTML = '<i></i><i></i><i></i>';
  try {
    const res = await fetch(`${API}/web`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sid, ...body }), signal: AbortSignal.timeout(45000) });
    if (res.status === 429) throw new Error('Şu an çok yoğunuz. Biraz sonra tekrar dener misin? 🌙');
    if (!res.ok) throw new Error();
    const out = await res.json();
    dots.remove();
    for (const m of out.messages) {
      draw(m);
      await new Promise((r) => setTimeout(r, 450));
    }
  } catch (e) {
    dots.remove();
    add('msg', e.message.includes('🌙') ? e.message : 'Bağlantı kurulamadı 🌙 Bir daha dener misin?');
    chips.replaceChildren(button('Tekrar dene', () => send(body)));
  }
  busy = false;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || busy) return;
  input.value = '';
  send({ text }, text);
});

add('msg', 'Hoş geldin 🤍 Ben Ephemerai’de senin astroloji danışmanınım.\n\nSen yalnızca burcundan ibaret değilsin; gezegenlerinin yerleşimi senin bile fark etmediğin yanlarını gösteriyor.');
send({});
