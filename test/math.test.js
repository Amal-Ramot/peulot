// הרצה: node test/math.test.js   (או חלק אחד: forms / stories / rules)
const M = require('../math.js'), assert = require('assert');
const part = process.argv[2], run = (n, f) => { if (!part || part === n) f(); };
const js = s => eval(s.replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/'));
const sheet = { '33+19+7+1': 60, '9×2×5': 90, '12:3×4': 16, '35−10+5': 30, '44−11−1': 32, '20:(2×5)': 2, '3×5+5×2': 25, '(68+12):(2×4)': 10, '17−7×2': 3, '16:(16−12):4': 1 };
for (const [s, v] of Object.entries(sheet)) assert.equal(M.value(s), v, s);
// כל מסלול שהממשק מרשה חייב להגיע לאותה תוצאה
const walk = (ts, v) => { if (ts.length === 1) return assert.equal(ts[0].v, v); const a = M.allowed(ts); assert(a.length); a.forEach(x => walk(M.reduce(ts, x.i).ts, v)); };
run('forms', () => {
for (const [t, fs] of Object.entries(M.FORMS)) for (const f of fs) for (let i = 0; i < 60; i++) {
  const s = M.make(t, f); assert.equal(M.value(s), js(s), s); assert(M.fits(s), s); walk(M.parse(s), js(s));
}
});
run('stories', () => {
Object.keys(sheet).forEach(s => walk(M.parse(s), sheet[s]));
for (let i = 0; i < 3000; i++) {
  const s = M.smart(); assert.equal(M.value(s), js(s));
  const q = M.story(); assert.equal(q.total, js(q.expr)); assert(Number.isInteger(q.total) && q.total > 0, q.expr); assert(M.clean(q.expr));
  assert.equal(q.opts.filter(o => o.ok).length, 1); assert.equal(q.opts.filter(o => js(o.expr) === q.total).length, 1, JSON.stringify(q));
  const b = M.bags(); assert(b.n + b.p <= 6);
}
});
run('rules', () => {
const why = (s, i) => { const t = M.parse(s); return M.whyNot(t, M.ops(t)[i]); };
assert.equal(why('17−7×2', 0), 'mul'); assert.equal(why('35−10+5', 1), 'ltr'); assert.equal(why('20:(2×5)', 0), 'paren');
assert.equal(M.diagnose('17−7×2', 20), 'mul'); assert.equal(M.diagnose('35−10+5', 20), 'ltr'); assert.equal(M.diagnose('20:(2×5)', 50), 'paren');
for (const bad of ['', '3+', '(3+2', '3 4', '3++4', ')3(', '3(4)', '()', 'a']) assert.equal(M.parse(bad), null, bad);
});
console.log('ok', part || 'all');
