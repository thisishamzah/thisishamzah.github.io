// Tag results from the Steam project: [tag, % of games in the top 500, % of players a year later]
const TAGS = [["MMORPG",65,77],["War",65,88],["Historical",64,91],["Character Customization",63,85],["Military",61,89],["Massively Multiplayer",60,79],["RTS",58,94],["Moddable",57,93],["PvP",57,71],["Medieval",55,90],["Realistic",54,91],["Building",54,93],["Sandbox",53,88],["Tactical",53,85],["Simulation",53,88],["Strategy",53,86],["Space",52,95],["Open World",52,83],["Action RPG",51,82],["Stealth",51,84],["Multiplayer",51,84],["Co-op",50,83],["Free to Play",50,71],["Nudity",49,85],["Team-Based",49,83],["Online Co-Op",49,80],["FPS",48,82],["Exploration",48,79],["Replay Value",48,90],["Crafting",48,81],["Competitive",48,88],["First-Person",47,85],["Atmospheric",47,86],["Survival",46,81],["Third-Person Shooter",46,81],["Action",45,83],["Shooter",45,83],["Mature",45,89],["Classic",44,97],["Turn-Based",44,83],["Difficult",44,86],["Adventure",44,83],["Fantasy",44,81],["RPG",44,80],["Great Soundtrack",43,85],["Family Friendly",43,89],["Survival Horror",43,89],["Singleplayer",43,84],["Story Rich",43,82],["Third Person",43,79],["Post-apocalyptic",42,70],["Violent",42,82],["Casual",42,80],["Anime",42,77],["Early Access",42,82],["Hack and Slash",41,75],["Zombies",41,87],["Memes",40,83],["Horror",40,85],["Female Protagonist",40,82],["Cute",38,82],["Sci-fi",38,86],["Local Co-Op",38,81],["Masterpiece",38,96],["Comedy",37,81],["Gore",37,82],["2D",37,82],["Funny",35,80],["Pixel Graphics",35,76],["Dark",35,86],["Local Multiplayer",34,83],["Indie",34,80],["Platformer",34,83],["Controller",29,80],["Puzzle",28,83]];

const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Hero: rows travel through bronze and silver into gold bars */
{
  const cv = $('flow'), g = cv.getContext('2d');
  const LANES = ['Sales', 'Purchasing', 'Supply chain', 'Inventory', 'Warehouse', 'Finance'];
  const MAX = 60;
  let BRONZE = .24, SILVER = .52, GOLD = .74;
  const C = { raw: ['#7fa3ab', '#b4cacd', '#5c8792', '#e0935d'], bronze: '#e0935d', silver: '#cfdde2', gold: '#ffd057', flag: '#ff6b63', line: '#235060', soft: '#b4cacd' };
  let W = 0, H = 0, rows = [], bars = LANES.map((_, i) => 18 + (i * 17) % 23), nIn = 0, nBad = 0, nOut = 0, seen = true;
  const laneY = i => 44 + (H - 60) * (i + .5) / LANES.length;

  const spawn = messy => {
    nIn++;
    const lane = Math.floor(Math.random() * 6);
    rows.push({ x: messy ? -Math.random() * .12 : -.02, y: 44 + Math.random() * (H - 60), lane, vy: 0,
      bad: Math.random() < (messy ? .4 : .08), out: false, v: .0022 + Math.random() * .0016,
      s: Math.random() < .3 ? 8 : 5, c: C.raw[Math.floor(Math.random() * 4)] });
  };
  const step = () => {
    if (Math.random() < .42) spawn(false);
    rows = rows.filter(r => {
      if (r.out) { r.vy += .16; r.y += r.vy; r.x += r.v * .4; return r.y < H + 10; }
      r.x += r.v;
      if (r.x < BRONZE) r.y = Math.max(44, Math.min(H - 12, r.y + (Math.random() - .5) * 4));
      else r.y += (laneY(r.lane) - r.y) * (r.x < SILVER ? .025 : .12);
      if (r.bad && r.x >= SILVER) { r.out = true; nBad++; }
      if (r.x >= GOLD) {
        nOut++;
        if (++bars[r.lane] > MAX) bars = bars.map(b => b * .55);
        return false;
      }
      return true;
    });
  };
  const draw = () => {
    g.clearRect(0, 0, W, H);
    g.font = '500 14px "IBM Plex Sans", sans-serif';
    for (const [at, name, col] of [[BRONZE, 'Bronze', C.bronze], [SILVER, 'Silver', C.silver], [GOLD, 'Gold', C.gold]]) {
      const x = Math.round(at * W);
      g.fillStyle = col; g.fillText(name, x, 16);
      for (let y = 28; y < H; y += 12) g.fillRect(x, y, 3, 6);
    }
    g.fillStyle = C.soft; g.fillText('Raw', 0, 16);
    const x0 = GOLD * W + 12, room = W - x0;
    LANES.forEach((name, i) => {
      const y = laneY(i), w = Math.round(room * bars[i] / MAX / 6) * 6;
      g.fillStyle = C.line; g.fillRect(SILVER * W + 8, y, (GOLD - SILVER) * W - 12, 1);
      g.fillStyle = C.gold;
      for (let x = 0; x < w; x += 6) g.fillRect(x0 + x, y - 4, 5, 14);
      g.fillStyle = C.soft; g.fillText(name, x0, y - 11);
    });
    for (const r of rows) {
      const s = r.x < BRONZE ? r.s : 6;
      g.fillStyle = r.out ? C.flag : r.x < BRONZE ? r.c : r.x < SILVER ? C.bronze : C.silver;
      g.fillRect(Math.round(r.x * W / 2) * 2, Math.round(r.y / 2) * 2 - s / 2, s, s);
    }
    $('rIn').textContent = nIn.toLocaleString('en');
    $('rBad').textContent = nBad.toLocaleString('en');
    $('rOut').textContent = nOut.toLocaleString('en');
  };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2), first = !W;
    W = cv.clientWidth; H = cv.clientHeight;
    [BRONZE, SILVER, GOLD] = W < 480 ? [.2, .45, .67] : [.24, .52, .74];
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    if (first) for (let i = 0; i < 500; i++) step();
    draw();
  };
  const mess = () => {
    for (let i = 0; i < 60; i++) spawn(true);
    if (still) { for (let i = 0; i < 90; i++) step(); draw(); }
  };
  const flowSize = new ResizeObserver(size); flowSize.observe(cv);
  const flowSeen = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); flowSeen.observe(cv);
  cv.addEventListener('click', mess); $('mess').addEventListener('click', mess);
  document.fonts?.ready.then(() => W && draw());
  if (!still) {
    let last = 0;
    const tick = t => { if (seen && t - last > 15) { last = t; step(); draw(); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
}

/* Typed prompt */
if (!still) {
  const el = $('typed'), text = el.textContent; let n = 0;
  const type = () => { el.textContent = text.slice(0, ++n); if (n < text.length) setTimeout(type, 55); };
  type();
}

/* Current section in the menu */
{
  const links = [...document.querySelectorAll('.nav nav a')];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id],footer[id]').forEach(s => spy.observe(s));
}

/* Timeline, in decimal years */
{
  const FROM = 2015, TO = 2027, at = y => (y - FROM) / (TO - FROM) * 100;
  const items = [['BSc Psychology', 2015, 2019, 'edu'], ['MSc Psychology', 2019, 2020, 'edu'], ['Technical Recruiter', 2021.25, 2022.05, ''],
    ['Swisscom', 2022, 2025.05, ''], ['Chainlink Labs', 2025, 2026.58, ''], ['Eureco-Pharma', 2026.75, 2027, 'now']];
  $('gantt').innerHTML = '<div class="axis">' + [2015, 2017, 2019, 2021, 2023, 2025].map(y => `<span style="left:${at(y)}%">${y}</span>`).join('') + '</div>' +
    items.map(([n, a, b, c]) => `<div class="${c}"><i style="left:${at(a)}%;width:${at(b) - at(a)}%"></i><span style="${a > 2021.5 ? `right:${100 - at(a)}%;margin-right:10px` : `left:${at(b)}%;margin-left:10px`}">${n}</span></div>`).join('');
}

/* Tags: draws players against keeps players */
{
  const svg = $('scatter'), sel = $('tag'), named = ['PvP', 'Moddable', 'MMORPG', 'Puzzle', 'Classic', 'Free to Play', 'War'];
  let pick = 'Moddable', pos = [];
  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight, L = 46, R = 14, T = 14, B = 46;
    const x = v => L + (v - 25) / 45 * (W - L - R), y = v => H - B - (v - 65) / 35 * (H - T - B);
    let s = '';
    for (const v of [70, 80, 90, 100]) s += `<path d="M${L} ${y(v)}H${W - R}" stroke="#93adb6"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end" fill="#33545e">${v}%</text>`;
    for (const v of [30, 40, 50, 60, 70]) s += `<text x="${x(v)}" y="${H - 26}" text-anchor="middle" fill="#33545e">${v}%</text>`;
    s += `<text x="${L}" y="${H - 5}" fill="#082a34">Games in the top 500 →</text><text x="${L + 6}" y="${T + 16}" fill="#082a34">↑ Players kept after a year</text>`;
    pos = TAGS.map(([t, a, b]) => ({ t, a, b, x: x(a), y: y(b) }));
    for (const p of pos) if (p.t !== pick) s += `<rect x="${p.x - 5}" y="${p.y - 5}" width="10" height="10" fill="#4f7885" fill-opacity="${named.includes(p.t) ? 1 : .55}"/>`;
    const label = p => { const end = p.x > W * .72; return `<text x="${p.x + (end ? -13 : 13)}" y="${p.y + 5}" text-anchor="${end ? 'end' : 'start'}" fill="#082a34" stroke="#cfdde2" stroke-width="4" paint-order="stroke" font-weight="${p.t === pick ? 700 : 500}">${p.t}</text>`; };
    const now = pos.find(p => p.t === pick), show = W < 480 ? ['PvP', 'Moddable', 'MMORPG', 'Puzzle'] : named;
    s += pos.filter(p => show.includes(p.t) && p !== now && Math.hypot((p.x - now.x) / 5, p.y - now.y) > 16).map(label).join('');
    s += `<rect x="${now.x - 8}" y="${now.y - 8}" width="16" height="16" fill="#a8501a"/>` + label(now);
    svg.innerHTML = s;
    $('tagout').textContent = `${now.t}: ${now.a}% of these games are in the top 500, and the typical one has ${now.b}% of its players a year later.`;
    sel.value = pick;
  };
  sel.innerHTML = TAGS.map(t => t[0]).sort().map(t => `<option>${t}</option>`).join('');
  sel.addEventListener('change', () => { pick = sel.value; draw(); });
  const near = e => {
    const b = svg.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
    const p = pos.reduce((m, q) => Math.hypot(q.x - mx, q.y - my) < Math.hypot(m.x - mx, m.y - my) ? q : m);
    if (p.t !== pick && Math.hypot(p.x - mx, p.y - my) < 40) { pick = p.t; draw(); }
  };
  svg.addEventListener('pointermove', near); svg.addEventListener('pointerdown', near);
  const plotSize = new ResizeObserver(draw); plotSize.observe(svg);
}

/* Paired bars: [label, first %, second %] */
{
  const bars = (id, max, sign, data) => $(id).innerHTML = data.map(([n, a, b]) =>
    `<div><span>${n}</span><span>${[[a, 'a'], [b, 'b']].filter(p => p[0] !== undefined).map(([v, c]) => `<p><i class="${c}" style="width:calc((100% - 56px) * ${v / max})"></i>${sign}${v}%</p>`).join('')}</span></div>`).join('');
  bars('wet', 8.3, '', [['Rain', '6.0', 4.3], ['Heavy rain', 4.6, 3.3], ['Strong gusts', 7.1, 4.5], ['Heat', 8.3, 3.5], ['Severe frost', 6.1, 3.5], ['Snow', 5.1, 4.3]]);
  bars('stations', 13.8, '', [['Eygelshoven Markt', 13.8], ['Landgraaf', 11.9], ['Eindhoven', 8.6], ['Rotterdam', 8.2], ['Amsterdam', 6.4], ['Utrecht', 4.7]]);
  bars('types', 15.1, '', [['Sprinter', 4.6], ['Intercity', 9.2], ['Intercity direct', 15.1]]);
  bars('disc', 41, '+', [['Up to 33%', 12, 7], ['34 to 50%', 24, 13], ['51 to 66%', 36, 19], ['67 to 75%', 30, 17], ['Over 75%', 41, 21]]);
  bars('lang', 74, '', [['Under $5', 14, 3], ['$5 to $10', 32, 17], ['$10 to $20', 40, 23], ['$20 to $30', 50, 35], ['$30 and up', 74, 33]]);
}

/* Dutch rail: shares from the project's README. Late counts only stops that were made. */
{
  const phases = [['Normal', 5.8, 5.1], ['Two hours before', 7.4, 6.5], ['During', 26.6, 11.0], ['Two hours after', 9.3, 7.6]];
  $('waffles').innerHTML = phases.map(([name, gone, late]) => {
    const g = Math.round(gone), l = Math.round((100 - gone) * late / 100);
    const cells = Array.from({ length: 100 }, (_, i) => `<i class="${i < g ? 'gone' : i < g + l ? 'late' : 'ok'}"></i>`).join('');
    return `<div><h4>${name}</h4><div class="grid" aria-hidden="true">${cells}</div><p><b>${gone.toFixed(1)}%</b> cancelled</p><p><b>${late.toFixed(1)}%</b> of the rest late</p></div>`;
  }).join('');
}

/* Skills. Letters: E Eureco-Pharma, C Chainlink Labs, S Swisscom, P own projects */
{
  const WHERE = [['', 'Everything'], ['E', 'Eureco-Pharma'], ['C', 'Chainlink Labs'], ['S', 'Swisscom'], ['P', 'Own projects']];
  const SKILLS = {
    'Platforms and pipelines': [['Microsoft Fabric', 'E'], ['Google BigQuery', 'C'], ['Databricks', 'C'], ['Dataform', 'C'], ['Fivetran', 'C'], ['Google Cloud Run', 'C'], ['PostgreSQL', 'S'], ['dbt', 'P'], ['DuckDB', 'P'], ['REST APIs', 'CS']],
    'Languages and frameworks': [['SQL', 'ECSP'], ['Python', 'ECSP'], ['PySpark', 'E'], ['Spark SQL', 'E'], ['Pandas and NumPy', 'S'], ['DAX', 'ES'], ['Power Query (M)', 'ES'], ['Kotlin', 'P'], ['Jetpack Compose', 'P']],
    'Dashboards': [['Power BI', 'ECSP'], ['Looker', 'C'], ['Tableau', 'S'], ['Tableau Prep', 'S'], ['Visier', 'C'], ['Excel', 'S']],
    'Modelling and governance': [['Medallion architecture', 'EC'], ['Star schemas', 'P'], ['Semantic models', 'E'], ['Data quality checks', 'ECSP'], ['Data governance', 'CS'], ['GDPR', 'S'], ['Data Vault', '']],
    'AI and automation': [['AI agents', 'C'], ['Model Context Protocol', 'C'], ['Claude and Gemini APIs', 'C'], ['n8n', 'C'], ['Zapier', 'C'], ['LangChain', ''], ['AI coding tools', 'P']],
    'Business side': [['Business Central (ERP)', 'E'], ['Workday', 'C'], ['Ashby', 'C'], ['Lattice', 'C'], ['Product ownership', 'S'], ['Requirements gathering', 'S'], ['Mentoring', 'S']]
  };
  let on = '';
  const draw = () => {
    $('filter').innerHTML = WHERE.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === on}">${n}</button>`).join('');
    $('skillset').innerHTML = Object.entries(SKILLS).map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(([n, w]) => `<li class="${on ? w.includes(on) ? 'hit' : 'off' : ''}">${n}</li>`).join('')}</ul></div>`).join('');
  };
  $('filter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    on = b.dataset.k; draw(); $('filter').querySelector('[aria-pressed=true]').focus();
  });
  draw();
}
