// מנוע החשבון: פירוק תרגיל, כללי הסדר, הסברים ויצירת תרגילים. בלי תלות במסך.
const M = (() => {
  let uid = 0;
  const num = v => ({ id: ++uid, t: 'n', v }), OPS = '+−×:';
  const prec = o => (o === '×' || o === ':' ? 2 : 1);
  const calc = (a, o, b) => (o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b);

  function parse(s) {
    if (/\d\s+\d/.test(s)) return null;
    const src = s.replace(/[-–]/g, '−').replace(/[*xX]/g, '×').replace(/[/÷]/g, ':').replace(/\s/g, '');
    const parts = src.match(/\d+|[+−×:()]/g) || [];
    if (parts.join('') !== src || !parts.length) return null;
    let depth = 0, wantNum = true;
    const out = [];
    for (const p of parts) {
      if (/\d/.test(p)) { if (!wantNum) return null; out.push(num(+p)); wantNum = false; }
      else if (p === '(') { if (!wantNum) return null; depth++; out.push({ id: ++uid, t: '(' }); }
      else if (p === ')') { if (wantNum || !depth) return null; depth--; out.push({ id: ++uid, t: ')' }); }
      else { if (wantNum) return null; out.push({ id: ++uid, t: 'o', v: p }); wantNum = true; }
    }
    return depth || wantNum ? null : strip(out);
  }
  // סוגריים סביב מספר בודד כבר לא נחוצים
  function strip(ts) {
    for (let i = 0; i + 2 < ts.length; i++)
      if (ts[i].t === '(' && ts[i + 1].t === 'n' && ts[i + 2].t === ')') return strip([...ts.slice(0, i), ts[i + 1], ...ts.slice(i + 3)]);
    return ts;
  }
  const str = ts => ts.map(t => (t.t === 'n' || t.t === 'o' ? t.v : t.t)).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
  const ops = ts => ts.flatMap((t, i) => (t.t === 'o' ? [i] : []));

  // הקבוצה הפנימית ביותר שבה נמצאת כל פעולה
  function groups(ts) {
    const stack = [{ depth: 0, ops: [] }], all = [stack[0]];
    ts.forEach((t, i) => {
      if (t.t === '(') { const g = { depth: stack.length, ops: [], inner: false }; stack.at(-1).inner = true; stack.push(g); all.push(g); }
      else if (t.t === ')') stack.pop();
      else if (t.t === 'o') stack.at(-1).ops.push(i);
    });
    return all;
  }
  // כל הפעולות שמותר לעשות עכשיו לפי הכללים, והסיבה
  function allowed(ts) {
    const gs = groups(ts), hasParen = gs.length > 1, res = [];
    for (const g of gs) {
      if (g.inner || !g.ops.length || (hasParen && !g.depth)) continue;
      const top = Math.max(...g.ops.map(i => prec(ts[i].v)));
      const mixed = g.ops.some(i => prec(ts[i].v) !== top);
      for (const i of g.ops) {
        if (prec(ts[i].v) !== top) continue;
        // תיקו: משמאל לימין. אבל בחיבור בלבד או בכפל בלבד הסדר לא משנה
        let ok = true, tie = false;
        for (let k = g.ops.indexOf(i) - 1; k >= 0 && prec(ts[g.ops[k]].v) === top; k--) {
          tie = true;
          if (ts[g.ops[k]].v !== ts[i].v || '−:'.includes(ts[i].v)) ok = false;
        }
        const nx = g.ops[g.ops.indexOf(i) + 1];
        if (nx && prec(ts[nx].v) === top) tie = true;
        if (ok) res.push({ i, why: g.depth ? 'paren' : mixed ? 'mul' : tie ? 'ltr' : 'last', inner: g.depth && g.ops.length > 1 ? (mixed ? 'mul' : 'ltr') : null, top });
      }
    }
    return res;
  }
  function whyNot(ts, i) {
    const gs = groups(ts), g = gs.find(g => g.ops.includes(i));
    if (gs.length > 1 && (g.inner || !g.depth)) return 'paren';
    if (g.ops.some(k => prec(ts[k].v) > prec(ts[i].v))) return 'mul';
    return 'ltr';
  }
  function reduce(ts, i) {
    const a = ts[i - 1].v, b = ts[i + 1].v, o = ts[i].v, n = num(calc(a, o, b));
    return { ts: strip([...ts.slice(0, i - 1), n, ...ts.slice(i + 2)]), a, b, o, r: n.v, id: n.id };
  }
  function steps(s) {
    let ts = typeof s === 'string' ? parse(s) : s; const out = [];
    while (ts.length > 1) { const w = allowed(ts)[0], x = reduce(ts, w.i); out.push({ ...x, ...w, before: ts }); ts = x.ts; }
    return out;
  }
  const value = s => { const st = steps(s); return st.length ? st.at(-1).r : parse(s)[0].v; };
  const clean = s => steps(s).every(x => Number.isInteger(x.r) && x.r >= 0 && !(x.o === ':' && !x.b));

  // תרגיל שמתאים לכיתה ג׳: בלי שליליים, בלי שארית, לוח הכפל עד 10
  const fits = s => steps(s).every(x => Number.isInteger(x.r) && x.r > 0 && x.r <= 100 &&
    (x.o !== '×' || (x.b > 1 && x.a > 1 && x.a <= 10 && x.b <= 10)) && (x.o !== ':' || (x.b > 1 && x.b <= 10 && x.r <= 10)));

  // איך הגיעה לתשובה שגויה?
  function flat(s, rtl) { // לפי סדר הכתיבה בלבד
    const p = parse(s).filter(t => t.t === 'n' || t.t === 'o').map(t => t.v);
    if (rtl) { let r = p.at(-1); for (let i = p.length - 2; i > 0; i -= 2) r = calc(p[i - 1], p[i], r); return r; }
    let r = p[0]; for (let i = 1; i < p.length; i += 2) r = calc(r, p[i], p[i + 1]); return r;
  }
  function diagnose(s, ans) {
    const noP = s.replace(/[()]/g, ''), has = s !== noP;
    if (has && ans === value(noP)) return 'paren';
    if (ans === flat(s)) return has ? 'paren' : 'mul';
    if (!has && ans === flat(s, true)) return 'ltr';
    return Math.abs(ans - value(s)) <= 2 || Math.abs(ans - value(s)) === 10 ? 'calc' : null;
  }

  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[R(0, a.length - 1)];
  const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // אות גדולה: מספר עד 90. אות קטנה: 2 עד 10
  const FORMS = {
    paren: ['A : (b × c)', '(A + B) : c', 'A − (B + C)', 'a × (B − C)', '(A + B) : (c × d)', 'A : (B − C) : d', 'A − (B − C)', '(A − B) × c'],
    mul: ['A − b × c', 'A + b × c', 'a × b + c × d', 'A + B : c', 'A − B : c', 'a × b − C', 'a × b − c × d'],
    ltr: ['A − B + C', 'A − B − C', 'A : b × c', 'a × b : c', 'A : b : c'],
  };
  let last = '';
  function make(topic, form) {
    if (topic === 'mix') topic = pick(['paren', 'mul', 'ltr']);
    for (let n = 0; ; n++) {
      const f = form || pick(FORMS[topic]);
      for (let k = 0; k < 3000; k++) {
        const s = f.replace(/[A-D]/g, () => R(3, 90)).replace(/[a-d]/g, () => R(2, 10));
        if (s === last || !fits(s)) continue;
        // עדיף תרגיל שבו הסדר משנה את התוצאה. ב-a × b : c זה אף פעם לא קורה, לכן אחרי סבב אחד מוותרים
        if (n || flat(s, topic === 'ltr') !== value(s)) { last = s; return s; }
      }
    }
  }
  function smart(kind = pick('++×')) {
    if (kind === '×') return shuffle([2, 5, R(3, 9)]).join(' × ');
    const u = R(1, 9); let v; do v = R(1, 9); while (v === u || v === 10 - u);
    const a = R(1, 4) * 10 + u, b = 10 - u, c = R(1, 3) * 10 + v, d = 10 - v;
    let l; do l = shuffle([a, b, c, d]); while ((l[0] + l[1]) % 10 === 0);
    return l.join(' + ');
  }
  function bags() {
    let n = R(2, 4), k = R(2, 6), p = pick([1, 1, 2, 3]), m;
    if (n + p > 6) p = 1;
    do m = R(p > 1 ? 2 : 1, 6); while (m === k);
    return { n, k, p, m, total: n * k + p * m };
  }

  const STORIES = [
    { f: 'A-B+C', n: () => [R(30, 60), R(12, 25), R(3, 11)], t: (a, b, c) => `על המדף בספרייה היו ${a} ספרים. הילדים לקחו ${b} ספרים, ואחר כך החזירו ${c} ספרים. כמה ספרים יש עכשיו על המדף?`, e: r => `יש על המדף ${r} ספרים.` },
    { f: 'A-B+C', n: () => [R(28, 50), R(12, 25), R(3, 11)], t: (a, b, c) => `ברכבת נסעו ${a} נוסעים. בתחנה ירדו ${b} נוסעים ועלו ${c} נוסעים. כמה נוסעים יש עכשיו ברכבת?`, e: r => `יש ברכבת ${r} נוסעים.` },
    { f: 'A+B+C', n: () => [R(20, 45), R(12, 25), R(3, 11)], t: (a, b, c) => `נועה קנתה ספר ב-${a} שקלים, חולצה ב-${b} שקלים ועט ב-${c} שקלים. כמה שקלים שילמה נועה?`, e: r => `נועה שילמה ${r} שקלים.` },
    { f: 'A-(B+C)', n: () => [R(40, 70), R(12, 25), R(3, 11)], t: (a, b, c) => `בקופסה היו ${a} מדבקות. איתי לקח ${b} מדבקות, ומאיה לקחה ${c} מדבקות. כמה מדבקות נשארו בקופסה?`, e: r => `נשארו בקופסה ${r} מדבקות.` },
    { f: 'A-(B+C)', n: () => [R(40, 70), R(12, 25), R(3, 11)], t: (a, b, c) => `בצנצנת היו ${a} גולות. ${b} גולות התגלגלו מתחת לספה, ו-${c} גולות התגלגלו מתחת לארון. כמה גולות נשארו בצנצנת?`, e: r => `נשארו בצנצנת ${r} גולות.` },
    { f: 'A-B*C', n: () => [R(50, 90), R(2, 6), R(4, 8)], t: (a, b, c) => `לתמר היו ${a} שקלים. היא קנתה ${b} מחברות, וכל מחברת עלתה ${c} שקלים. כמה שקלים נשארו לתמר?`, e: r => `נשארו לתמר ${r} שקלים.` },
    { f: 'A+B*C', n: () => [R(7, 25), R(2, 6), R(3, 8)], t: (a, b, c) => `על השולחן יש ${a} עוגיות, ולידן עוד ${b} צלחות. בכל צלחת יש ${c} עוגיות. כמה עוגיות יש בסך הכול?`, e: r => `יש ${r} עוגיות בסך הכול.` },
    { f: '(A+B)*C', n: () => [R(2, 5), R(2, 5), R(3, 6)], t: (a, b, c) => `בכל שקית יש ${a} גולות כחולות ו-${b} גולות אדומות. כמה גולות יש ב-${c} שקיות?`, e: r => `יש ${r} גולות בסך הכול.` },
    { f: '(A+B):C', n: () => { const c = R(2, 6), t = c * R(5, 10), b = R(3, Math.floor(t / 2) - 1); return [t - b, b, c]; }, t: (a, b, c) => `לדניאל היו ${a} בולים, וסבא נתן לו עוד ${b} בולים. דניאל חילק את כל הבולים שווה בשווה ל-${c} אלבומים. כמה בולים יש בכל אלבום?`, e: r => `יש ${r} בולים בכל אלבום.` },
  ];
  const TELL = {
    'A-C+B': (a, b, c) => `כאן מתחילים מ-${a}, מורידים ${c} ומוסיפים ${b}.`,
    'A-B+C': (a, b, c) => `כאן מתחילים מ-${a}, מורידים ${b} ואחר כך מוסיפים ${c}.`,
    'A-(B+C)': (a, b, c) => `כאן מורידים מ-${a} גם את ${b} וגם את ${c}.`,
    'A+(B-C)': (a, b, c) => `כאן מוסיפים ל-${a} את מה שנשאר מ-${b} אחרי שמורידים ${c}.`,
    'A+B+C': () => 'כאן רק מחברים את שלושת המספרים.',
    'A-B*C': (a, b, c) => `כאן מורידים מ-${a} את ${b} פעמים ${c}.`,
    'A+B*C': (a, b, c) => `כאן מוסיפים ל-${a} את ${b} פעמים ${c}.`,
    '(A-B)*C': (a, b, c) => `כאן מורידים ${b} מ-${a}, ואת מה שנשאר לוקחים ${c} פעמים.`,
    '(A+B)*C': (a, b, c) => `כאן מחברים את ${a} ואת ${b}, ולוקחים את הסכום ${c} פעמים.`,
    'A*B+C': (a, b, c) => `כאן לוקחים ${a} פעמים ${b} ומוסיפים ${c}.`,
    '(A+B):C': (a, b, c) => `כאן מחברים את ${a} ואת ${b}, ואת הסכום מחלקים ל-${c}.`,
    'A+B:C': (a, b, c) => `כאן מחלקים ל-${c} רק את ${b}, ולא את הכול.`,
    '(A-B):C': (a, b, c) => `כאן מורידים ${b} מ-${a}, ואז מחלקים ל-${c}.`,
  };
  const POOL = f => f.includes('*') ? (f === '(A+B)*C' ? ['(A+B)*C', 'A+B*C', 'A*B+C', 'A+B+C'] : ['A-B*C', '(A-B)*C', 'A+B*C', '(A+B)*C'])
    : f.includes(':') ? ['(A+B):C', 'A+B:C', '(A-B):C', 'A+B+C'] : ['A-C+B', 'A-(B+C)', 'A-B+C', 'A+(B-C)', 'A+B+C'];
  const fill = (f, v) => f.replace(/[ABC]/g, c => v['ABC'.indexOf(c)]).replace(/-/g, '−').replace(/\*/g, '×').replace(/([+−×:])/g, ' $1 ');
  let lastStory;
  function story(avoid = []) {
    let s; do s = pick(STORIES); while (s === lastStory || avoid.includes(s.f)); lastStory = s;
    // רק תרגיל אחד מבין האפשרויות יכול לתת את התשובה הנכונה
    let v; do v = s.n(); while (POOL(s.f).filter(f => value(fill(f, v)) === value(fill(s.f, v))).length > 1);
    const expr = fill(s.f, v);
    return { f: s.f, text: s.t(...v), expr, total: value(expr), end: s.e(value(expr)), opts: shuffle(POOL(s.f)).map(f => ({ expr: fill(f, v), ok: f === s.f, tell: TELL[f](...v) })) };
  }
  return { parse, str, ops, allowed, whyNot, reduce, steps, value, clean, fits, diagnose, make, smart, bags, story, calc, prec, R, pick, shuffle, FORMS, STORIES, OPS };
})();
if (typeof module !== 'undefined') module.exports = M;
