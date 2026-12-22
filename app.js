{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const eq = s => `<bdi dir="ltr" class="eq">${s}</bdi>`;
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

// ---------- שמירה בדפדפן ----------
const KEY = 'gulot1';
let S = { got: 0, lessons: [], bagN: [0, 0, 0, 0], best: 0, mute: false, test: null };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

// ---------- צלילים וקריאה בקול ----------
let ac;
function snd(...fs) {
  if (S.mute) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3); });
  } catch {}
}
const clink = () => snd(1250, 1900), oops = () => snd(260, 210), cheer = () => snd(660, 830, 990, 1320);
let voice;
const findVoice = () => { voice = window.speechSynthesis?.getVoices().find(v => /^(he|iw)/i.test(v.lang)); document.body.classList.toggle('tts', !!voice); };
if (window.speechSynthesis) { findVoice(); speechSynthesis.addEventListener?.('voiceschanged', findVoice); }
function read(node) {
  const c = node.cloneNode(true);
  $$('.eq', c).forEach(e => e.textContent = e.textContent.replace(/\+/g, ' ועוד ').replace(/−/g, ' פחות ').replace(/×/g, ' כפול ').replace(/:/g, ' חלקי ').replace(/=/g, ' שווה ').replace(/\(/g, ' סוגריים ').replace(/\)/g, ' '));
  const u = new SpeechSynthesisUtterance(c.textContent); u.lang = 'he-IL'; u.voice = voice; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
const EAR = '<button type="button" class="ear" aria-label="להקריא לי"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9Z" fill="#17324d"/><path d="M16 9q3 3 0 6M18.5 6.5q5.500 5.500 0 11" fill="none" stroke="#17324d" stroke-width="2.200" stroke-linecap="round"/></svg></button>';
document.addEventListener('click', e => { const b = e.target.closest('.ear'); if (b) read(b.parentNode); });

const bar = where => {
  $('#where').textContent = where;
  $('#count').innerHTML = `<svg viewBox="-22 -22 44 44" aria-hidden="true">${ART.ball(0, 0, 20, '#ee3f73')}</svg><span>${S.got}</span>`;
  $('#count').setAttribute('aria-label', `אספת ${S.got} גולות`);
  $('#mute').setAttribute('aria-label', S.mute ? 'להפעיל צלילים' : 'להשתיק צלילים');
  $('#mute').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9Z" fill="#fff"/><path d="${S.mute ? 'M16 9l6 6M22 9l-6 6' : 'M16 9q3 3 0 6M18.500 6.500q5.500 5.500 0 11'}" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></svg>`;
};
$('#mute').onclick = () => { S.mute = !S.mute; save(); bar($('#where').textContent); clink(); };
const earn = () => { S.got++; save(); bar($('#where').textContent); cheer(); if (!calm) $('#count svg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7) rotate(180deg)' }, { transform: 'scale(1) rotate(360deg)' }], 700); };

// ---------- מקלדת מספרים ----------
let onKey = null;
document.addEventListener('keydown', e => {
  if (!onKey || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key === 'Backspace' ? 'del' : e.key === 'Enter' ? 'ok' : e.key;
  if (k === 'ok' && e.target.closest('button,a')) return;
  if (/^(\d|del|ok|[-+*x/:()])$/.test(k)) { e.preventDefault(); onKey({ '-': '−', '*': '×', x: '×', '/': ':' }[k] || k); }
});
const DEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h13v14H8l-6-7ZM12 9.500l5 5M17 9.500l-5 5"/></svg>', OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
function pad(host, fn, more = []) {
  const keys = ['1', '2', '3', '4', '5', 'del', '6', '7', '8', '9', '0', 'ok', ...more];
  host.innerHTML = keys.map(k => `<button type="button" data-k="${k}" class="${k}"${k === 'del' ? ' aria-label="מחיקה"' : k === 'ok' ? ' aria-label="בדיקה"' : ''}>${k === 'del' ? DEL : k === 'ok' ? OK : k}</button>`).join('');
  host.onclick = e => { const b = e.target.closest('button'); if (b) fn(b.dataset.k); };
  host.hidden = false; onKey = fn;
}
const noPad = host => { host.hidden = true; onKey = null; };
const type = (buf, k, max = 3) => (k === 'del' ? buf.slice(0, -1) : /\d/.test(k) && buf.length < max ? (buf === '0' ? '' : buf) + k : buf);

// ---------- ציור תרגיל כשורת גולות ----------
const units = ts => ts.reduce((s, t) => s + (t.t === 'n' ? 2.2 : t.t === 'o' ? 1.7 : .82), .3);
const token = (t, i, tapOp, tapNum) => {
  if (t.t === 'n') return `<${tapNum ? 'button type="button"' : 'span'} class="m${t.v > 99 ? ' l3' : ''}" data-id="${t.id}" data-i="${i}" style="--h:${ART.hue(t.id)}"><b>${t.v}</b></${tapNum ? 'button' : 'span'}>`;
  if (t.t === 'o') return `<${tapOp ? 'button type="button"' : 'span'} class="o o${M.prec(t.v)}${t.v === '×' ? ' x' : ''}" data-id="${t.id}" data-i="${i}"${tapOp ? ` aria-label="${{ '+': 'חיבור', '−': 'חיסור', '×': 'כפל', ':': 'חילוק' }[t.v]}"` : ''}><span>${t.v}</span></${tapOp ? 'button' : 'span'}>`;
  return `<span class="p" data-id="${t.id}">${t.t}</span>`;
};
const rowHTML = s => { const ts = M.parse(s); return `<div class="row" style="--u:${units(ts)}">${ts.map((t, i) => token(t, i)).join('')}</div>`; };

// ---------- מילים ----------
const LTR = { 1: 'חיבור וחיסור שווים בכוח, אז הולכים לפי הסדר, משמאל לימין.', 2: 'כפל וחילוק שווים בכוח, אז הולכים לפי הסדר, משמאל לימין.' };
const why = w => ({ paren: 'יש סוגריים, אז קודם פותרים את מה שבתוכם.' + (w.inner === 'mul' ? ' ובתוך הסוגריים, כפל וחילוק קודמים.' : w.inner ? ' ובתוך הסוגריים הולכים משמאל לימין.' : ''), mul: 'כפל וחילוק עושים לפני חיבור וחיסור.', ltr: LTR[w.top], last: 'נשארה רק פעולה אחת.' }[w.why]);
const NOT = { paren: 'רגע, יש כאן סוגריים! קודם פותרים את מה שבתוכם.', mul: 'רגע, יש כאן גם כפל או חילוק. אותם עושים לפני חיבור וחיסור.', ltr: 'הפעולות האלה שוות בכוח. במקרה כזה מתחילים מהצד השמאלי.' };
const YAY = ['כל הכבוד!', 'איזה יופי!', 'מעולה!', 'בדיוק ככה!', 'נהדר!'];
function tip(a, o, b) {
  const t = Math.floor(b / 10) * 10, u = b % 10;
  if (o === '×') return { text: `ספרי את הגולות: ${b} שורות, ובכל שורה ${a}.`, dots: b <= 10 && a <= 10 ? [[a, a * b]] : null };
  if (o === ':') return { text: `חילקנו ${a} גולות לקבוצות של ${b}. כמה קבוצות יש?`, dots: a <= 100 ? Array(a / b).fill([b > 5 ? 5 : b, b]) : null };
  const m = o === '+' ? 1 : -1, w = m > 0 ? 'ועוד' : 'פחות';
  if (t && u) return { text: `אפשר בשני צעדים: ${eq(`${a} ${o} ${t} = ${a + m * t}`)}, ואז ${w} ${u}.` };
  const step = m > 0 ? (10 - a % 10) % 10 : a % 10;
  if (!t && step && step < b) return { text: `אפשר לעצור בעשרת: ${eq(`${a} ${o} ${step} = ${a + m * step}`)}, ואז ${w} ${b - step}.` };
  return { text: `נסי לספור מ-${a} ${m > 0 ? 'קדימה' : 'אחורה'}.` };
}

// ---------- הלוח: כאן פותרים צעד אחרי צעד ----------
const canPair = s => { const o = new Set(s.match(/[+−×:]/g)); return !/[(]/.test(s) && o.size === 1 && (o.has('+') || o.has('×')) && s.match(/\d+/g).length > 2; };
function board(host, { src, demo, intro, done, extra }) {
  const pair = canPair(src);
  let ts = M.parse(src), sel = null, buf = '', busy = false, badOp = 0, badNum = 0, slips = 0;
  host.className = 'bd';
  host.innerHTML = `<div class="say"><span></span><div><p aria-live="polite"></p>${EAR}</div></div>
    <div class="desk"><div class="tray"><div class="felt"><div class="row"></div><div class="ask" hidden></div><div class="dots" hidden></div></div></div><div class="pad" hidden></div></div>
    <div class="note"><h2>ככה כותבים במחברת</h2><ol></ol></div><div class="acts"></div>`;
  const row = $('.row', host), ask = $('.ask', host), dots = $('.dots', host), pd = $('.pad', host), acts = $('.acts', host), log = $('ol', host);
  const say = (mood, html) => { $('.say>span', host).innerHTML = ART.guli(mood); $('.say p', host).innerHTML = html; };

  function draw(born) {
    const old = new Map($$('[data-id]', row).map(e => [e.dataset.id, e.getBoundingClientRect()]));
    row.style.setProperty('--u', units(ts));
    const live = !demo && ts.length > 1;
    row.innerHTML = ts.map((t, i) => token(t, i, live && (!pair || ts.length === 3), live && pair && ts.length > 3)).join('');
    if (calm) return;
    $$('[data-id]', row).forEach(e => {
      const o = old.get(e.dataset.id), r = e.getBoundingClientRect();
      if (+e.dataset.id === born) e.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
      else if (o) e.animate([{ transform: `translateX(${o.x - r.x}px)` }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    });
  }
  const line = (hot, end) => {
    const li = el('li', end ? 'end' : ''), s = M.str(ts); li.style.setProperty('--n', Math.max(10, s.length * .62));
    li.innerHTML = end ? s : ts.map((t, i) => { const a = hot.includes(i), x = t.t === 'n' || t.t === 'o' ? t.v : t.t; return (t.t === 'o' ? (a ? `<u> ${x} </u>` : ` ${x} `) : a ? `<u>${x}</u>` : x); }).join('') + ' =';
    log.append(li);
  };
  const opOf = s => ts[s[0] + 1].v;
  function choose(s) { // s = [מיקום גולה ראשונה, מיקום גולה שנייה]
    sel = s; buf = ''; badNum = 0;
    const near = s[1] - s[0] === 2;
    line(near ? [s[0], s[0] + 1, s[1]] : s);
    $$('.hint', row).forEach(e => e.classList.remove('hint'));
    [...s, ...(near ? [s[0] + 1] : [])].forEach(i => $(`[data-i="${i}"]`, row).classList.add('sel'));
    $$('button', row).forEach(b => b.disabled = true);
    ask.innerHTML = `<span>${ts[s[0]].v} ${opOf(s)} ${ts[s[1]].v} =</span><span class="box"></span>`; ask.hidden = false;
  }
  async function merge() {
    busy = true;
    const [i, j] = sel, a = $(`[data-i="${i}"]`, row), b = $(`[data-i="${j}"]`, row), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), mid = (ra.x + rb.x) / 2;
    if (!calm) await Promise.race([Promise.all([[a, mid - ra.x, 1], [b, mid - rb.x, -1]].map(([e, x, d]) => { e.style.zIndex = 2; e.style.position = 'relative'; return e.animate([{ transform: 'none' }, { transform: `translateX(${x}px) rotate(${d * 360}deg)` }], { duration: 430, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}); })), new Promise(r => setTimeout(r, 600))]);
    if (!host.isConnected) return;
    let id;
    if (j - i === 2) { const x = M.reduce(ts, i + 1); ts = x.ts; id = x.id; }
    else { const n = { ...ts[i], id: ts[i].id + 1e5, v: M.calc(ts[i].v, opOf(sel), ts[j].v) }; ts = ts.filter((_, k) => k !== j && k !== j - 1).map((t, k) => (k === i ? n : t)); id = n.id; }
    clink(); sel = null; badOp = 0; ask.hidden = dots.hidden = true; noPad(pd); draw(id); busy = false;
  }
  const best = () => { const n = ts.flatMap((t, i) => (t.t === 'n' ? [i] : [])); for (const a of n) for (const b of n) if (a < b && M.calc(ts[a].v, ts[1].v, ts[b].v) % 10 === 0) return [a, b]; };
  const isBest = s => M.calc(ts[s[0]].v, ts[1].v, ts[s[1]].v) % 10 === 0;

  function finish() {
    line([], true);
    if (demo) say('yay', `זהו! התשובה היא ${ts[0].v}.`);
    else { say('yay', `${M.pick(YAY)} ${eq(`${src} = ${ts[0].v}`)}. הרווחת גולה!`); earn(); }
    done?.(acts, slips);
  }

  // --- היא פותרת ---
  const prompt = () => {
    if (ts.length === 1) return finish();
    if (pair && ts.length > 3) return say('smile', ts[1].v === '+' ? 'מצאי שתי גולות שהסכום שלהן הוא עשרת שלמה, ולחצי עליהן.' : 'מצאי שתי גולות שקל לכפול ביניהן, ולחצי עליהן.');
    say('smile', ts.length === 3 ? `נשארה פעולה אחת. לחצי עליה.` : 'לחצי על הפעולה שעושים עכשיו.');
  };
  const enter = async k => {
    if (busy || !sel) return;
    if (k !== 'ok') { buf = type(buf, k); $('.box', ask).textContent = buf; return; }
    if (!buf) return;
    const a = ts[sel[0]].v, b = ts[sel[1]].v, o = opOf(sel), r = M.calc(a, o, b);
    if (+buf === r) { await merge(); if (host.isConnected) prompt(); return; }
    oops(); badNum++; slips++; buf = ''; const bx = $('.box', ask); bx.textContent = ''; bx.classList.remove('shake'); void bx.offsetWidth; bx.classList.add('shake');
    if (badNum > 2) return say('think', `ביחד: ${eq(`${a} ${o} ${b} = ${r}`)}. כתבי ${r} ונמשיך.`);
    const t = tip(a, o, b); say('think', `עוד לא. ${t.text}`);
    if (t.dots) { dots.hidden = false; dots.innerHTML = t.dots.map(([c, n]) => `<i style="grid-template-columns:repeat(${c},12px)">${'<b></b>'.repeat(n)}</i>`).join(''); }
  };
  let first = null, passed = false;
  if (!demo) row.onclick = e => {
    const b = e.target.closest('button'); if (!b || busy || sel) return;
    const i = +b.dataset.i;
    if (pair && ts.length > 3) {
      if (first === null) { first = i; b.classList.add('sel'); clink(); return; }
      const s = [first, i].sort((x, y) => x - y); $$('.sel', row).forEach(x => x.classList.remove('sel')); first = null;
      if (s[0] === s[1]) return;
      if (!isBest(s) && best() && !passed) { passed = true; oops(); return say('think', ts[1].v === '+' ? 'אפשר, אבל יש זוג קל יותר! חפשי ספרות אחדות שמשלימות ל-10, כמו 7 ו-3.' : `אפשר, אבל יש זוג קל יותר! חפשי את ${eq('2 × 5')}.`); }
      choose(s); say('smile', isBest(s) ? 'זוג מצוין! כמה זה ביחד?' : 'בסדר. כמה זה ביחד?'); return pad(pd, enter);
    }
    const w = M.allowed(ts), hit = w.find(x => x.i === i);
    if (!hit) {
      oops(); badOp++; slips++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); say('think', NOT[M.whyNot(ts, i)]);
      if (badOp > 1) $(`[data-i="${w[0].i}"]`, row).classList.add('hint');
      return;
    }
    clink(); say('smile', `${hit.why === 'last' ? '' : 'נכון! ' + why(hit)} כמה זה ${eq(`${ts[i - 1].v} ${ts[i].v} ${ts[i + 1].v}`)}?`);
    choose([i - 1, i + 1]); pad(pd, enter);
  };

  // --- מדגימים לה ---
  function demoUI() {
    acts.innerHTML = '<button type="button" class="go nx">הצעד הבא</button>';
    $('.nx', acts).onclick = async () => {
      if (busy) return;
      if (!sel) {
        const p = pair && ts.length > 3 && best(), w = !pair || ts.length === 3 ? M.allowed(ts)[0] : null, s = p || (w ? [w.i - 1, w.i + 1] : [0, 2]);
        choose(s); clink(); ask.innerHTML = `<span>${ts[s[0]].v} ${opOf(s)} ${ts[s[1]].v} = ${M.calc(ts[s[0]].v, opOf(s), ts[s[1]].v)}</span>`;
        say('think', p ? `${ts[s[0]].v} ו-${ts[s[1]].v} הם זוג קל: ביחד הם נותנים ${M.calc(ts[s[0]].v, opOf(s), ts[s[1]].v)}.` : w ? why(w) : 'אפשר להתחיל מכל זוג.');
      } else {
        const t = `${ts[sel[0]].v} ${opOf(sel)} ${ts[sel[1]].v}`, r = M.calc(ts[sel[0]].v, opOf(sel), ts[sel[1]].v);
        await merge(); if (!host.isConnected) return;
        if (ts.length === 1) { acts.innerHTML = ''; finish(); } else say('smile', `${eq(`${t} = ${r}`)}. שתי גולות הפכו לגולה אחת, והתרגיל התקצר.`);
      }
    };
  }
  draw(); if (demo) { say('smile', intro || 'בואי נראה איך פותרים. לחצי על ״הצעד הבא״.'); demoUI(); } else { prompt(); if (intro) $('.say p', host).innerHTML = intro; }
  extra?.(acts);
}
const btn = (acts, label, fn, alt) => { const b = el('button', 'go' + (alt ? ' alt' : ''), label); b.type = 'button'; b.onclick = fn; acts.append(b); if (!alt) b.focus({ preventScroll: true }); };
const page = (html = '') => { onKey = null; window.speechSynthesis?.cancel(); app.innerHTML = ART.scenery() + `<div class="play">${html}<div class="stage"></div></div>`; return $('.stage', app); };

// ---------- בית ----------
const TILES = [['bags', 'שקיות גולות', 'מתחילים כאן: מרכיבים תרגיל', '#1579b0'], ['learn', 'לומדים את הכללים', 'חמישה שיעורים קצרצרים', '#ee3f73'], ['practice', 'מתרגלים', 'עם רמז בכל צעד', '#8b54d6'], ['story', 'בעיות מילוליות', 'איזו משאית מתאימה?', '#ff9d1c', '#17324d'], ['sheet', 'התרגילים מהדף', 'או כל תרגיל שתכתבי', '#ffc52e', '#17324d'], ['test', 'מבחן לדוגמה', '', '#0e4a63']];
function home() {
  bar(''); onKey = null;
  const go = S.bagN.slice(0, 3).some(n => n < 2) ? 'bags' : S.lessons.length < 5 ? 'learn' : 'practice';
  app.innerHTML = `<section class="hero">${ART.scenery(true)}<div><div><h1>מה פותרים קודם?</h1><p>הגולה עוברת בשלוש תחנות, תמיד באותו סדר. ככה פותרים כל תרגיל!</p><a class="go" href="#${go}">${S.got ? 'להמשיך' : 'בואי נתחיל'}</a></div>${ART.run(S.got)}</div></section>
    <section class="tiles"><nav aria-label="פעילויות">${TILES.map(([k, t, s, c, ink]) => `<a class="tile" href="#${k}" style="--c:${c};${ink ? `--t:${ink}` : ''}"><span>${t}</span><small>${k === 'test' ? (S.test && !S.test.over ? 'יש מבחן שהתחלת' : S.best ? `הציון הכי גבוה שלך: ${S.best}` : 'בדיוק כמו בכיתה') : s}</small>${ART.TILE[k]}</a>`).join('')}</nav></section>`;
  if (calm) $('.run').pauseAnimations?.();
}

// ---------- שיעורים ----------
const LESSONS = [
  { t: 'סוגריים קודם', src: '24 : (2 × 4)', say: 'סוגריים הם כמו שקית סגורה: קודם פותרים את מה שבפנים.', topic: 'paren' },
  { t: 'כפל וחילוק לפני חיבור וחיסור', src: '18 − 6 × 2', say: 'כפל וחילוק תמיד לפני חיבור וחיסור, גם אם הם כתובים אחר כך.', topic: 'mul' },
  { t: 'חיבור וחיסור: משמאל לימין', src: '30 − 12 + 5', say: 'חיבור וחיסור שווים בכוח. אף אחד לא קודם, אז פשוט הולכים משמאל לימין.', form: ['A − B + C', 'A − B − C'] },
  { t: 'כפל וחילוק: משמאל לימין', src: '18 : 3 × 2', say: 'גם כפל וחילוק שווים בכוח. שוב הולכים משמאל לימין.', form: ['A : b × c', 'A : b : c'] },
  { t: 'הדרך הנוחה', src: '27 + 18 + 3 + 2', say: 'כשיש רק חיבור, או רק כפל, מותר לבחור מאיפה להתחיל! מחפשים זוג קל.', smart: ['+', '×'] },
];
let at = 0;
function learn() {
  bar('לומדים את הכללים'); at = [0, 1, 2, 3, 4].find(i => !S.lessons.includes(i)) ?? 0; lesson(0);
}
function lesson(ph) {
  const L = LESSONS[at];
  const st = page(`<div class="beads">${LESSONS.map((l, i) => `<button type="button" data-n="${i}" aria-label="שיעור ${i + 1}: ${l.t}" class="${i === at ? 'on' : S.lessons.includes(i) ? 'done' : ''}">${i + 1}</button>`).join('')}</div>`);
  $('.beads').onclick = e => { const b = e.target.closest('button'); if (b) { at = +b.dataset.n; lesson(0); } };
  bar(L.t);
  if (!ph) return board(st, { src: L.src, demo: true, intro: L.say + ' לחצי על ״הצעד הבא״.', done: a => { btn(a, 'עכשיו אני', () => lesson(1)); btn(a, 'להראות שוב', () => lesson(0), 1); } });
  const src = L.smart ? M.smart(L.smart[ph - 1]) : M.make(L.topic || 'ltr', L.form?.[ph - 1]);
  board(st, { src, done: a => {
    if (ph < 2) return btn(a, 'עוד אחד', () => lesson(2));
    if (!S.lessons.includes(at)) { S.lessons.push(at); save(); }
    if (at < 4) btn(a, 'לשיעור הבא', () => { at++; lesson(0); }); else btn(a, 'לתרגול', () => location.hash = 'practice');
    btn(a, 'עוד תרגיל כזה', () => lesson(2), 1);
  } });
}

// ---------- תרגול ----------
const TOPICS = { mix: 'הכול מעורב', paren: 'סוגריים', mul: 'כפל וחילוק קודם', ltr: 'משמאל לימין', smart: 'הדרך הנוחה' };
let topic = 'mix';
function practice(t) {
  if (TOPICS[t]) topic = t; bar('מתרגלים');
  const st = page(`<div class="chips">${Object.entries(TOPICS).map(([k, v]) => `<button type="button" data-t="${k}" aria-pressed="${k === topic}">${v}</button>`).join('')}</div>`);
  $('.chips').onclick = e => { const b = e.target.closest('button'); if (b) practice(b.dataset.t); };
  const src = topic === 'smart' ? M.smart() : M.make(topic);
  board(st, { src, done: (a, slips) => { btn(a, 'התרגיל הבא', () => practice()); if (slips > 1) btn(a, 'להראות לי שוב לאט', () => showMe(src), 1); } });
}
function showMe(src) { const st = page(); board(st, { src, demo: true, done: a => btn(a, 'התרגיל הבא', () => practice()) }); }

// ---------- שקיות ----------
const same = (x, y, a, b) => (x === a && y === b) || (x === b && y === a);
const bagsForm = b => (b.p > 1 ? ['×', '+', '×', '='] : ['×', '+', '=']);
function bagsMarks(b, v) {
  v = v.map(x => (x === '' ? NaN : +x));
  if (b.p === 1) { const g = same(v[0], v[1], b.n, b.k); return [g, g, v[2] === b.m, v[3] === b.total]; }
  const A = [same(v[0], v[1], b.n, b.k), same(v[2], v[3], b.p, b.m)], B = [same(v[0], v[1], b.p, b.m), same(v[2], v[3], b.n, b.k)], g = B[0] && B[1] || (B[0] || B[1]) && !(A[0] || A[1]) ? B : A;
  return [g[0], g[0], g[1], g[1], v[4] === b.total];
}
const bagsText = b => `${b.n} × ${b.k} + ${b.p > 1 ? `${b.p} × ${b.m}` : b.m}`;
function bagsUI(host, b, vals, end) {
  const signs = bagsForm(b); let cur = Math.max(0, vals.indexOf(''));
  host.innerHTML = `<div class="tray"><div class="felt"><div class="bagrow">${ART.bag(b.k, 0).repeat(b.n)}${ART.bag(b.m, 2).repeat(b.p)}</div><div class="ask w">${vals.map((_, i) => `<button type="button" class="sl" data-n="${i}" aria-label="משבצת ${i + 1}"></button>${signs[i] ? `<span>${signs[i]}</span>` : ''}`).join('')}</div></div></div><div class="pad"></div>`;
  const sl = $$('.sl', host), show = () => sl.forEach((s, i) => { s.textContent = vals[i]; s.classList.toggle('on', i === cur); });
  $('.ask', host).onclick = e => { const s = e.target.closest('.sl'); if (s) { cur = +s.dataset.n; s.classList.remove('bad', 'good'); show(); } };
  pad($('.pad', host), k => {
    if (k !== 'ok') { sl[cur].classList.remove('bad', 'good'); vals[cur] = type(vals[cur], k, 2); show(); return end(false, sl); }
    if (vals[cur] === '') return;
    const e = vals.indexOf(''); if (e >= 0) { cur = e; show(); } else end(true, sl);
  });
  show();
}
// ארבעה שלבים: מקבוצה אחת של שקיות, דרך התרגילים שבדף, ועד לבד
const LEVELS = ['שקיות שוות', 'ועוד שקית אחת', 'שני סוגי שקיות', 'לבד, בלי עזרה'];
const LIKE_SHEET = { 1: { n: 3, k: 3, p: 1, m: 5, total: 14 }, 2: { n: 3, k: 2, p: 2, m: 4, total: 14 } };
let lv = 0;
function makeBags() {
  if (LIKE_SHEET[lv] && !S.bagN[lv]) return LIKE_SHEET[lv];
  if (!lv) { const n = M.R(2, 5); let k; do k = M.R(2, 6); while (k === n); return { n, k, p: 0, m: 0, total: n * k }; }
  let b; do b = M.bags(); while (lv < 3 && ((b.p === 1) !== (lv === 1) || b.n === b.k || b.p === b.m)); return b; // מספרים שונים, כדי שיהיה ברור מה כל אחד מייצג
}
const bagsPage = () => {
  const st = page(`<div class="beads">${LEVELS.map((t, i) => `<button type="button" data-n="${i}" aria-label="שלב ${i + 1}: ${t}" class="${i === lv ? 'on' : S.bagN[i] > 1 ? 'done' : ''}">${i + 1}</button>`).join('')}</div>`);
  $('.beads').onclick = e => { const b = e.target.closest('button'); if (b) { lv = +b.dataset.n; bagsNew(); } };
  bar(LEVELS[lv]); return st;
};
function bags() { lv = [0, 1, 2].find(i => S.bagN[i] < 2) ?? 3; bagsNew(); }
function bagsNew() { const b = makeBags(); if (lv === 3) bagsAlone(b); else bagsBuild(b); scrollTo(0, 0); }
function bagsNext(acts) {
  S.bagN[lv]++; save();
  if (lv < 3 && S.bagN[lv] > 1) { btn(acts, 'לשלב הבא', () => { lv++; bagsNew(); }); btn(acts, 'עוד אחד כזה', bagsNew, 1); }
  else btn(acts, 'עוד שקיות', bagsNew);
}

// מרכיבים את התרגיל שאלה אחרי שאלה, ואז פותרים אותו על הלוח
function bagsBuild(b) {
  const st = bagsPage(), two = b.p > 1;
  const count = (n, per, all, color, ask) => ({ v: n, cap: 'שקיות', ask, tip: 'ספרי באצבע רק את השקיות המוארות.', near: { [all]: `ספרת את כל השקיות. ספרי רק את אלה עם הגולות ה${color}.`, [per]: 'זה מספר הגולות בתוך שקית. עכשיו סופרים את השקיות עצמן.' } });
  const inside = (n, per, ask) => ({ v: per, one: true, cap: 'בכל שקית', ask, tip: 'ספרי את הגולות בשקית המוארת.', near: { [n]: 'זה מספר השקיות. עכשיו סופרים גולות בתוך שקית אחת.', [n * per]: 'זה כל הגולות ביחד. ספרי רק בשקית אחת.' } });
  const Q = [
    { g: 0, ...count(b.n, b.k, b.n + b.p, 'אדומות', b.p ? 'קודם השקיות עם הגולות האדומות. כמה שקיות כאלה יש?' : 'כמה שקיות יש כאן?') },
    { g: 0, ...inside(b.n, b.k, b.p ? 'כמה גולות אדומות יש בשקית אחת?' : 'כמה גולות יש בשקית אחת?') },
  ];
  if (two) Q.push({ g: 1, ...count(b.p, b.m, b.n + b.p, 'כחולות', 'ועכשיו השקיות עם הגולות הכחולות. כמה שקיות כאלה יש?') }, { g: 1, ...inside(b.p, b.m, 'כמה גולות כחולות יש בשקית אחת?') });
  else if (b.p) Q.push({ g: 1, v: b.m, cap: 'בשקית', ask: 'נשארה שקית אחת עם גולות כחולות. כמה גולות יש בה?', tip: 'ספרי את הגולות בשקית המוארת.', near: { 1: 'נכון, יש שקית אחת כזאת. וכמה גולות יש בתוכה?' } });
  const signs = ['×', '+', '×'].slice(0, Q.length - 1);
  const glue = (n, k) => `${n} שקיות, ובכל אחת ${k} גולות. כותבים ${eq(`${n} × ${k}`)}.`;
  const pics = () => ART.bag(b.k, 0).repeat(b.n) + (b.p ? ART.bag(b.m, 2).repeat(b.p) : '');
  st.className = 'bd';
  st.innerHTML = `<div class="say"><span></span><div><p aria-live="polite"></p>${EAR}</div></div>
    <div class="wide"><div class="tray"><div class="felt"><div class="bagrow">${pics()}</div>
    <div class="eqn">${Q.map((q, i) => `<span class="cell g${q.g}"><span class="sl"></span><small>${q.cap}</small></span>${signs[i] ? `<b>${signs[i]}</b>` : ''}`).join('')}</div></div></div><div class="pad"></div></div><div class="acts"></div>`;
  const cells = $$('.cell', st), ops = $$('.eqn b', st), bagEls = $$('.bag', st), acts = $('.acts', st), pd = $('.pad', st);
  const say = (m, h) => { $('.say>span', st).innerHTML = ART.guli(m); $('.say p', st).innerHTML = h; };
  let i = 0, buf = '', bad = 0;
  function step(pre) {
    const q = Q[i], from = q.g ? b.n : 0, to = q.one ? from + 1 : q.g ? b.n + b.p : b.n;
    buf = ''; bad = 0;
    cells.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('off', k > i); });
    ops.forEach((o, k) => o.classList.toggle('off', k >= i));
    bagEls.forEach((x, k) => x.classList.toggle('dim', k < from || k >= to));
    say('smile', pre + q.ask);
  }
  function put() {
    $('.sl', cells[i]).textContent = Q[i].v; clink(); i++;
    if (i < Q.length) return step(i === 2 ? glue(b.n, b.k) + ' ' : 'נכון! ');
    cells.forEach(c => c.classList.remove('on')); bagEls.forEach(x => x.classList.remove('dim')); noPad(pd); acts.innerHTML = '';
    say('yay', (two ? glue(b.p, b.m) : b.p ? `ועוד ${b.m} גולות מהשקית האחרונה.` : glue(b.n, b.k)) + (b.p ? ' סימן החיבור מצרף את שני החלקים.' : '') + ' הרכבת את התרגיל!');
    btn(acts, 'עכשיו פותרים', solve);
  }
  function solve() {
    const p = bagsPage(), src = b.p ? bagsText(b) : `${b.n} × ${b.k}`;
    p.insertAdjacentHTML('beforebegin', `<div class="bagrow mini">${pics()}</div>`);
    board(p, { src, intro: `זה התרגיל שהרכבת. ${b.p ? 'לחצי על הפעולה שעושים קודם.' : 'לחצי על סימן הכפל כדי לפתור.'}`, done: a => {
      $('.say p', p).innerHTML = `${M.pick(YAY)} ${eq(`${src} = ${b.total}`)}. יש ${b.total} גולות בסך הכול. הרווחת גולה!`; bagsNext(a);
    } });
    scrollTo(0, 0);
  }
  pad(pd, k => {
    const s = $('.sl', cells[i]);
    if (k !== 'ok') { buf = type(buf, k, 2); s.textContent = buf; return; }
    if (!buf) return;
    if (+buf === Q[i].v) return put();
    oops(); bad++;
    say('think', bad > 2 ? `ביחד: התשובה היא ${Q[i].v}. כתבי ${Q[i].v} ונמשיך.` : `עוד לא. ${Q[i].near[+buf] || Q[i].tip}`);
    buf = ''; s.textContent = ''; s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');
  });
  btn(acts, 'להראות לי', put, 1); step('');
}

function bagsAlone(b) {
  const vals = Array(b.p > 1 ? 5 : 4).fill(''), st = bagsPage(); let tries = 0;
  st.className = 'bd'; st.innerHTML = `<div class="say"><span>${ART.guli('smile')}</span><div><p aria-live="polite">כמה גולות יש בכל השקיות? יש כאן שני סוגים של שקיות. קודם ספרי כמה שקיות אדומות יש, וכמה גולות בכל אחת.</p>${EAR}</div></div><div class="wide ui"></div><div class="acts"></div>`;
  const say = (m, h) => { $('.say>span', st).innerHTML = ART.guli(m); $('.say p', st).innerHTML = h; };
  bagsUI($('.ui', st), b, vals, (full, sl) => {
    if (!full) return;
    const mk = bagsMarks(b, vals); mk.forEach((g, i) => sl[i].classList.add(g ? 'good' : 'bad'));
    if (mk.every(Boolean)) { say('yay', `${M.pick(YAY)} יש ${b.total} גולות בסך הכול. הרווחת גולה!`); earn(); noPad($('.pad', st)); $('.ask', st).onclick = null; return bagsNext($('.acts', st)); }
    oops(); tries++;
    const g2 = b.p > 1 ? `${b.p} שקיות ובכל אחת ${b.m}` : `עוד שקית אחת עם ${b.m}`;
    say('think', tries > 2 ? `ביחד: ${eq(`${bagsText(b)} = ${b.total}`)}. לחצי על המשבצות הוורודות ותקני.`
      : !mk[0] ? 'הסתכלי על הגולות האדומות: כמה שקיות כאלה יש? וכמה גולות יש בשקית אחת?'
      : !mk[2] ? `החלק הראשון נכון! ועכשיו הגולות הכחולות: יש ${g2}.`
      : `התרגיל נכון! נשאר לחשב: קודם את הכפל, ${eq(`${b.n} × ${b.k} = ${b.n * b.k}`)}${b.p > 1 ? ` וגם ${eq(`${b.p} × ${b.m} = ${b.p * b.m}`)}` : ''}, ואז לחבר.`);
  });
}

// ---------- בעיות מילוליות ----------
const VANC = [['#ee3f73', '#b81d50'], ['#ff9d1c', '#c96100'], ['#8b54d6', '#5f2fa3'], ['#1b95d1', '#0d5f97'], ['#ffc52e', '#d98b00']];
const vans = (s, picked) => `<div class="vans">${s.opts.map((o, i) => `<button type="button" class="van${picked === i ? ' sel' : ''}" data-n="${i}">${ART.van(...VANC[i])}${eq(o.expr)}</button>`).join('')}</div>`;
function story() {
  bar('בעיות מילוליות'); const s = M.story(), st = page();
  st.className = 'bd'; st.innerHTML = `<div class="say wide"><span>${ART.guli('smile')}</span><div><p>${s.text}</p>${EAR}</div></div><p class="card wide" id="ask1" aria-live="polite">איזו משאית מובילה את התרגיל שמתאים לסיפור?</p><div class="wide">${vans(s)}</div>`;
  $('.vans', st).onclick = e => {
    const b = e.target.closest('.van'); if (!b) return; const o = s.opts[+b.dataset.n];
    if (!o.ok) { oops(); b.classList.add('no', 'shake'); $('#ask1').innerHTML = `${o.tell} זה לא מה שקרה בסיפור. קראי שוב ונסי משאית אחרת.`; $('#ask1').scrollIntoView({ block: 'nearest' }); return; }
    clink(); const p = page(`<p class="card" style="margin-bottom:16px">${s.text}</p>`);
    board(p, { src: s.expr, intro: `זאת המשאית הנכונה! ${o.tell} עכשיו פותרים: לחצי על הפעולה הראשונה.`, done: a => { $('.say p', p).innerHTML = `${M.pick(YAY)} ${s.end} הרווחת גולה!`; btn(a, 'סיפור חדש', story); } });
    scrollTo(0, 0);
  };
}

// ---------- התרגילים מהדף, או כל תרגיל ----------
const SHEET = ['33 + 19 + 7 + 1', '9 × 2 × 5', '12 : 3 × 4', '35 − 10 + 5', '44 − 11 − 1', '20 : (2 × 5)', '3 × 5 + 5 × 2', '(68 + 12) : (2 × 4)', '17 − 7 × 2', '16 : (16 − 12) : 4'];
function sheet() {
  bar('התרגילים מהדף'); let s = '17 − 7 × 2', fresh = true;
  const st = page(`<div class="chips">${SHEET.map(x => `<button type="button" data-s="${x}">${eq(x)}</button>`).join('')}</div>`);
  st.innerHTML = `<div class="bd"><div class="say"><span>${ART.guli('smile')}</span><div><p aria-live="polite">בחרי תרגיל מלמעלה, או כתבי תרגיל משלך.</p>${EAR}</div></div><div class="wide"><div class="tray"><div class="felt" style="min-height:0;padding-block:18px"><div class="show"></div></div></div><div class="pad"></div><div class="acts"></div></div></div>`;
  const nice = () => s.replace(/\s/g, '').replace(/([+−×:])/g, ' $1 '), show = () => $('.show', st).textContent = nice();
  $('.chips').onclick = e => { const b = e.target.closest('button'); if (b) { s = b.dataset.s; fresh = true; show(); } };
  const go = demo => {
    const say = t => { oops(); $('.say>span', st).innerHTML = ART.guli('think'); $('.say p', st).textContent = t; };
    const t = M.parse(s); if (!t || t.length < 3) return say('התרגיל עוד לא שלם. בדקי שיש מספר אחרי כל פעולה, ושכל סוגר נפתח וגם נסגר.');
    if (!M.clean(s)) return say('בתרגיל הזה יוצא באמצע מספר לא שלם או קטן מאפס. נסי מספרים אחרים.');
    const src = M.str(t), p = page();
    board(p, { src, demo, done: a => { demo ? btn(a, 'עכשיו אני', () => { s = src; go(false); }) : btn(a, 'תרגיל אחר', sheet); if (demo) btn(a, 'תרגיל אחר', sheet, 1); } });
  };
  pad($('.pad', st), k => { if (k === 'ok') return go(false); s = s.replace(/\s/g, ''); if (k === 'del') s = s.slice(0, -1); else { if (fresh && /[\d(]/.test(k)) s = ''; if (s.length < 17) s += k; } fresh = false; show(); }, ['+', '−', '×', ':', '(', ')']);
  show(); const a = $('.acts', st); btn(a, 'אני פותרת', () => go(false)); btn(a, 'להראות לי איך', () => go(true), 1); document.activeElement?.blur();
}

// ---------- מבחן ----------
function newTest() {
  const e = (t, f) => { const src = M.make(t, f); return { kind: 'expr', src, topic: t, ans: '' }; }, sm = k => ({ kind: 'expr', src: M.smart(k), topic: 'smart', ans: '' });
  const bg = one => { let b; do b = M.bags(); while ((b.p === 1) !== one); return { kind: 'bags', b, topic: 'bags', vals: Array(one ? 4 : 5).fill('') }; };
  const used = [], sy = () => { const s = M.story(used); used.push(s.f); return { kind: 'story', s, topic: 'story', pick: null, ans: '' }; };
  return { at: 0, over: false, qs: [bg(true), bg(false), sm('+'), sm('×'), e('ltr', 'A : b × c'), e('ltr', 'A − B + C'), e('ltr', 'A − B − C'), e('paren', 'A : (b × c)'), e('mul', 'a × b + c × d'), e('paren', '(A + B) : (c × d)'), e('mul', 'A − b × c'), e('paren', 'A : (B − C) : d'), sy(), sy(), sy()] };
}
const right = q => (q.kind === 'expr' ? +q.ans === M.value(q.src) && q.ans !== '' : q.kind === 'bags' ? bagsMarks(q.b, q.vals).every(Boolean) : !!q.s.opts[q.pick]?.ok && q.ans !== '' && +q.ans === q.s.total);
function test() {
  if (!S.test) { S.test = newTest(); save(); }
  const T = S.test; bar(T.over ? 'התוצאה שלך' : 'מבחן לדוגמה'); if (T.over) return result(T);
  const q = T.qs[T.at], n = T.qs.length, last = T.at === n - 1;
  const st = page(`<div class="prog" role="img" aria-label="שאלה ${T.at + 1} מתוך ${n}">${T.qs.map((_, i) => `<i class="${i === T.at ? 'on' : i < T.at ? 'done' : ''}"></i>`).join('')}</div>`);
  const head = { expr: q.topic === 'smart' ? 'פתרי בדרך הנוחה לך.' : 'פתרי את התרגיל. מותר לחשב במחברת.', bags: 'כמה גולות יש בכל השקיות? כתבי תרגיל מתאים ופתרי אותו.', story: q.s?.text }[q.kind];
  st.innerHTML = `<div class="card" style="margin-bottom:16px;display:flex;gap:10px" id="q"><p style="flex:1"><b>שאלה ${T.at + 1}.</b> ${head}</p></div><div class="ui"></div><div class="acts"></div>`;
  const ui = $('.ui', st), move = d => { save(); if (d > 0 && last) return finishTest(); T.at += d; save(); test(); scrollTo(0, 0); };
  const answer = (host, pre) => { host.insertAdjacentHTML('beforeend', `${pre}<div class="pad"></div>`); const bx = $('.box', host); bx.textContent = q.ans; pad($('.pad', host), k => { if (k === 'ok') return q.ans !== '' && move(1); q.ans = type(q.ans, k); bx.textContent = q.ans; save(); }); };
  if (q.kind === 'expr') answer(ui, `<div class="tray"><div class="felt">${rowHTML(q.src)}<div class="ask"><span>=</span><span class="box"></span></div></div></div>`);
  else if (q.kind === 'bags') bagsUI(ui, q.b, q.vals, full => { save(); if (full) move(1); });
  else {
    ui.innerHTML = vans(q.s, q.pick) + '<div class="low" style="margin-top:16px"></div>'; const low = $('.low', ui);
    const solve = () => { low.innerHTML = ''; answer(low, `<div class="tray"><div class="felt" style="min-height:0;padding-block:14px"><div class="ask"><span>${q.s.opts[q.pick].expr} =</span><span class="box"></span></div></div></div>`); };
    $('.vans', ui).onclick = e => { const b = e.target.closest('.van'); if (!b) return; if (q.pick !== +b.dataset.n) q.ans = ''; q.pick = +b.dataset.n; save(); clink(); $$('.van', ui).forEach(x => x.classList.toggle('sel', x === b)); solve(); low.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
    if (q.pick !== null) solve();
  }
  btn($('.acts', st), last ? 'סיימתי את המבחן' : 'לשאלה הבאה', () => move(1), 1); if (T.at) btn($('.acts', st), 'לשאלה הקודמת', () => move(-1), 1);
  document.activeElement?.blur();
}
function finishTest() {
  const T = S.test, blank = T.qs.findIndex(q => (q.kind === 'bags' ? q.vals.includes('') : q.ans === ''));
  if (blank >= 0 && !T.warned) { T.warned = true; T.at = blank; save(); test(); $('#q p').insertAdjacentHTML('afterbegin', '<b style="color:#b81d50">השאלה הזאת עוד ריקה. אפשר לענות עליה, או ללחוץ שוב על סיום בשאלה האחרונה.</b><br>'); return scrollTo(0, 0); }
  T.over = true; T.score = Math.round(T.qs.filter(right).length / T.qs.length * 100); S.best = Math.max(S.best, T.score); S.got += T.qs.filter(right).length; save(); cheer(); test(); scrollTo(0, 0);
}
const SLIP = { paren: 'נראה שהסוגריים נשכחו. קודם פותרים את מה שבתוכם.', mul: 'נראה שהלכת לפי הסדר, אבל כפל וחילוק קודמים.', ltr: 'נראה שהתחלת מהצד הימני. כשהפעולות שוות בכוח מתחילים משמאל.', calc: 'היית ממש קרובה! כנראה טעות קטנה בחישוב.' };
function result(T) {
  const ok = T.qs.filter(right).length, bad = {}; T.qs.forEach(q => { if (!right(q)) bad[q.topic] = (bad[q.topic] || 0) + 1; });
  const weak = Object.entries(bad).sort((a, b) => b[1] - a[1])[0]?.[0], names = { ...TOPICS, bags: 'שקיות גולות', story: 'בעיות מילוליות' };
  const st = page();
  st.innerHTML = `<div class="score"><b>${T.score}</b><p>${ok} תשובות נכונות מתוך ${T.qs.length}.<br>${weak ? `הכי כדאי לתרגל עכשיו: ${names[weak]}.` : 'הכול נכון. את מוכנה למבחן!'}</p>${ART.guli(T.score > 59 ? 'yay' : 'smile')}</div><div class="acts" style="margin-top:26px"></div>
    <ul class="res">${T.qs.map((q, i) => {
      const r = right(q), src = q.kind === 'expr' ? q.src : q.kind === 'bags' ? bagsText(q.b) : q.s.expr, val = q.kind === 'expr' ? M.value(src) : q.kind === 'bags' ? q.b.total : q.s.total;
      let t = '';
      if (!r) {
        const blank = q.kind === 'bags' ? q.vals.includes('') : q.ans === '';
        t = blank ? 'לא ענית על השאלה הזאת.' : q.kind === 'expr' ? `ענית ${q.ans}. ${SLIP[M.diagnose(src, +q.ans)] || 'בואי נראה איך פותרים.'}` : q.kind === 'bags' ? `כתבת ${eq(q.vals.map((v, k) => v + (bagsForm(q.b)[k] ? ` ${bagsForm(q.b)[k]} ` : '')).join(''))}.` : q.s.opts[q.pick].ok ? `התרגיל שבחרת נכון, אבל ענית ${q.ans}.` : `בחרת ${eq(q.s.opts[q.pick].expr)}. ${q.s.opts[q.pick].tell}`;
        if (q.kind === 'story') t = q.s.text + '<br>' + t;
      }
      return `<li><svg viewBox="0 0 32 32" role="img" aria-label="${r ? 'נכון' : 'לא נכון'}"><circle cx="16" cy="16" r="16" fill="${r ? '#1d9a63' : '#ee3f73'}"/><path d="${r ? 'M8 17l6 6L24 10' : 'M10 10l12 12M22 10L10 22'}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div>${eq(`${src} = ${val}`)}${t ? `<p>${t}</p>` : ''}</div>${r ? '' : `<button type="button" data-n="${i}" data-s="${src}">איך פותרים?</button>`}</li>`;
    }).join('')}</ul>`;
  $('.res', st).onclick = e => { const b = e.target.closest('button[data-s]'); if (!b) return; $$('.res .bd', st).forEach(x => x.remove()); const h = el('div', ''); b.parentNode.append(h); board(h, { src: b.dataset.s, demo: true }); };
  const a = $('.acts', st);
  if (weak) btn(a, `לתרגל ${names[weak]}`, () => { if (TOPICS[weak]) topic = weak; location.hash = TOPICS[weak] ? 'practice' : weak; });
  btn(a, 'מבחן חדש', () => { S.test = newTest(); save(); test(); scrollTo(0, 0); }, 1);
}

// ---------- ניווט ----------
const VIEWS = { home, learn, practice, bags, story, sheet, test };
function route() { const v = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'home'; document.body.className = v; findVoice(); VIEWS[v](); scrollTo(0, 0); }
addEventListener('hashchange', route); route();
}
