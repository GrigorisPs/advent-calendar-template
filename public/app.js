(() => {
  'use strict';

  const S = window.SITE;
  const $ = (sel) => document.querySelector(sel);
  const DAY_MS = 86400000;
  const PREVIEW = location.hash === '#preview';
  const STORE_KEY = `advent-opened-${S.year}${PREVIEW ? '-preview' : ''}`;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MONTHS = ['Ιανουαρίου', 'Φεβρουαρίου', 'Μαρτίου', 'Απριλίου', 'Μαΐου', 'Ιουνίου',
    'Ιουλίου', 'Αυγούστου', 'Σεπτεμβρίου', 'Οκτωβρίου', 'Νοεμβρίου', 'Δεκεμβρίου'];
  // Grid order of doors 1-24, shuffled like a real advent calendar.
  // Also reused to scatter the ornaments on the tree.
  const ORDER = [7, 1, 18, 12, 4, 22, 15, 9, 24, 3, 20, 11, 6, 17, 2, 14, 23, 8, 19, 5, 13, 21, 10, 16];
  const EMOJI = { photo: '📷', reason: '❤️', coupon: '🎟️', quiz: '❓', song: '🎵', letter: '💌' };

  // ---------- DOM helpers

  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) if (c != null && c !== false) node.append(c);
    return node;
  };

  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs = {}, ...children) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
  };

  const paras = (text = '') => text.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean)
    .map((t) => el('p', { text: t }));

  // ---------- dates

  const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const startOfToday = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const daysBetween = (a, b) => Math.round((b - a) / DAY_MS);
  const unlockDate = (day) => new Date(S.year, 11, day);
  const isUnlocked = (day) => PREVIEW || Date.now() >= unlockDate(day).getTime();
  const isToday = (day) => daysBetween(unlockDate(day), startOfToday()) === 0;

  // ---------- opened-doors state

  const opened = new Set(load());
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify([...opened])); } catch { /* private mode */ }
  }

  // ---------- small effects

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  const modal = $('#modal');
  function burst(x, y, n = 16) {
    if (reduceMotion) return;
    const host = modal.open ? modal : document.body;
    const chars = ['❄️', '✨', '❤️', '⭐'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 50 + Math.random() * 90;
      const s = el('span', { class: 'spark', text: chars[i % chars.length], 'aria-hidden': 'true' });
      s.style.left = `${x}px`;
      s.style.top = `${y}px`;
      s.style.setProperty('--dx', `${Math.cos(a) * dist}px`);
      s.style.setProperty('--dy', `${Math.sin(a) * dist - 30}px`);
      s.style.setProperty('--rot', `${Math.random() * 360 - 180}deg`);
      host.append(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  function snow() {
    if (reduceMotion) return;
    const c = $('#snow');
    const ctx = c.getContext('2d');
    let w = 0, h = 0, flakes = [];
    const mk = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: Math.random() * 2.4 + 0.6,
      s: Math.random() * 0.5 + 0.3,
      d: Math.random() * Math.PI * 2,
      o: Math.random() * 0.5 + 0.35,
    });
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(160, (w * h) / 9000));
      flakes = Array.from({ length: n }, () => mk(true));
    }
    function tick() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (const f of flakes) {
        f.y += f.s * (f.r * 0.6 + 0.5);
        f.d += 0.01;
        f.x += Math.sin(f.d) * 0.4;
        if (f.y > h + 5) Object.assign(f, mk(false));
        ctx.globalAlpha = f.o;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    addEventListener('resize', resize);
    resize();
    tick();
  }

  // ---------- hero stats

  function countUp(node, target) {
    if (reduceMotion) { node.textContent = target.toLocaleString('el-GR'); return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      node.textContent = Math.round(target * (1 - (1 - p) ** 3)).toLocaleString('el-GR');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function renderStats() {
    const today = startOfToday();
    const ann = parseDate(S.together);
    const together = daysBetween(ann, today);
    const toXmas = daysBetween(today, new Date(S.year, 11, 25));
    let next = new Date(today.getFullYear(), ann.getMonth(), ann.getDate());
    if (next < today) next = new Date(today.getFullYear() + 1, ann.getMonth(), ann.getDate());
    const nth = next.getFullYear() - ann.getFullYear();
    const toAnn = daysBetween(today, next);

    const items = [[together, 'μέρες μαζί']];
    if (toXmas > 0) items.push([toXmas, toXmas === 1 ? 'μέρα για τα Χριστούγεννα' : 'μέρες για τα Χριστούγεννα']);
    else if (toXmas === 0) items.push(['🎄', 'Καλά Χριστούγεννα!']);
    if (toAnn === 0) items.push(['❤️', `Χρόνια μας πολλά! ${nth}η επέτειος`]);
    else items.push([toAnn, `μέρες για την ${nth}η επέτειό μας`]);

    $('#stats').replaceChildren(...items.map(([num, label]) => {
      const n = el('span', { class: 'stat-num' });
      if (typeof num === 'number') countUp(n, num); else n.textContent = num;
      return el('div', { class: 'stat' }, n, el('span', { class: 'stat-label', text: label }));
    }));
  }

  // ---------- tree

  // Three tiers: [apexY, baseY, halfWidth]; apex x is always 150.
  const TIERS = [[40, 130, 70], [95, 215, 100], [165, 310, 130]];
  // Ornament rows: [y, count, half-width of the tree at y].
  const ROWS = [[95, 2, 42.8], [122, 3, 63.8], [170, 4, 62.5], [203, 5, 90], [255, 5, 80.7], [295, 5, 116]];
  const POS = ROWS.flatMap(([y, n, half]) => {
    const w = half * 0.78;
    return Array.from({ length: n }, (_, i) => ({ x: 150 - w + (2 * w * i) / (n - 1), y: y + (i % 2 ? -5 : 3) }));
  });
  const ORN_COLORS = ['red', 'gold', 'silver', 'blue', 'pink'];
  let ornGroup, star;

  function buildTree() {
    const svg = $('#tree');
    const grad = (id, stops) => sv('radialGradient', { id, cx: '35%', cy: '30%', r: '70%' },
      ...stops.map(([o, c]) => sv('stop', { offset: o, 'stop-color': c })));
    const defs = sv('defs', {},
      sv('linearGradient', { id: 'g-tree', x1: '0', y1: '0', x2: '0', y2: '1' },
        sv('stop', { offset: '0', 'stop-color': '#2f7d57' }),
        sv('stop', { offset: '1', 'stop-color': '#13402f' })),
      grad('o-red', [['0', '#ff9a9a'], ['.45', '#d63a3a'], ['1', '#7d1515']]),
      grad('o-gold', [['0', '#fff1c2'], ['.45', '#f0c457'], ['1', '#9b6c1a']]),
      grad('o-silver', [['0', '#ffffff'], ['.45', '#dfe7f2'], ['1', '#8796ab']]),
      grad('o-blue', [['0', '#c4d8ff'], ['.45', '#5b8def'], ['1', '#203f86']]),
      grad('o-pink', [['0', '#ffd6e5'], ['.45', '#f28cb1'], ['1', '#a33d64']]),
      sv('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' },
        sv('feGaussianBlur', { stdDeviation: '3', result: 'b' }),
        sv('feMerge', {}, sv('feMergeNode', { in: 'b' }), sv('feMergeNode', { in: 'SourceGraphic' }))));

    svg.append(defs,
      sv('ellipse', { cx: 150, cy: 342, rx: 110, ry: 10, fill: 'rgba(0,0,0,.25)' }),
      sv('rect', { x: 138, y: 300, width: 24, height: 40, rx: 3, fill: '#5a3a24' }));
    for (const [ay, by, hw] of [...TIERS].reverse()) {
      svg.append(sv('polygon', { points: `150,${ay} ${150 + hw},${by} ${150 - hw},${by}`, fill: 'url(#g-tree)' }));
    }

    // Twinkling lights, placed with a fixed seed so they never move between visits.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const lights = sv('g', { filter: 'url(#glow)' });
    for (let i = 0; i < 34; i++) {
      const [ay, by, hw] = TIERS[i % 3];
      const y = ay + 18 + rnd() * (by - ay - 24);
      const half = (hw * (y - ay)) / (by - ay) * 0.85;
      const c = sv('circle', { class: 'light', cx: 150 + (rnd() * 2 - 1) * half, cy: y, r: 1.7, fill: rnd() > 0.5 ? '#fff4c9' : '#ffd77a' });
      c.style.animationDelay = `${(rnd() * 2.4).toFixed(2)}s`;
      lights.append(c);
    }
    svg.append(lights);

    // Faint placeholders where future ornaments will hang.
    const ghosts = sv('g', {});
    POS.forEach((p) => ghosts.append(sv('circle', { class: 'orn-ghost', cx: p.x, cy: p.y, r: 6.5 })));
    svg.append(ghosts);

    ornGroup = sv('g', {});
    svg.append(ornGroup);

    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 7 : 17, a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(`${(150 + r * Math.cos(a)).toFixed(1)},${(36 + r * Math.sin(a)).toFixed(1)}`);
    }
    star = sv('polygon', { class: 'star', points: pts.join(' ') });
    svg.append(star);
  }

  function renderTree(newDay) {
    for (let day = 1; day <= 24; day++) {
      if (!opened.has(day) || ornGroup.querySelector(`[data-day="${day}"]`)) continue;
      const p = POS[ORDER.indexOf(day)];
      const color = ORN_COLORS[day % ORN_COLORS.length];
      const inner = sv('g', { class: `orn${day === newDay ? ' pop' : ''}` },
        sv('rect', { x: -2, y: -10, width: 4, height: 4, rx: 1, fill: '#c9a24a' }),
        sv('circle', { r: 7, fill: `url(#o-${color})` }),
        sv('circle', { cx: -2.2, cy: -2.4, r: 1.8, fill: 'rgba(255,255,255,.7)' }));
      ornGroup.append(sv('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`, 'data-day': day }, inner));
    }
    const lit = opened.has(25);
    star.classList.toggle('lit', lit);
    if (lit) star.setAttribute('filter', 'url(#glow)'); else star.removeAttribute('filter');
    const count = [...opened].filter((d) => d <= 24).length;
    $('#treeCount').textContent = lit ? 'Το δέντρο είναι έτοιμο. Καλά Χριστούγεννα! ⭐' : `${count} / 24 στολίδια`;
  }

  // ---------- calendar grid

  function doorFor(day) {
    const d = S.days[day] || {};
    const unlocked = isUnlocked(day);
    const isOpen = opened.has(day);
    const classes = ['door', `v${(day * 3) % 4}`];
    if (day === 25) classes.push('big');
    if (isOpen) classes.push('open');
    else if (unlocked) classes.push('ready');
    else classes.push('locked');
    if (!isOpen && isToday(day)) classes.push('today');

    const inside = el('span', { class: 'door-inside' },
      el('span', { class: 'door-emoji', text: EMOJI[d.type] || '🎁' }));
    if (d.photo) {
      const ph = el('span', { class: 'door-photo' });
      ph.style.backgroundImage = `url("${d.photo}")`;
      inside.append(ph);
    }
    inside.append(el('span', { class: 'mini', text: day }));

    const front = el('span', { class: 'door-front' },
      el('span', { class: 'door-num', text: day === 25 ? '25 · Χριστούγεννα' : day }),
      !unlocked && el('span', { class: 'door-lock', text: '🔒' }),
      !isOpen && isToday(day) && el('span', { class: 'door-badge', text: 'Σήμερα' }));

    return el('button', {
      class: classes.join(' '),
      type: 'button',
      'data-day': day,
      'aria-label': `${day} ${MONTHS[11]}${unlocked ? '' : ', κλειδωμένο'}`,
      onclick: onDoorClick,
    }, inside, front);
  }

  function renderGrid() {
    $('#grid').replaceChildren(...[...ORDER, 25].map(doorFor));
  }

  function onDoorClick(e) {
    const btn = e.currentTarget;
    const day = Number(btn.dataset.day);
    if (!isUnlocked(day)) {
      btn.classList.remove('shake');
      void btn.offsetWidth; // restart the animation
      btn.classList.add('shake');
      const wait = daysBetween(startOfToday(), unlockDate(day));
      toast(wait === 1 ? 'Ανοίγει αύριο! 🎄' : `Υπομονή! Ανοίγει στις ${day} ${MONTHS[11]} 🎄`);
      return;
    }
    if (opened.has(day)) { showDay(day); return; }

    opened.add(day);
    save();
    btn.classList.remove('ready', 'today');
    btn.classList.add('open');
    btn.querySelector('.door-badge')?.remove();
    const r = btn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
    renderTree(day);
    setTimeout(() => showDay(day), reduceMotion ? 0 : 700);
  }

  // ---------- music

  const spotifyId = (u) => (u || '').match(/track[/:]([A-Za-z0-9]{22})/)?.[1];
  const youtubeId = (u) => {
    if (!u) return null;
    const m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(u) ? u : null);
  };

  // `api` turns on YouTube's postMessage interface, used to pause/resume the
  // background song and to learn whether playback actually started.
  function songEmbed(song, { autoplay = false, loop = false, api = false } = {}) {
    const yt = youtubeId(song.youtube);
    const sp = spotifyId(song.spotify);
    if (yt) {
      const q = new URLSearchParams({ playsinline: '1', rel: '0' });
      if (autoplay) q.set('autoplay', '1');
      if (loop) { q.set('loop', '1'); q.set('playlist', yt); }
      if (api) {
        q.set('enablejsapi', '1');
        if (location.origin !== 'null') q.set('origin', location.origin);
      }
      return el('iframe', {
        class: 'embed youtube', src: `https://www.youtube-nocookie.com/embed/${yt}?${q}`, title: 'YouTube',
        allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: true,
      });
    }
    if (sp) {
      return el('iframe', {
        class: 'embed spotify', src: `https://open.spotify.com/embed/track/${sp}?theme=0`, title: 'Spotify',
        height: '152', allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',
      });
    }
    const q = encodeURIComponent(`${song.artist} ${song.title}`);
    return el('div', { class: 'embed-fallback' },
      el('a', { href: `https://open.spotify.com/search/${q}`, target: '_blank', rel: 'noopener', text: 'Άκουσέ το στο Spotify' }),
      el('a', { href: `https://www.youtube.com/results?search_query=${q}`, target: '_blank', rel: 'noopener', text: 'Άκουσέ το στο YouTube' }));
  }

  const musicBtn = $('#musicBtn');
  const musicPanel = $('#musicPanel');
  const music = { frame: null, playing: false, resumeOnClose: false };

  const ytCommand = (frame, func) =>
    frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');

  function setPanel(show) {
    musicPanel.hidden = !show; // hiding keeps the iframe, so the song keeps playing
    musicBtn.setAttribute('aria-expanded', String(show));
  }

  function fillPanel(autoplay) {
    if (musicPanel.childElementCount) return;
    music.frame = songEmbed(S.song, { autoplay, loop: true, api: true });
    if (music.frame.tagName === 'IFRAME') {
      // Ask the YouTube player to report its state back to us.
      music.frame.addEventListener('load', () =>
        music.frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'bg' }), '*'));
    }
    musicPanel.append(
      el('p', { class: 'music-title' }, '🎵 ', el('strong', { text: S.song.title }), ` · ${S.song.artist}`),
      music.frame,
      el('p', { class: 'music-hint', text: 'Αν δεν ακούγεται, πάτα ▶︎ στο βίντεο' }));
  }

  // Browsers only allow sound after a tap, so this runs from the splash button.
  // Where autoplay is still blocked (iPhone), the player stays open for one tap on play.
  function startMusic() {
    fillPanel(true);
    if (music.frame?.tagName !== 'IFRAME') return; // no song link: nothing to play, keep the panel closed
    setPanel(true);
    musicBtn.classList.remove('hint');
    setTimeout(() => {
      if (music.playing) setPanel(false);
      else musicPanel.classList.add('needs-tap');
    }, 3500);
  }

  function setupMusic() {
    musicBtn.addEventListener('click', () => {
      fillPanel(false);
      setPanel(musicPanel.hidden);
      musicBtn.classList.remove('hint');
    });

    addEventListener('message', (e) => {
      if (!music.frame || e.source !== music.frame.contentWindow) return;
      let d;
      try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      const state = d?.event === 'onStateChange' ? d.info : d?.info?.playerState;
      if (typeof state !== 'number') return;
      music.playing = state === 1 || state === 3; // playing or buffering
      musicBtn.classList.toggle('playing', music.playing);
      if (music.playing && musicPanel.classList.contains('needs-tap')) {
        musicPanel.classList.remove('needs-tap');
        setTimeout(() => setPanel(false), 1200);
      }
    });
  }

  // ---------- splash: the tap that opens the gift also starts the song

  function setupSplash() {
    const splash = $('#splash');
    $('#splashName').textContent = S.name;
    document.body.classList.add('splash-open');
    $('#splashBtn').addEventListener('click', () => {
      startMusic();
      document.body.classList.remove('splash-open');
      splash.classList.add('gone');
      renderStats(); // replay the count-up now that the hero is visible
      setTimeout(() => splash.remove(), reduceMotion ? 0 : 800);
    }, { once: true });
  }

  // ---------- day modal

  function polaroid(src, day, required) {
    if (!src && !required) return null;
    const missing = () => el('div', { class: 'ph', text: `📷 Λείπει η φωτογραφία\n${src || `photos/day${String(day).padStart(2, '0')}.jpg`}` });
    const wrap = el('figure', { class: 'polaroid' });
    if (src) {
      const img = el('img', { src, alt: '' });
      img.addEventListener('error', () => wrap.replaceChildren(missing()));
      wrap.append(img);
    } else {
      wrap.append(missing());
    }
    return wrap;
  }

  const title = (t) => t && el('h3', { class: 'modal-title', text: t });

  const BUILDERS = {
    photo: (d, day) => [title(d.title), polaroid(d.photo, day, true), el('div', { class: 'modal-text' }, paras(d.text))],

    reason: (d, day) => [
      el('div', { class: 'reason-heart', text: '❤️', 'aria-hidden': 'true' }),
      title(d.title),
      polaroid(d.photo, day, false),
      el('blockquote', { class: 'reason-quote', text: d.text }),
    ],

    coupon: (d, day) => [
      title('Ένα δωράκι για σένα'),
      polaroid(d.photo, day, false),
      el('div', { class: 'coupon' },
        el('span', { class: 'coupon-label', text: 'Κουπόνι' }),
        el('h4', { text: d.title }),
        el('p', { text: d.text }),
        el('p', { class: 'coupon-foot', text: 'Ισχύει για πάντα · Εξαργυρώνεται με ένα φιλί' })),
    ],

    quiz: (d) => {
      const reveal = el('div', { class: 'quiz-reveal modal-text', hidden: true }, paras(d.reveal));
      const hint = el('p', { class: 'quiz-hint', 'aria-live': 'polite' });
      const wrap = el('div', { class: 'quiz-opts' });
      d.options.forEach((opt, i) => wrap.append(el('button', {
        class: 'quiz-opt', type: 'button', text: opt,
        onclick: (e) => {
          const b = e.currentTarget;
          if (i === d.answer) {
            b.classList.add('correct');
            wrap.querySelectorAll('button').forEach((x) => { x.disabled = true; });
            hint.textContent = '';
            reveal.hidden = false;
            const r = b.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + r.height / 2);
          } else {
            b.classList.add('wrong');
            b.disabled = true;
            hint.textContent = 'Όχι ακριβώς… ξαναπροσπάθησε 😄';
          }
        },
      })));
      return [title(d.title), el('p', { class: 'quiz-q', text: d.question }), wrap, hint, reveal];
    },

    song: (d, day) => {
      const song = d.song || S.song;
      return [
        title(d.title), polaroid(d.photo, day, false), el('div', { class: 'modal-text' }, paras(d.text)),
        el('p', { class: 'song-label' }, '🎵 ', el('strong', { text: song.title }), ` · ${song.artist}`),
        songEmbed(song),
      ];
    },

    letter: (d) => {
      const sign = S.from ? `Με όλη μου την αγάπη,\n${S.from}` : 'Με όλη μου την αγάπη ❤️';
      const letter = el('div', { class: 'letter', hidden: true }, paras(d.text), el('p', { class: 'letter-sign', text: sign }));
      const hint = el('p', { class: 'env-hint', text: 'Πάτα τον φάκελο' });
      const env = el('button', {
        class: 'envelope', type: 'button', 'aria-label': 'Άνοιξε το γράμμα',
        onclick: () => {
          if (env.classList.contains('opening')) return;
          env.classList.add('opening');
          hint.remove();
          setTimeout(() => {
            env.remove();
            letter.hidden = false;
            const r = letter.getBoundingClientRect();
            burst(r.left + r.width / 2, r.top + 40, 24);
          }, reduceMotion ? 0 : 1000);
        },
      }, el('span', { class: 'env-body' }), el('span', { class: 'env-flap' }), el('span', { class: 'env-seal', text: '❤' }));
      return [title(d.title), env, hint, letter];
    },
  };

  function showDay(day) {
    const d = S.days[day] || { type: 'reason', title: '', text: '' };
    const build = BUILDERS[d.type] || BUILDERS.reason;
    $('#modalBody').replaceChildren(
      el('p', { class: 'modal-date', text: `${day} ${MONTHS[11]}` }),
      ...build(d, day).filter(Boolean));
    // A card with its own player pauses the background song so the two don't overlap.
    if (music.playing && $('#modalBody iframe')) {
      ytCommand(music.frame, 'pauseVideo');
      music.resumeOnClose = true;
    }
    modal.showModal();
    modal.scrollTop = 0;
  }

  function setupModal() {
    $('#modalClose').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', () => {
      $('#modalBody').replaceChildren(); // also stops any video playing in the card
      if (music.resumeOnClose) {
        music.resumeOnClose = false;
        ytCommand(music.frame, 'playVideo');
      }
    });
  }

  // ---------- init

  document.title = `Για την ${S.name} 🎄`;
  $('#heroName').textContent = S.name;
  $('#heroNote').textContent = S.heroNote || '';
  $('#footer').append(
    el('p', {}, 'Φτιαγμένο με ❤️ για την ', el('strong', { text: S.name })),
    S.from && el('p', { class: 'from', text: `— ${S.from}` }));
  if (PREVIEW) document.body.append(el('div', { class: 'preview-badge', text: 'Preview: όλα ανοιχτά' }));

  snow();
  renderStats();
  buildTree();
  renderTree();
  renderGrid();
  setupMusic();
  setupModal();
  setupSplash();

  // If the tab stays open past midnight, unlock the new door when she comes back.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !modal.open) { renderGrid(); renderStats(); }
  });
})();
