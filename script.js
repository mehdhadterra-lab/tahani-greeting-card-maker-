/* ==========================================================================
   script.js — Tahani Greeting Card Maker
   Cards are drawn on a <canvas> (1000 x 1400 logical pixels). The live preview
   and the PNG download use the SAME drawing function, so they always match.
   Needs data.js (occasions, fonts) loaded first.
   ========================================================================== */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const W = CARD_W, H = CARD_H;
const OCC = Object.fromEntries(OCCASIONS.map((o) => [o.id, o]));

/* ---------- Templates: 3 per occasion -------------------------------------
   [name, layout style, background, text colour, decoration colour, font style]
   Layout styles: "frame" (border + ornaments), "shapes" (bold shapes + confetti),
   "minimal" (soft gradient + circles).                                        */
const DEFS = {
  birthday:    [['Confetti Pop','shapes','#fff4d6','#2b2140','#ff5a5f','playful'],   ['Soft Elegant','minimal','#f6f1ea','#2a2623','#c9a27e','editorial'], ['Gold & Black','frame','#101014','#e8c872','#d4af37','classic']],
  wedding:     [['Romantic Blush','frame','#fdf1ef','#5a3a3f','#d98a96','script'],   ['Ivory & Gold','frame','#fffcf5','#4a3d2a','#c2a15a','editorial'],   ['Modern Minimal','minimal','#f3f3f1','#1d1d1d','#8a8a85','modern']],
  anniversary: [['Rose Gold','frame','#fbeeea','#6b3a3a','#c98474','handwritten'],   ['Golden Years','frame','#1c2b2a','#f1e4c3','#d7b46a','editorial'],    ['Candlelight','minimal','#3a1220','#f6dfd0','#e8a87c','script']],
  eid:         [['Crescent Night','minimal','#0f1f3d','#f6e9c4','#e0b84f','script'],['Emerald Glow','frame','#0f5a4b','#fff6dc','#f3c969','editorial'],     ['Golden Geometric','frame','#fbf6ea','#1f3a34','#b88a2e','classic']],
  christmas:   [['Traditional','shapes','#9b1c2c','#fff4dc','#f2c75c','script'],     ['Snowy Winter','minimal','#e9f2fb','#1f3550','#6f9bc8','editorial'],  ['Modern Festive','shapes','#14352a','#f9efe0','#e86a4a','modern']],
  newyear:     [['Midnight','minimal','#0a0f2c','#ffffff','#ffcf5a','bold'],         ['Champagne','frame','#f5ead7','#2d2418','#c8a04a','classic'],         ['Neon Night','shapes','#170a2b','#ffffff','#ff3fa4','modern']],
  valentine:   [['Love Letter','shapes','#ffe1e7','#8c1c3d','#e2476e','script'],     ['Midnight Rose','frame','#1f0a14','#ffdbe3','#e63a62','editorial'],   ['Sweet Pastel','minimal','#fff4f6','#5b2a3c','#f6a5b7','playful']],
  graduation:  [['Navy & Gold','frame','#14213d','#ffffff','#fca311','editorial'],   ['Scholar','frame','#f4eee0','#2a2a2a','#8b1e2d','classic'],           ['Bright Future','shapes','#0f9b8e','#ffffff','#ffd23f','modern']],
  thanks:      [['Botanical','minimal','#f2f5ec','#2f4a35','#7a9a6a','editorial'],   ['Warm Sunset','shapes','#ffe5d0','#5a2a1a','#e76f51','handwritten'],   ['Simple Gratitude','frame','#ffffff','#222222','#f2b134','modern']],
  congrats:    [['Party Burst','shapes','#ffd166','#2b2d42','#ef476f','bold'],       ['Trophy Gold','frame','#1d1d2b','#f5d77a','#f0b429','classic'],        ['Colour Pop','shapes','#6c5ce7','#ffffff','#fdcb6e','playful']],
  getwell:     [['Sunny Day','shapes','#fff8d6','#5c4a00','#ffb400','handwritten'], ['Gentle Watercolor','minimal','#eaf4f4','#2f4f5a','#8bc6c9','script'], ['Healing Garden','shapes','#f1f7ec','#34503a','#e58fa6','handwritten']],
  justbecause: [['Doodle Joy','shapes','#fdf3e7','#2d2a32','#ff6f59','handwritten'],['Dreamy Sky','minimal','#bfe0fb','#243b6b','#ffffff','script'],        ['Bold Type','frame','#ffffff','#111111','#7c3aed','bold']]
};
const TEMPLATES = [];
for (const o of OCCASIONS) {
  DEFS[o.id].forEach((d, i) => TEMPLATES.push({ id: o.id + '-' + i, occasion: o.id, name: d[0], style: d[1], bg: d[2], text: d[3], accent: d[4], font: d[5] }));
}
const TPL = Object.fromEntries(TEMPLATES.map((t) => [t.id, t]));
const templatesOf = (occ) => TEMPLATES.filter((t) => t.occasion === occ);

/* ---------- Small helpers ---------- */
const AR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const isAr = (s) => AR_RE.test(s || '');
function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((x) => x + x).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function alpha(h, a) { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; }
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const TAU = Math.PI * 2;
function circle(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function ring(ctx, x, y, r, stroke, lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
function diamond(ctx, x, y, s, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill(); }
function hline(ctx, x1, x2, y, stroke, lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); }

/* ---------- Decorations ---------- */
function decorate(ctx, st) {
  const { bg, text, accent } = st;
  if (st.style === 'frame') {
    ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.strokeRect(50, 50, W - 100, H - 100);
    ctx.lineWidth = 1.5; ctx.strokeRect(74, 74, W - 148, H - 148);
    for (const [x, y] of [[74, 74], [W - 74, 74], [74, H - 74], [W - 74, H - 74]]) diamond(ctx, x, y, 13, accent);
    for (const y of [190, H - 190]) {            // top and bottom ornament
      hline(ctx, 360, 470, y, accent, 2.5); hline(ctx, 530, 640, y, accent, 2.5); diamond(ctx, 500, y, 9, accent);
    }
    for (const [x, y] of [[120, 120], [W - 120, 120], [120, H - 120], [W - 120, H - 120]]) circle(ctx, x, y, 5, alpha(accent, 0.7));
  } else if (st.style === 'shapes') {
    circle(ctx, 0, 0, 230, alpha(accent, 0.92));
    circle(ctx, W, 0, 150, alpha(mix(accent, bg, 0.45), 0.95));
    circle(ctx, W, H, 250, alpha(accent, 0.92));
    circle(ctx, 0, H, 160, alpha(mix(accent, bg, 0.45), 0.95));
    const R = rng(11), cols = [accent, mix(accent, text, 0.4), mix(accent, '#ffffff', 0.5), mix(accent, bg, 0.5), text];
    for (let i = 0; i < 60; i++) {                // confetti, kept away from the text area
      const x = R() * W, y = R() * H, s = 14 + R() * 20, rot = R() * TAU, c = cols[(R() * 5) | 0], kind = R();
      if (x > 90 && x < 910 && y > 300 && y < 1100) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = alpha(c, 0.9);
      if (kind < 0.5) ctx.fillRect(-s / 2, -s / 4, s, s / 2); else { ctx.beginPath(); ctx.arc(0, 0, s / 3, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  } else { // minimal
    circle(ctx, W - 120, 140, 200, alpha(accent, 0.18)); ring(ctx, W - 120, 140, 285, alpha(accent, 0.35), 2);
    circle(ctx, 110, H - 130, 110, alpha(accent, 0.2)); ring(ctx, 110, H - 130, 175, alpha(accent, 0.3), 2);
    hline(ctx, 460, 540, 250, accent, 4);
  }
}

/* ---------- Text layout (English + Arabic) ---------- */
const BOX = { x: 120, y: 340, w: 760, h: 720 };
const fontStr = (f, size, ar) => `${f[1]} ${size.toFixed(1)}px "${f[0]}", ${ar ? 'Tahoma, ' : ''}${f[3]}`;

function wrap(ctx, text, maxW) {
  const out = [];
  for (const para of text.split(/\r?\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { out.push(''); continue; }
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width <= maxW) { cur = test; continue; }
      if (cur) { out.push(cur); cur = ''; }
      if (ctx.measureText(w).width <= maxW) { cur = w; continue; }
      let chunk = '';                              // very long word: split by letters
      for (const ch of w) { if (chunk && ctx.measureText(chunk + ch).width > maxW) { out.push(chunk); chunk = ch; } else chunk += ch; }
      cur = chunk;
    }
    if (cur) out.push(cur);
  }
  return out;
}

function drawText(ctx, st) {
  const fs = FONT_STYLES[st.font] || FONT_STYLES.editorial;
  const L = LABELS[st.lang] || LABELS.en;
  const ax = st.align === 'left' ? BOX.x : st.align === 'right' ? BOX.x + BOX.w : BOX.x + BOX.w / 2;
  const muted = mix(st.text, st.bg, 0.45);
  const v = { title: st.title.trim(), rec: st.recipient.trim(), msg: st.message.trim(), snd: st.sender.trim() };
  const hasLS = 'letterSpacing' in ctx;

  function build(k) {
    const rows = []; let y = 0;
    const add = (str, role, base, lh, color, gap, caps) => {
      const ar = isAr(str), f = fs[ar ? 'ar' : 'en'][role], size = base * k * f[2];
      const font = fontStr(f, size, ar), ls = caps && !ar ? (5 * k).toFixed(1) + 'px' : '0px';
      ctx.font = font; ctx.direction = ar ? 'rtl' : 'ltr'; if (hasLS) ctx.letterSpacing = ls;
      const lines = wrap(ctx, caps && !ar ? str.toUpperCase() : str, BOX.w);
      const lineH = size * (lh + (ar ? 0.28 : 0));
      if (rows.length) y += gap * k;
      rows.push({ lines, font, ls, ar, color, lineH, y }); y += lines.length * lineH;
    };
    if (v.title) add(v.title, 'head', 92, 1.06, st.text, 0);
    if (v.rec) { add(L.for, 'body', 23, 1.2, muted, 36, true); add(v.rec, 'head', 62, 1.1, st.text, 6); }
    if (v.msg && rows.length) { y += 26 * k; rows.push({ divider: true, y, k }); y += 4 * k; }
    if (v.msg) add(v.msg, 'body', 36, 1.42, st.text, rows.length ? 24 : 0);
    if (v.snd) { add(L.from, 'body', 22, 1.2, muted, 50, true); add(v.snd, 'head', 46, 1.1, st.text, 4); }
    return { rows, h: y };
  }

  let k = 1, b = build(k);
  while (b.h > BOX.h && k > 0.4) { k -= 0.04; b = build(k); }   // shrink to fit the card
  const top = BOX.y + Math.max(0, (BOX.h - b.h) / 2);

  ctx.textAlign = st.align; ctx.textBaseline = 'middle';
  for (const r of b.rows) {
    if (r.divider) {                               // small ornament between title and message
      const w = 150 * r.k, x0 = st.align === 'left' ? ax : st.align === 'right' ? ax - w : ax - w / 2;
      hline(ctx, x0, x0 + w, top + r.y, st.accent, 2.5 * r.k);
      continue;
    }
    ctx.font = r.font; ctx.direction = r.ar ? 'rtl' : 'ltr'; ctx.fillStyle = r.color;
    if (hasLS) ctx.letterSpacing = r.ls;
    r.lines.forEach((ln, i) => ctx.fillText(ln, ax, top + r.y + r.lineH * (i + 0.5)));
  }
  if (hasLS) ctx.letterSpacing = '0px';
  ctx.direction = 'ltr';
}

function drawCard(ctx, st) {
  ctx.save();
  let fill = st.bg;
  if (st.style === 'minimal') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, st.bg); g.addColorStop(1, mix(st.bg, st.accent, 0.14)); fill = g; }
  ctx.fillStyle = fill; ctx.fillRect(0, 0, W, H);
  if (st.deco) decorate(ctx, st);
  drawText(ctx, st);
  ctx.restore();
}

/* Paint a card into a canvas element at the given CSS width (sharp on retina screens) */
function paint(canvas, st, cssW) {
  if (!cssW) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(cssW * dpr);
  canvas.width = w; canvas.height = Math.round(w * H / W);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(w / W, 0, 0, w / W, 0, 0);
  drawCard(ctx, st);
}

/* ---------- App state ---------- */
const state = { occasion: 'birthday', tpl: '', style: 'frame', lang: 'en', title: '', recipient: '', message: '', sender: '', bg: '#fff', text: '#000', accent: '#c00', font: 'editorial', align: 'center', deco: true };

const baseState = (t) => ({ tpl: t.id, style: t.style, bg: t.bg, text: t.text, accent: t.accent, font: t.font, align: 'center', deco: true });
const sampleState = (t, lang = 'en') => { const o = OCC[t.occasion]; return { ...baseState(t), lang, title: o.title[lang], recipient: lang === 'ar' ? 'ليلى' : 'Layla', message: o.messages[lang][0], sender: lang === 'ar' ? 'عمر' : 'Omar' }; };
const userState = (t) => t.id === state.tpl ? state : { ...baseState(t), lang: state.lang, title: state.title, recipient: state.recipient, message: state.message, sender: state.sender };

/* Keep the default title/message in step with occasion + language, but never overwrite the user's own words */
const isDefaultTitle = (t) => !t.trim() || OCCASIONS.some((o) => o.title.en === t.trim() || o.title.ar === t.trim());
function suggestionIndex(m) {
  m = m.trim(); if (!m) return 0;
  for (const o of OCCASIONS) for (const l of ['en', 'ar']) { const i = o.messages[l].indexOf(m); if (i > -1) return i; }
  return -1;
}
function syncDefaults() {
  const o = OCC[state.occasion];
  if (isDefaultTitle(state.title)) state.title = o.title[state.lang];
  const i = suggestionIndex(state.message);
  if (i > -1) state.message = o.messages[state.lang][Math.min(i, o.messages[state.lang].length - 1)];
}

/* ---------- Rendering ---------- */
function paintThumbs(root = document) {
  $$('canvas[data-tpl]', root).forEach((cv) => {
    const t = TPL[cv.dataset.tpl]; if (!t) return;
    const st = cv.dataset.mode === 'user' ? userState(t) : sampleState(t, cv.dataset.lang || 'en');
    paint(cv, st, cv.clientWidth || (cv.parentElement && cv.parentElement.clientWidth));
  });
}
function renderPreview() { paint($('#preview'), state, $('#preview').clientWidth); }
function renderGallery() { paintThumbs($('#gallery')); }
let raf = 0;
function scheduleRender() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; renderPreview(); }); }
let galTimer = 0;
function scheduleGallery() { clearTimeout(galTimer); galTimer = setTimeout(renderGallery, 180); }
function renderAll() { paintThumbs(); renderPreview(); }

/* ---------- Fonts: load them so the canvas can use them ---------- */
const AR_SAMPLE = 'عيد ميلاد سعيد مبارك ليلى 0123456789 Aa';
const EN_SAMPLE = 'Happy Birthday Layla Aa 0123456789';
async function loadFonts() {
  if (!document.fonts || !document.fonts.load) return;
  const jobs = new Map();
  for (const fs of Object.values(FONT_STYLES)) for (const lang of ['en', 'ar']) for (const role of ['head', 'body']) {
    const f = fs[lang][role]; jobs.set(f[1] + f[0] + lang, [`${f[1]} 40px "${f[0]}"`, lang === 'ar' ? AR_SAMPLE : EN_SAMPLE]);
  }
  const all = Promise.all([...jobs.values()].map(([spec, txt]) => document.fonts.load(spec, txt).catch(() => null)));
  await Promise.race([all, new Promise((r) => setTimeout(r, 6000))]);
}
let fontTimer = 0;
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { clearTimeout(fontTimer); fontTimer = setTimeout(renderAll, 120); });

/* ---------- Editor UI ---------- */
function buildFontSelect() {
  $('#fFont').innerHTML = Object.entries(FONT_STYLES).map(([k, f]) => `<option value="${k}">${f.label}</option>`).join('');
}
function syncControls() {
  $('#fTitle').value = state.title; $('#fRecipient').value = state.recipient; $('#fMessage').value = state.message; $('#fSender').value = state.sender;
  $('#fFont').value = state.font; $('#cBg').value = state.bg; $('#cText').value = state.text; $('#cAccent').value = state.accent; $('#fDeco').checked = state.deco;
  $$('#langSeg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  $$('#alignSeg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.align === state.align)));
  $$('#occChips .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.occ === state.occasion)));
  $$('#gallery .tpl').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tpl === state.tpl)));
  renderSuggestions();
}
function renderSuggestions() {
  const box = $('#suggs'); box.innerHTML = '';
  OCC[state.occasion].messages[state.lang].forEach((m) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sugg'; b.textContent = m; b.dir = 'auto';
    b.addEventListener('click', () => { state.message = m; $('#fMessage').value = m; scheduleRender(); scheduleGallery(); });
    box.appendChild(b);
  });
}
function buildGallery() {
  const g = $('#gallery'); g.innerHTML = '';
  templatesOf(state.occasion).forEach((t) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tpl'; b.dataset.tpl = t.id;
    b.innerHTML = `<canvas data-tpl="${t.id}" data-mode="user" aria-hidden="true"></canvas><span>${t.name}</span>`;
    b.addEventListener('click', () => selectTemplate(t.id));
    g.appendChild(b);
  });
}
function selectTemplate(id) {
  const t = TPL[id]; Object.assign(state, baseState(t));
  syncControls(); renderPreview(); renderGallery();
}
function setOccasion(id, tplId) {
  state.occasion = id; syncDefaults(); buildGallery();
  selectTemplate(tplId || templatesOf(id)[0].id);
}
function openEditor(id, tplId) {
  setOccasion(id, tplId);
  $('#editor').scrollIntoView({ behavior: 'smooth' });
  setTimeout(renderAll, 350);
}

/* ---------- Home page sections ---------- */
function buildHome() {
  $('#occGrid').innerHTML = OCCASIONS.map((o) => `
    <button type="button" class="occ" data-occ="${o.id}" style="--tint:${o.tint}">
      <div class="thumb"><canvas data-tpl="${o.id}-0" data-mode="sample" aria-hidden="true"></canvas></div>
      <div class="meta"><h3>${o.name}</h3><p>${o.blurb}</p></div>
    </button>`).join('');
  $$('#occGrid .occ').forEach((b) => b.addEventListener('click', () => openEditor(b.dataset.occ)));

  const featured = ['birthday-2', 'wedding-1', 'eid-1', 'christmas-1', 'newyear-0', 'valentine-1', 'graduation-0', 'thanks-0', 'congrats-1', 'getwell-1'];
  $('#featRow').innerHTML = featured.map((id) => `
    <button type="button" class="feat" data-tpl-open="${id}">
      <canvas data-tpl="${id}" data-mode="sample" aria-hidden="true"></canvas>
      <b>${TPL[id].name}</b><span>${OCC[TPL[id].occasion].name}</span>
    </button>`).join('');
  $$('#featRow .feat').forEach((b) => b.addEventListener('click', () => { const t = TPL[b.dataset.tplOpen]; openEditor(t.occasion, t.id); }));

  $('#occChips').innerHTML = OCCASIONS.map((o) => `<button type="button" class="chip" data-occ="${o.id}" aria-pressed="false">${o.name}</button>`).join('');
  $$('#occChips .chip').forEach((b) => b.addEventListener('click', () => { setOccasion(b.dataset.occ); }));
  $('#year').textContent = new Date().getFullYear();
}

/* ---------- Wire up controls ---------- */
function bindControls() {
  const on = (sel, ev, fn) => $(sel).addEventListener(ev, fn);
  on('#fTitle', 'input', (e) => { state.title = e.target.value; scheduleRender(); });
  on('#fRecipient', 'input', (e) => { state.recipient = e.target.value; scheduleRender(); scheduleGallery(); });
  on('#fMessage', 'input', (e) => { state.message = e.target.value; scheduleRender(); scheduleGallery(); });
  on('#fSender', 'input', (e) => { state.sender = e.target.value; scheduleRender(); scheduleGallery(); });
  on('#fTitle', 'input', scheduleGallery);
  on('#fFont', 'change', (e) => { state.font = e.target.value; scheduleRender(); });
  on('#cBg', 'input', (e) => { state.bg = e.target.value; scheduleRender(); });
  on('#cText', 'input', (e) => { state.text = e.target.value; scheduleRender(); });
  on('#cAccent', 'input', (e) => { state.accent = e.target.value; scheduleRender(); });
  on('#fDeco', 'change', (e) => { state.deco = e.target.checked; scheduleRender(); });
  $$('#alignSeg button').forEach((b) => b.addEventListener('click', () => { state.align = b.dataset.align; syncControls(); scheduleRender(); }));
  $$('#langSeg button').forEach((b) => b.addEventListener('click', () => {
    state.lang = b.dataset.lang; syncDefaults(); syncControls(); scheduleRender(); renderGallery();
  }));
  on('#downloadBtn', 'click', downloadCard);
  on('#troubleBtn', 'click', showFallback);
}

/* ---------- PNG download ---------- */
async function makePng() {
  await loadFonts();
  const want = Number($('#fRes').value) || 2;
  for (const scale of [...new Set([want, 2, 1])].filter((s) => s <= want)) {   // fall back to a smaller size if the browser refuses
    const cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
    const ctx = cv.getContext('2d'); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawCard(ctx, state);                                                       // the same function as the preview
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    if (blob) return { blob, scale };
  }
  return null;
}
const fileName = () => {
  const who = state.recipient.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  return `card-${state.occasion}${who ? '-' + who : ''}.png`;
};
let lastUrl = '';
async function downloadCard() {
  const btn = $('#downloadBtn'); const label = btn.textContent;
  btn.disabled = true; btn.textContent = 'Preparing…';
  try {
    const out = await makePng();
    if (!out) throw new Error('no blob');
    if (lastUrl) URL.revokeObjectURL(lastUrl);
    lastUrl = URL.createObjectURL(out.blob);
    const a = document.createElement('a'); a.href = lastUrl; a.download = fileName();
    document.body.appendChild(a); a.click(); a.remove();
    btn.textContent = `Saved ${W * out.scale}×${H * out.scale} ✓`;
  } catch (e) {
    btn.textContent = 'Could not save — try lower quality';
  }
  setTimeout(() => { btn.disabled = false; btn.textContent = label; }, 2200);
}
async function showFallback() {            // for browsers that block downloads (e.g. in-app browsers): long-press to save
  const out = await makePng(); if (!out) return;
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = URL.createObjectURL(out.blob);
  const box = $('#fallback'); box.hidden = false;
  box.innerHTML = `<p>Press and hold the image, then choose “Save image”.</p><img alt="Your finished card" src="${lastUrl}">`;
}

/* ---------- Start ---------- */
let rt = 0;
window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(renderAll, 150); });
buildFontSelect(); buildHome(); bindControls();
setOccasion('birthday');
renderAll();                                            // first paint with fallback fonts…
loadFonts().then(renderAll);                            // …then again once the Google Fonts are ready
