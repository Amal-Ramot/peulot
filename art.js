// כל הציורים: SVG בלבד, אור מגיע תמיד משמאל למעלה
const ART = (() => {
  const HUES = ['#ee3f73', '#ff9d1c', '#16a6d9', '#8b54d6', '#25b07a', '#f2603c'];
  let n = 0;
  const ball = (x, y, r, c, extra = '') => `<g transform="translate(${x} ${y}) scale(${r / 20})" ${extra}>
    <circle r="20" fill="${c}"/><path d="M-19 5C-8-13 9-14 18-8 14 6-2 15-19 5Z" fill="#fff" opacity=".55"/><path d="M-13 15C2 17 15 8 19-5A20 20 0 0 1-13 15Z" fill="#0b2b45" opacity=".28"/><ellipse cx="-7" cy="-10" rx="6" ry="4" transform="rotate(-35 -7 -10)" fill="#fff" opacity=".95"/></g>`;
  const hue = i => HUES[i % HUES.length];

  // גולי, הגולה שמלווה את המשחק
  function guli(mood = 'smile') {
    const id = 'g' + ++n;
    const mouth = { smile: '<path d="M44 73q16 14 32 0" fill="none" stroke="#17324d" stroke-width="4.5" stroke-linecap="round"/>', think: '<path d="M50 78q9-6 19 0" fill="none" stroke="#17324d" stroke-width="4.5" stroke-linecap="round"/>', yay: '<path d="M41 69h38q-2 24-19 24T41 69Z" fill="#17324d"/><path d="M50 87q10-9 20 0-10 9-20 0Z" fill="#ff7c9c"/>' }[mood];
    const eye = x => mood === 'yay' ? `<path d="M${x - 9} 55q9-14 18 0" fill="none" stroke="#17324d" stroke-width="5" stroke-linecap="round"/>`
      : `<ellipse cx="${x}" cy="52" rx="10" ry="12" fill="#fff"/><circle cx="${x + (mood === 'think' ? 3 : 1)}" cy="${mood === 'think' ? 47 : 54}" r="6" fill="#17324d"/><circle cx="${x - 1}" cy="${mood === 'think' ? 45 : 51}" r="2.2" fill="#fff"/>`;
    return `<svg class="guli ${mood}" viewBox="0 0 120 128" aria-hidden="true"><defs><radialGradient id="${id}" cx=".35" cy=".28" r=".85"><stop stop-color="#ffd35c"/><stop offset=".6" stop-color="#ffae1f"/><stop offset="1" stop-color="#e87a10"/></radialGradient></defs>
      <ellipse cx="62" cy="120" rx="38" ry="6" fill="#0b2b45" opacity=".22"/><circle cx="60" cy="62" r="54" fill="url(#${id})"/>
      <path d="M8 74C20 26 62 4 98 24 70 26 38 44 8 74Z" fill="#ee3f73"/><path d="M112 74C100 104 66 118 38 111 70 108 96 96 112 74Z" fill="#ee3f73"/>
      <ellipse cx="34" cy="25" rx="14" ry="8" transform="rotate(-38 34 25)" fill="#fff" opacity=".9"/>${eye(42)}${eye(78)}<circle cx="29" cy="70" r="6" fill="#ff7c5c" opacity=".7"/><circle cx="91" cy="70" r="6" fill="#ff7c5c" opacity=".7"/>${mouth}</svg>`;
  }

  const SPOTS = { 1: [[0, 0]], 2: [[-15, 3], [15, -3]], 3: [[0, -15], [-16, 11], [16, 11]], 4: [[-15, -14], [15, -14], [-15, 14], [15, 14]], 5: [[-15, -15], [15, -15], [-27, 12], [0, 12], [27, 12]], 6: [[-27, -13], [0, -13], [27, -13], [-27, 14], [0, 14], [27, 14]] };
  const bag = (k, c = 0) => `<svg class="bag" viewBox="0 0 130 140" role="img" aria-label="שקית עם ${k} גולות">
    <ellipse cx="66" cy="132" rx="52" ry="6" fill="#0b2b45" opacity=".18"/><path d="M38 12Q50 20 65 12 80 20 92 12L82 38H48Z" fill="#fff3d9"/><path d="M65 12Q80 20 92 12L82 38H68Z" fill="#efd6a4"/>
    <path d="M48 38C20 58 4 92 10 122 40 134 92 134 120 122 126 92 110 58 82 38Z" fill="#fff3d9"/><path d="M82 38C110 58 126 92 120 122 108 127 92 130 76 131 106 104 104 66 72 38Z" fill="#efd6a4"/>
    <path d="M43 38q22 9 44 0" stroke="#ee3f73" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M65 43l-9 16M65 43l11 14" stroke="#ee3f73" stroke-width="5" stroke-linecap="round"/>${SPOTS[k].map(([x, y]) => ball(65 + x, 94 + y, 12.5, hue(c))).join('')}</svg>`;

  const van = (body, dark) => `<svg viewBox="0 0 300 130" preserveAspectRatio="none" aria-hidden="true"><path d="M14 8H228Q240 8 250 26L284 66Q292 74 292 88V104H8V14Q8 8 14 8Z" fill="${body}"/><path d="M8 88H292V104H8Z" fill="${dark}"/><path d="M234 20Q242 22 250 36L270 62H234Z" fill="#dff6fb"/><path d="M234 20Q242 22 246 30L234 56Z" fill="#fff"/><rect x="280" y="76" width="12" height="10" rx="4" fill="#ffe27a"/>
    <g>${[62, 238].map(x => `<circle cx="${x}" cy="106" r="20" fill="#17324d"/><circle cx="${x}" cy="106" r="9" fill="#d9e4ea"/><circle cx="${x - 3}" cy="103" r="3" fill="#fff"/>`).join('')}</g></svg>`;

  const tree = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0L-3-50H4L6 0Z" fill="#8a4b22"/><circle cy="-72" r="34" fill="${c}"/><path d="M20-100A34 34 0 0 1-22-46C4-46 24-66 20-100Z" fill="${d}"/><ellipse cx="-13" cy="-88" rx="9" ry="6" transform="rotate(-35 -13 -88)" fill="#fff" opacity=".45"/></g>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40Q-24 38-20 18-14 0 8 6 20-18 48-10 66-6 70 10 96 6 98 26 96 42 76 40Z" fill="#fff"/><path d="M0 40Q-24 38-20 22 20 36 98 24 98 42 76 40Z" fill="#cdeff0"/></g>`;

  const scenery = home => `<svg class="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#077583"/><stop offset=".75" stop-color="#5fcfc4"/></linearGradient></defs><rect width="1600" height="900" fill="url(#sky)"/>
    <circle cx="250" cy="190" r="190" fill="#fff" opacity=".07"/><circle cx="250" cy="190" r="130" fill="#fff" opacity=".1"/><circle cx="250" cy="190" r="76" fill="#ffd64f"/><path d="M302 134A76 76 0 0 1 196 244C254 246 306 200 302 134Z" fill="#ffb52b"/>
    ${home ? `<g class="clouds">${cloud(520, 110, 1.3)}${cloud(1330, 90, 1.7)}${cloud(980, 230, .9)}${cloud(60, 360, 1)}</g>` : ''}
    <path d="M0 640C200 520 380 560 560 620S980 520 1200 570 1480 540 1600 600V900H0Z" fill="#4cc3a9"/><path d="M0 720C240 620 420 700 700 690S1200 610 1600 700V900H0Z" fill="#22a583"/>
    ${tree(130, 690, .8, '#ff9d1c', '#e87a10')}${tree(210, 700, 1.1, '#ee3f73', '#c92459')}${home ? tree(950, 735, 1.15, '#ee3f73', '#c92459') + tree(1050, 725, .8, '#ffc52e', '#ee9d10') : tree(1290, 668, .9, '#ffc52e', '#ee9d10') + tree(1500, 690, 1.25, '#ee3f73', '#c92459') + tree(1400, 680, .7, '#ff9d1c', '#e87a10')}
    <path d="M0 800C300 730 640 800 900 785S1400 740 1600 790V900H0Z" fill="#0d8268"/></svg>`;

  // המסלול הוא הכלל עצמו: הגולה עוברת קודם בסוגריים, אחר כך בכפל וחילוק, ובסוף בחיבור וחיסור
  function run(got) {
    const plank = (x, y, a, c, d, no, name, signs) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-292" y="-26" width="584" height="66" rx="16" fill="${d}"/><rect x="-292" y="-32" width="584" height="62" rx="16" fill="${c}"/><rect x="-280" y="-28" width="560" height="6" rx="3" fill="#fff" opacity=".45"/>
      <circle cx="248" cy="1" r="22" fill="#fff"/><text x="248" y="12" class="no" fill="${d}">${no}</text><text x="70" y="12" class="nm">${name}</text>${signs.map((s, i) => `<g transform="translate(${-236 + i * 56} 1)"><circle r="23" fill="#fff"/><text y="${s === '×' ? 15 : 11}" class="sg${s === '×' ? ' x' : ''}" fill="${d}">${s}</text></g>`).join('')}</g>`;
    const path = 'M62 92L590 146C726 160 744 258 690 264L150 318C16 332 12 428 72 434L560 484C640 492 696 500 700 566';
    const show = Math.min(got, 24), jar = Array.from({ length: show }, (_, i) => { const row = Math.floor(i / 5), odd = row % 2; return ball(652 + (i % 5) * 24 + (odd ? 5 : -1), 640 - row * 21, 12, hue(i * 7 + row)); }).join('');
    return `<svg class="run" viewBox="0 0 800 690" role="img" aria-label="מסלול גולות בשלוש תחנות: קודם סוגריים, אחר כך כפל וחילוק, ובסוף חיבור וחיסור">
      <ellipse cx="400" cy="664" rx="390" ry="22" fill="#0b2b45" opacity=".2"/>
      ${[104, 350, 560].map((x, i) => `<path d="M${x} ${[60, 100, 120][i]}V664H${x + 24}V${[60, 100, 120][i]}Z" fill="#d98b45"/><path d="M${x + 15} ${[60, 100, 120][i]}V664H${x + 24}V${[60, 100, 120][i]}Z" fill="#a85f28"/>`).join('')}
      <path d="${path}" fill="none" stroke="#fff" stroke-width="46" opacity=".28" stroke-linecap="round" stroke-linejoin="round"/>
      ${plank(326, 172, 5.8, '#ee3f73', '#b81d50', 1, 'סוגריים', ['( )'])}${plank(420, 344, -5.7, '#ff9d1c', '#c96100', 2, 'כפל וחילוק', ['×', ':'])}${plank(316, 512, 5.8, '#1b95d1', '#0d5f97', 3, 'חיבור וחיסור', ['+', '−'])}
      ${[0, 1, 2, 3].map(i => `<g class="roll">${ball(0, 0, 22, hue(i * 5 + 1))}<animateMotion dur="11s" begin="${-i * 2.75 - .6}s" repeatCount="indefinite" path="${path}"/></g>`).join('')}
      <g transform="translate(44)"><path d="M584 548H730Q728 566 738 582V644Q738 664 718 664H596Q576 664 576 644V582Q586 566 584 548Z" fill="#e9fbff" opacity=".5"/></g>${jar}<g transform="translate(44)"><path d="M592 590V640" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/><rect x="578" y="540" width="158" height="13" rx="6.5" fill="#fff"/></g></svg>`;
  }

  const TILE = {
    learn: `<svg viewBox="0 0 200 150" aria-hidden="true"><rect x="92" y="40" width="14" height="120" fill="#a85f28"/><path d="M30 26H158L184 52 158 78H30Z" fill="#fff"/><path d="M30 68H168L158 78H30Z" fill="#f3c6d4"/><text x="98" y="65" class="big" fill="#b81d50">( )</text>${ball(48, 126, 26, '#ffc52e')}${ball(150, 132, 19, '#16a6d9')}</svg>`,
    practice: `<svg viewBox="0 0 200 150" aria-hidden="true"><rect x="-10" y="62" width="220" height="62" rx="18" fill="#a85f28"/><rect x="-10" y="56" width="220" height="60" rx="18" fill="#d98b45"/><rect x="0" y="64" width="200" height="42" rx="12" fill="#0e4a63"/>${ball(44, 70, 31, '#ee3f73')}${ball(156, 70, 31, '#8b54d6')}<circle cx="100" cy="76" r="20" fill="#fff"/><text x="100" y="93" class="big x" fill="#c96100">×</text></svg>`,
    bags: `<svg viewBox="0 0 200 150" aria-hidden="true"><g transform="translate(-6 18) scale(.95)">${bag(3, 2).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(84 6) scale(1.05)">${bag(5, 0).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`,
    story: `<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M-400 124H600V160H-400Z" fill="#0b2b45" opacity=".25"/><g transform="translate(-28 28) scale(.74 .82)">${van('#fff', '#ffd3a1').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><text x="64" y="82" class="mid" fill="#c96100" direction="ltr">30 − 9</text></svg>`,
    sheet: `<svg viewBox="0 0 200 150" aria-hidden="true"><g transform="rotate(-5 100 80)"><path d="M38 12H168V160H38Z" fill="#fff"/><path d="M154 12H168V160H154Z" fill="#d6e8ee"/>${[46, 76, 106, 136].map((y, i) => `<path d="M52 ${y}H${[138, 118, 132, 110][i]}" stroke="${['#ee3f73', '#ff9d1c', '#1b95d1', '#25b07a'][i]}" stroke-width="10" stroke-linecap="round"/>`).join('')}</g><g transform="translate(150 66) rotate(28)"><path d="M-9-52H9V44L0 64-9 44Z" fill="#ffc52e"/><path d="M2-52H9V44L0 64Z" fill="#e87a10"/><path d="M-5 53L0 64 5 53Z" fill="#17324d"/></g></svg>`,
    test: `<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M62-10H92L112 62H82Z" fill="#ee3f73"/><path d="M138-10H108L88 62H118Z" fill="#fff"/>${ball(100, 98, 44, '#ffc52e')}<path d="M100 72l8 17 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2Z" fill="#fff"/></svg>`,
  };
  return { ball, hue, guli, bag, van, scenery, run, TILE };
})();
