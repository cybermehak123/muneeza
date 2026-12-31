const h = React.createElement;
const { useState, useEffect, useRef } = React;

/* ADD MORE FILES HERE (put them in the images folder) */
const PHOTOS = [
  ['muneeza1.jpg', 'Pretty little moments'], ['muneeza2.jpg', 'That lovely smile'],
  ['muneeza3.jpg', 'Sunshine days'], ['muneeza4.jpg', 'A memory to keep'],
  ['muneeza5.jpg', 'Simply you'], ['muneeza6.jpg', 'Many more to come 💗']
];
const VIDEOS = ['video1.mp4', 'video2.mp4', 'video3.mp4'];

const LETTER = `Dear Muneeza,

A new year means new beginnings, new dreams and new beautiful memories.

I hope this year brings you more happiness than you can imagine, more smiles than yesterday and moments that make your heart feel truly special.

May every difficult day turn into a beautiful lesson and every dream slowly become reality.

Never stop smiling, never stop believing in yourself and always remember how special you are.

I wish you a year full of love, peace, success and unforgettable moments.

Happy New Year 2027!

With lots of love and best wishes,
Mehak 💗`;

/* Soft instrumental made by the browser, no MP3 needed */
let audio, master, muted = false, watching = false;
const setVolume = () => { if (master) master.gain.value = muted || watching ? 0 : 1; };
function startMusic() {
  if (audio) return;
  audio = new (window.AudioContext || window.webkitAudioContext)();
  master = audio.createGain();
  master.connect(audio.destination);
  const notes = [392, 494, 587, 784, 330, 392, 494, 659, 262, 330, 392, 523, 294, 370, 440, 587];
  let i = 0;
  setInterval(() => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = 'triangle';
    o.frequency.value = notes[i++ % notes.length];
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + 1.5);
  }, 500);
}

const Btn = (label, onClick) => h('button', { className: 'btn', onClick }, label);
const Card = (...kids) => h('div', { className: 'glass' }, ...kids);

function Fireworks() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    let dots = [], frame, count = 0;
    const colors = ['#ff6fae', '#ffd27f', '#ffffff', '#c6a8ff'];
    const pick = () => colors[Math.floor(Math.random() * 4)];
    const draw = () => {
      if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; }
      x.clearRect(0, 0, c.width, c.height);
      if (count++ % 45 === 0) {
        const px = Math.random() * c.width, py = Math.random() * c.height / 2, color = pick();
        for (let i = 0; i < 50; i++) {
          const a = Math.random() * 6.28, v = Math.random() * 4;
          dots.push({ x: px, y: py, dx: Math.cos(a) * v, dy: Math.sin(a) * v, life: 80, color });
        }
      }
      if (count % 6 === 0) dots.push({ x: Math.random() * c.width, y: 0, dx: 0, dy: 2, life: 200, color: pick() });
      dots = dots.filter(d => d.life-- > 0);
      dots.forEach(d => {
        d.x += d.dx; d.y += d.dy; d.dy += 0.02;
        x.globalAlpha = Math.min(1, d.life / 40);
        x.fillStyle = d.color;
        x.fillRect(d.x, d.y, 4, 5);
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);
  return h('canvas', { ref });
}

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const t = Math.max(0, Math.floor((new Date(2027, 0, 1) - now) / 1000));
  const units = [['Days', t / 86400], ['Hours', t / 3600 % 24], ['Minutes', t / 60 % 60], ['Seconds', t % 60]];
  return Card(
    h('h2', null, 'Counting Down To A Beautiful New Beginning'),
    h('div', { className: 'timer' }, units.map(([name, v]) =>
      h('div', { key: name }, h('b', null, Math.floor(v)), name))),
    !t && h('h2', null, '🎆 2027 is here! 🎆'),
    !t && h(Fireworks));
}

function Letter() {
  const [open, setOpen] = useState(false);
  const [n, setN] = useState(0);
  const chars = Array.from(LETTER);
  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setN(v => Math.min(v + 1, chars.length)), 30);
    return () => clearInterval(id);
  }, [open]);
  return Card(
    h('h2', null, 'A Letter From Mehak 💌'),
    h('button', { className: 'envelope' + (open ? ' open' : ''), onClick: () => setOpen(true), 'aria-label': 'Open envelope' }, h('span', null, '💗')),
    open ? h('p', { className: 'letter' }, chars.slice(0, n).join('')) : h('p', null, 'Tap the envelope'));
}

function Photos() {
  const [missing, setMissing] = useState([]);
  const [big, setBig] = useState(null);
  const list = PHOTOS.filter(p => !missing.includes(p[0]));
  return h(React.Fragment, null,
    h('h2', null, 'Our Beautiful Memories 📸'),
    h('div', { className: 'grid' }, list.map(p =>
      h('button', { key: p[0], className: 'photo', onClick: () => setBig(p) },
        h('img', { src: 'images/' + p[0], alt: p[1], onError: () => setMissing(m => [...m, p[0]]) }), p[1]))),
    !list.length && h('p', null, 'Add your photos to the images folder 🎀'),
    big && h('div', { className: 'light' },
      h('img', { src: 'images/' + big[0], alt: big[1] }), Btn('Close ✕', () => setBig(null))));
}

function Videos() {
  const [missing, setMissing] = useState([]);
  const list = VIDEOS.filter(v => !missing.includes(v));
  useEffect(() => () => { watching = false; setVolume(); }, []);
  const quiet = () => {
    watching = [...document.querySelectorAll('video')].some(v => !v.paused);
    setVolume();
  };
  return h(React.Fragment, null,
    h('h2', null, 'Some Moments Deserve To Be Remembered Forever 💗'),
    h('div', { className: 'grid videos' }, list.map(v =>
      h('div', { key: v, className: 'video' }, h('video', {
        src: 'videos/' + v + '#t=0.5', controls: true, playsInline: true, preload: 'metadata',
        onPlay: quiet, onPause: quiet, onError: () => setMissing(m => [...m, v])
      })))),
    !list.length && h('p', null, 'Add your videos to the images folder 🎀'));
}

function Gift() {
  const [open, setOpen] = useState(false);
  return Card(
    h('p', null, 'Muneeza, are you ready for one more little surprise?'),
    h('div', { className: 'big' }, open ? '🦋🌸✨' : '🎁'),
    open ? h('p', null, 'Always keep smiling, because your happiness matters. May your life always be filled with beautiful people, wonderful memories and endless blessings. You deserve the best of everything! 💗')
      : Btn('Open Your Gift 🎀', () => setOpen(true)));
}

function App() {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [mute, setMute] = useState(false);
  const [secret, setSecret] = useState(false);
  useEffect(() => { setTimeout(() => setLoading(false), 2200); }, []);
  useEffect(() => { document.body.className = page === 7 ? 'night' : ''; scrollTo(0, 0); }, [page]);
  if (loading) return h('div', { className: 'page' },
    h('div', { className: 'big' }, '🦋'), h('h2', null, 'Preparing Something Special For Muneeza...'));

  const go = n => { startMusic(); setPage(n); };
  const pages = [
    () => Card(h('h1', null, 'Hey Muneeza! 💗'),
      h('p', null, 'Someone has created a little world of happiness just for you...'),
      h('div', { className: 'big' }, '🎁'), Btn('Open Your Surprise ✨', () => go(1))),
    () => h(Countdown),
    () => h(React.Fragment, null, h(Fireworks),
      h('h1', { className: 'huge' }, 'HAPPY NEW YEAR 2027'), h('h2', null, 'DEAR MUNEEZA 💗'),
      Card(h('p', null, 'May this year bring you endless happiness, beautiful memories and countless reasons to smile.'))),
    () => h(Letter),
    () => h(Photos),
    () => h(Videos),
    () => h(Gift),
    () => h(React.Fragment, null, h(Fireworks),
      h('div', { className: 'heart' }, '💗'), h('h1', null, 'Happy New Year Muneeza! 💗'),
      Card(h('p', null, 'Some surprises are not about expensive gifts. They are about the effort, memories and happiness behind them.'),
        h('p', null, 'Thank you for being a beautiful part of this world.'),
        h('h2', null, 'With lots of love and warm wishes,', h('br'), 'MEHAK 💗'),
        Btn('Watch My Surprise Again ✨', () => setPage(0))),
      h('div', null, '🌸 🌷 🌺 🌷 🌸'))
  ];
  const toggle = () => { startMusic(); muted = !mute; setMute(muted); setVolume(); };

  return h(React.Fragment, null,
    h('div', { className: 'bar', style: { width: (page + 1) / 8 * 100 + '%' } }),
    ['🦋', '🌸', '✨', '💗', '🦋', '☁️', '⭐', '🌷'].map((e, i) =>
      h('span', { key: i, className: 'float', style: { left: i * 13 + 2 + '%', animationDelay: -i * 2.3 + 's' } }, e)),
    h('button', { className: 'round star', onClick: () => setSecret(!secret), 'aria-label': 'Secret star' }, '⭐'),
    h('button', { className: 'round mute', onClick: toggle, 'aria-label': 'Mute or unmute' }, mute ? '🔇' : '🔊'),
    secret && h('div', { className: 'glass secret' },
      h('p', null, 'You found the secret star! 🌟 Here is a hidden wish: may 2027 surprise you in the sweetest ways.'),
      Btn('Close', () => setSecret(false))),
    h('main', { key: page, className: 'page' + (page === 7 ? ' final' : '') }, pages[page]()),
    page > 0 && h('nav', null,
      h('button', { className: 'btn', onClick: () => go(page - 1) }, 'Back'),
      h('span', null, page + 1 + ' / 8'),
      h('button', { className: 'btn', disabled: page === 7, onClick: () => go(page + 1) }, 'Next')));
}

ReactDOM.createRoot(document.getElementById('root')).render(h(App));