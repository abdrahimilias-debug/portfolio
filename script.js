// Появление блоков при прокрутке
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Телевизор и кассеты
const tv = document.querySelector('.tv');
const video = document.querySelector('.tv-video');
const bg = document.querySelector('.tv-bg');
const osd = document.querySelector('.tv-osd-text');
const soundBtn = document.querySelector('.tv-sound');
const tapes = document.querySelectorAll('button.vhs');

function playSafe() {
  const p = video.play();
  if (p && p.catch) p.catch(() => {});
}

tapes.forEach((tape) => {
  tape.addEventListener('click', () => {
    if (tape.classList.contains('is-active')) return;
    tapes.forEach((t) => t.classList.remove('is-active'));
    tape.classList.add('is-active');
    tv.classList.remove('switching'); void tv.offsetWidth; tv.classList.add('switching');
    video.src = tape.dataset.src;
    video.poster = tape.dataset.poster;
    bg.src = tape.dataset.poster;
    osd.textContent = 'PLAY ▸ ' + tape.dataset.title;
    playSafe();
    if (window.innerWidth < 1025) tv.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

soundBtn.addEventListener('click', () => {
  video.muted = !video.muted;
  soundBtn.setAttribute('aria-pressed', String(!video.muted));
  soundBtn.textContent = video.muted ? 'Включить звук' : 'Выключить звук';
  playSafe();
});

// Видео играет только когда телевизор на экране
new IntersectionObserver(([e]) => {
  if (e.isIntersecting) playSafe(); else video.pause();
}, { threshold: 0.35 }).observe(tv);
