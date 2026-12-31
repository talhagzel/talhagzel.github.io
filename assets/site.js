// Dil: tarayıcı Türkçe değilse İngilizce; seçim hatırlanır.
const root = document.documentElement;
const setLang = (l) => { root.dataset.lang = root.lang = l; try { localStorage.setItem('lang', l); } catch {} };
let saved; try { saved = localStorage.getItem('lang'); } catch {}
const asked = new URLSearchParams(location.search).get('lang');
setLang(['tr', 'en'].includes(asked) ? asked : saved || (navigator.language.startsWith('tr') ? 'tr' : 'en'));

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add(still ? 'still' : 'js');

// Yazıları kelimelere böl (her dil kendi içinde sıralanır)
function split(el, masked) {
  for (const span of el.querySelectorAll('[lang]')) {
    const words = span.textContent.trim().split(/\s+/);
    span.replaceChildren(...words.flatMap((word, i) => {
      const w = document.createElement('span');
      w.className = 'w';
      w.textContent = word;
      w.style.setProperty('--d', i);
      if (!masked) return [w, ' '];
      const m = document.createElement('span');
      m.className = 'm';
      m.append(w);
      return [m, ' '];
    }));
  }
}
document.querySelectorAll('[data-split]').forEach((el) => split(el, true));
document.querySelectorAll('[data-words]').forEach((el) => split(el, false));

const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), seen.unobserve(e.target))), { threshold: .2 });
document.querySelectorAll('[data-split]').forEach((el) => seen.observe(el));

// Kaydırmaya bağlı hareket: her bölümün ilerlemesi 0..1
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v) => v * v * (3 - 2 * v);
const nav = document.querySelector('nav');
const sections = [...document.querySelectorAll('[data-scroll]')];

const move = {
  hero(el) {
    el.style.setProperty('--s', clamp(scrollY / (innerHeight * .6)));
    const p = ease(clamp(scrollY / (innerHeight * .75)));
    const wide = innerWidth > 760;
    const spread = wide ? 72 + p * 34 : 30 + p * 30; // yüzde: kendi genişliğine göre
    for (const [sel, dir] of [['.fan .left', -1], ['.fan .right', 1]]) {
      document.querySelector(sel).style.transform = `translate(${dir * spread}%, ${10 - p * 5}%) rotate(${dir * (3 + p * 5)}deg) scale(${.86 + p * .04})`;
    }
    document.querySelector('.fan .front').style.transform = `translateY(${-p * 6}%) scale(${1 + p * .04})`;
  },
  pin(el, rect) {
    const slides = el.querySelectorAll('.slide');
    const p = clamp(-rect.top / (rect.height - innerHeight));
    const x = p * (slides.length - 1);
    // her adımda kısa bir bekleme, sonra geçiş
    const at = Math.floor(x) + ease(clamp((x - Math.floor(x) - .3) / .4));
    slides.forEach((s, i) => {
      const t = clamp(at - i, -1, 1);
      s.style.setProperty('--t', t.toFixed(4));
      s.classList.toggle('gone', t <= -1 || t >= 1);
    });
    el.style.setProperty('--p', p);
  },
  say(el, rect) {
    const p = clamp((innerHeight * .85 - rect.top) / (rect.height * .75));
    const words = el.querySelectorAll(`[lang="${root.dataset.lang}"] .w`);
    words.forEach((w, i) => w.style.setProperty('--o', clamp(p * words.length - i, .16, 1)));
  },
  band: (el, rect) => el.style.setProperty('--p', clamp((innerHeight - rect.top) / (innerHeight + rect.height))),
  grow: (el, rect) => el.style.setProperty('--p', ease(clamp((innerHeight - rect.top) / (innerHeight * .8)))),
  foot: (el, rect) => el.style.setProperty('--p', clamp((innerHeight - rect.top) / Math.min(rect.height, innerHeight))),
};

let queued = false;
function frame() {
  queued = false;
  nav.classList.toggle('solid', scrollY > 20);
  if (still) return;
  for (const el of sections) move[el.dataset.scroll](el, el.getBoundingClientRect());
}
const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
document.querySelector('.lang-switch').addEventListener('click', () => { setLang(root.dataset.lang === 'tr' ? 'en' : 'tr'); frame(); });
frame();
