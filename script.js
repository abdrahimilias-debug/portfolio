// Первый экран показываем, когда загрузились шрифты и главные картинки (максимум 2,5 с)
(() => {
  const html = document.documentElement;
  const imgs = [...document.querySelectorAll('.hero img')];
  const imgReady = imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); })));
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const done = () => html.classList.remove('is-loading');
  Promise.race([Promise.all([fontsReady, ...imgReady]), new Promise((r) => setTimeout(r, 2500))]).then(done);
})();

// Появление блоков при прокрутке
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

const playSafe = (v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };

// Телевизор и кассеты
const tv = document.querySelector('.tv');
const tvVideo = tv.querySelector('.tv-video');
const tvBg = tv.querySelector('.tv-bg');
const osd = tv.querySelector('.tv-osd-text');
const soundBtn = tv.querySelector('.tv-sound');
const tapes = document.querySelectorAll('button.vhs');

tapes.forEach((tape) => {
  tape.addEventListener('click', () => {
    if (tape.classList.contains('is-active')) return;
    tapes.forEach((t) => t.classList.remove('is-active'));
    tape.classList.add('is-active');
    tv.classList.remove('switching'); void tv.offsetWidth; tv.classList.add('switching');
    tvVideo.src = tape.dataset.src;
    tvVideo.poster = tape.dataset.poster;
    tvBg.src = tape.dataset.src;
    tvBg.poster = tape.dataset.poster;
    playSafe(tvBg);
    osd.textContent = 'PLAY ▸ ' + tape.dataset.title;
    playSafe(tvVideo);
    if (window.innerWidth <= 760) tv.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

tvVideo.addEventListener('seeked', () => { tvBg.currentTime = tvVideo.currentTime; });
tvVideo.addEventListener('play', () => { tvBg.currentTime = tvVideo.currentTime; playSafe(tvBg); });

soundBtn.addEventListener('click', () => {
  tvVideo.muted = !tvVideo.muted;
  soundBtn.setAttribute('aria-pressed', String(!tvVideo.muted));
  soundBtn.textContent = tvVideo.muted ? 'Включить звук' : 'Выключить звук';
  playSafe(tvVideo);
});

new IntersectionObserver(([e]) => {
  if (e.isIntersecting) { playSafe(tvVideo); playSafe(tvBg); } else { tvVideo.pause(); tvBg.pause(); }
}, { threshold: 0.35 }).observe(tv);

// Карточки Reels: клик — играть со звуком, второй клик — пауза
const reels = document.querySelectorAll('.reel');
reels.forEach((reel) => {
  const v = reel.querySelector('video');
  reel.querySelector('.reel-frame').addEventListener('click', () => {
    if (reel.classList.contains('playing')) {
      v.pause(); reel.classList.remove('playing'); return;
    }
    reels.forEach((r) => { r.querySelector('video').pause(); r.classList.remove('playing'); });
    tvVideo.muted = true; soundBtn.setAttribute('aria-pressed', 'false'); soundBtn.textContent = 'Включить звук';
    v.muted = false; playSafe(v); reel.classList.add('playing');
  });
});

// Слайдер команды
const track = document.querySelector('.team-track');
document.querySelectorAll('.arrow').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = track.querySelector('.member');
    const step = card.getBoundingClientRect().width + 18;
    track.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
  });
});
