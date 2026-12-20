/* ============================================================
   1202 重力實驗小站 — 互動邏輯
   ============================================================ */

/* ---------- 實測資料（來源：1202_readings.csv、1202_gravity_processed.csv） ---------- */
const BASE = 2446.47700;
const RATE = 0.00424 / 5499; // mGal/s

const stations = [
  {k:1,  pt:0,  base:true,  time:'01:54:43', e:0,    m:2446.47700, cf:2446.47700, sig:0.00353, susp:0, suspectIdx:[], note:'',
   rd:[2446.4696,2446.4776,2446.4840,2446.4801,2446.4737]},
  {k:2,  pt:2,  base:false, time:'02:00:59', e:376,  m:2446.44074, cf:2446.44045, sig:0.00249, susp:1, suspectIdx:[1],
   note:'讀次 2（02:00:29）：末位被格線遮住，只看得出 2446.444x，暫記 0。',
   rd:[2446.4409,2446.4440,2446.4391,2446.4394,2446.4403]},
  {k:3,  pt:4,  base:false, time:'02:06:46', e:723,  m:2446.44010, cf:2446.43954, sig:0.00276, susp:0, suspectIdx:[], note:'',
   rd:[2446.4371,2446.4356,2446.4429,2446.4447,2446.4402]},
  {k:4,  pt:6,  base:false, time:'02:12:29', e:1066, m:2446.42766, cf:2446.42684, sig:0.00239, susp:0, suspectIdx:[], note:'',
   rd:[2446.4274,2446.4249,2446.4263,2446.4272,2446.4325]},
  {k:5,  pt:8,  base:false, time:'02:19:23', e:1480, m:2446.42320, cf:2446.42406, sig:0.00257, susp:1, suspectIdx:[0],
   note:'讀次 1（02:18:23）：照片寫 .4163，與同站其餘讀數差約 0.009，可能是 .4263 的筆誤。',
   rd:[2446.4163,2446.4266,2446.4231,2446.4249,2446.4251]},
  {k:6,  pt:10, base:false, time:'02:25:23', e:1840, m:2446.41652, cf:2446.41510, sig:0.00259, susp:1, suspectIdx:[0],
   note:'讀次 1（02:24:23）：原寫數字劃掉，上方改寫為 .4132。',
   rd:[2446.4132,2446.4195,2446.4161,2446.4223,2446.4115]},
  {k:7,  pt:12, base:false, time:'02:32:20', e:2257, m:2446.41380, cf:2446.41206, sig:0.00304, susp:0, suspectIdx:[], note:'',
   rd:[2446.4206,2446.4077,2446.4197,2446.4101,2446.4109]},
  {k:8,  pt:14, base:false, time:'02:39:34', e:2691, m:2446.39640, cf:2446.39433, sig:0.00377, susp:1, suspectIdx:[0],
   note:'讀次 1（02:38:34）：末兩位字跡重疊，判讀為 34，不確定。',
   rd:[2446.3934,2446.3890,2446.4087,2446.3996,2446.3913]},
  {k:9,  pt:16, base:false, time:'02:45:42', e:3059, m:2446.37774, cf:2446.37538, sig:0.00231, susp:0, suspectIdx:[], note:'',
   rd:[2446.3823,2446.3723,2446.3773,2446.3746,2446.3822]},
  {k:10, pt:18, base:false, time:'02:51:38', e:3415, m:2446.37104, cf:2446.36241, sig:0.00645, susp:1, suspectIdx:[3],
   note:'讀次 4（02:52:08）：照片寫 .3961，與同站其餘讀數差約 0.03，可能是 .3661 的筆誤。',
   rd:[2446.3606,2446.3646,2446.3675,2446.3961,2446.3664]},
  {k:11, pt:20, base:false, time:'02:58:03', e:3800, m:2446.34322, cf:2446.34029, sig:0.00153, susp:0, suspectIdx:[], note:'',
   rd:[2446.3445,2446.3405,2446.3402,2446.3469,2446.3440]},
  {k:12, pt:22, base:false, time:'03:03:40', e:4137, m:2446.31724, cf:2446.31405, sig:0.00362, susp:0, suspectIdx:[], note:'',
   rd:[2446.3185,2446.3095,2446.3122,2446.3300,2446.3160]},
  {k:13, pt:24, base:false, time:'03:10:35', e:4552, m:2446.30312, cf:2446.29961, sig:0.00108, susp:0, suspectIdx:[], note:'',
   rd:[2446.3039,2446.3037,2446.3047,2446.2996,2446.3037]},
  {k:14, pt:26, base:false, time:'03:16:39', e:4916, m:2446.29758, cf:2446.29379, sig:0.00166, susp:1, suspectIdx:[2],
   note:'讀次 3（03:16:39）：末位有塗改，只看得出 2446.299x，暫記 0。',
   rd:[2446.2985,2446.2932,2446.2990,2446.3022,2446.2950]},
  {k:15, pt:0,  base:true,  time:'03:26:22', e:5499, m:2446.48124, cf:2446.47700, sig:0.00070, susp:0, suspectIdx:[], note:'',
   rd:[2446.4817,2446.4802,2446.4811,2446.4829,2446.4803]}
];
stations.forEach(s => {
  s.corr = +(RATE * s.e).toFixed(6);
  s.c = +(s.m - s.corr).toFixed(5);
  s.dg = +(s.c - BASE).toFixed(5);
  const mean = s.rd.reduce((a, b) => a + b, 0) / s.rd.length;
  s.std = Math.sqrt(s.rd.reduce((a, b) => a + (b - mean) ** 2, 0) / (s.rd.length - 1));
  // 更正筆誤後的原始平均
  s.mf = s.cf + s.corr;
});

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const fmt = (v, d = 5) => Number(v).toFixed(d);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

/* ---------- 進度條、回到頂端 ---------- */
const progress = $('#progress'), toTop = $('#toTop');
function onScroll(){
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  toTop.classList.toggle('show', h.scrollTop > 600);
}
window.addEventListener('scroll', onScroll, {passive:true});
onScroll();
toTop.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));

/* ---------- 導覽列 active ---------- */
const navLinks = $$('.nav a');
const secEls = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window){
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting){
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, {rootMargin:'-42% 0px -52% 0px', threshold:0});
  secEls.forEach(s => navObs.observe(s));
}

/* ---------- 進場動畫 ---------- */
const revEls = $$('.reveal');
if ('IntersectionObserver' in window){
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting){ en.target.classList.add('in'); revObs.unobserve(en.target); }
    });
  }, {threshold:.08, rootMargin:'0px 0px -30px 0px'});
  revEls.forEach((el, i) => { el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + 'ms'; revObs.observe(el); });
} else {
  revEls.forEach(el => el.classList.add('in'));
}

/* ---------- 數字滾動 ---------- */
const counters = $$('.count');
function animateCount(el){
  const target = parseFloat(el.dataset.target);
  const dec = parseInt(el.dataset.dec || '0', 10);
  const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  const dur = 1200, t0 = performance.now();
  function tick(now){
    const p = Math.min(1, (now - t0) / dur);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = pre + (target * ease).toFixed(dec) + suf;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
if ('IntersectionObserver' in window){
  const cObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting){ animateCount(en.target); cObs.unobserve(en.target); }
    });
  }, {threshold:.5});
  counters.forEach(c => cObs.observe(c));
} else {
  counters.forEach(c => { c.textContent = c.dataset.pre || '' + c.dataset.target; });
}

/* ---------- Hero：點儀器照片，冒出一筆讀數 ---------- */
const heroPhoto = $('#heroPhoto'), heroBubble = $('#heroBubble');
let heroClicks = 0;
if (heroPhoto){
  heroPhoto.addEventListener('click', () => {
    heroClicks++;
    const s = pick(stations.filter(x => !x.base));
    const v = pick(s.rd).toFixed(4);
    heroBubble.innerHTML = '<b>' + v + ' mGal</b><small>嗶！第 ' + heroClicks + ' 次點擊讀數 ✏️</small>';
    heroBubble.classList.remove('show');
    void heroBubble.offsetWidth;
    heroBubble.classList.add('show');
    clearTimeout(heroPhoto._t);
    heroPhoto._t = setTimeout(() => heroBubble.classList.remove('show'), 2200);
  });
}

/* ---------- 實驗過程：測站小旅行 ---------- */
const chipsBox = $('#chips'), stMain = $('#stMain');
let curStation = 0;

function renderChips(){
  chipsBox.innerHTML = stations.map((s, i) =>
    `<button class="chip ${s.base ? 'base' : ''} ${i === curStation ? 'active' : ''}" data-susp="${s.susp}" data-i="${i}" title="設站序 ${s.k}・測點 ${s.pt}"><b>${s.k}</b><small>測點 ${s.pt}</small></button>`
  ).join('');
}
function renderStation(i){
  curStation = i;
  const s = stations[i];
  $$('.chip', chipsBox).forEach((c, idx) => c.classList.toggle('active', idx === i));
  const kind = s.base ? (s.k === 1 ? '基站（起始）' : '基站（重測）') : '中間測點';
  const mm = String(Math.floor(s.e / 60)).padStart(2, '0'), ss = String(s.e % 60).padStart(2, '0');
  const desc = s.k === 15
    ? '量完測點 26 後回到基站再量一次，和第一站比一比，就知道這段時間內讀值漂移了多少。'
    : s.k === 1
      ? '實驗從基站開始！先量 5 筆，作為後面所有測點的比較基準。'
      : '抵達測點後先架設、整平，再按一下自動讀數，連續記 5 筆（每 30 秒一筆）。';
  const rds = s.rd.map((v, idx) =>
    `<div class="rd ${s.suspectIdx.includes(idx) ? 'susp' : ''}">${v.toFixed(4)}<small>讀次 ${idx + 1}</small></div>`
  ).join('');
  stMain.innerHTML = `
    <span class="st-badge">設站序 ${s.k} / 15</span>
    <h3>測點 ${s.pt} <span>（${kind}）</span></h3>
    <div class="st-note ${s.note ? '' : 'none'}">${s.note ? '📝 備註：' + s.note : '✓ 這一站沒有特別備註，5 筆讀數都正常登錄。'}</div>
    <div class="readings-box">
      <h4>📖 這一站的 5 筆原始讀數（每隔 30 秒一筆）</h4>
      <div class="readings-row">${rds}</div>
      <p style="margin:10px 0 0;font-size:.8rem;color:var(--ink-soft);line-height:1.6;">${desc}</p>
    </div>`;
  const meta = $('#stMeta');
  meta.innerHTML = `
    <div class="meta-box sky">中間時間<b>${s.time}</b></div>
    <div class="meta-box warm">讀數標準差<b>${s.std.toFixed(5)} mGal</b></div>
    <div class="meta-box">經過秒數<b>${s.e} 秒<small style="font-size:.72rem;color:var(--ink-soft);"> （${mm}:${ss}）</small></b></div>
    <div class="meta-box">5 筆平均<b>${fmt(s.m)}</b></div>
    <div class="meta-box mint">漂移修正量<b>${s.corr.toFixed(6)}</b></div>
    <div class="meta-box rose">修正後平均<b>${fmt(s.c)}</b></div>`;
}
renderChips();
renderStation(0);
chipsBox.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (chip) renderStation(parseInt(chip.dataset.i, 10));
});
$('#prevSt').addEventListener('click', () => renderStation((curStation + stations.length - 1) % stations.length));
$('#nextSt').addEventListener('click', () => renderStation((curStation + 1) % stations.length));

/* ---------- 照片 Lightbox ---------- */
const lightbox = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
$$('.photo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const img = btn.querySelector('img');
    lbImg.src = img.src;
    lbCap.textContent = btn.dataset.cap || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});
function closeLb(){
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}
$('#lbClose').addEventListener('click', closeLb);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLb(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

/* ---------- 儀器介紹：翻牌 ---------- */
$$('.flip').forEach(card => {
  card.addEventListener('click', () => card.classList.toggle('flipped'));
});

/* ---------- 儀器原理：分頁 ---------- */
$$('.ptab').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('.ptab').forEach(t => t.classList.toggle('active', t === tab));
    $$('.ppanel').forEach(p => p.classList.toggle('active', p.dataset.panel === tab.dataset.tab));
  });
});

/* ---------- 資料處理①：模擬自動讀數 ---------- */
const simSlots = $('#simSlots'), simMean = $('#simMean'), simMed = $('#simMed'), simStd = $('#simStd');
const simStart = $('#simStart'), simMsg = $('#simMsg');
let simRunning = false, simTimer = null;

function gauss(){
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function statsOf(arr){
  const n = arr.length;
  const mean = arr.reduce((a, b) => a + b, 0) / n;
  const sorted = [...arr].sort((a, b) => a - b);
  const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const varr = arr.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1);
  return {mean, med, std: Math.sqrt(varr)};
}
function resetSim(){
  clearTimeout(simTimer);
  simRunning = false;
  simSlots.innerHTML = [1, 2, 3, 4, 5].map(i => `<div class="slot" data-slot="${i - 1}"><small>讀次 ${i}</small>—</div>`).join('');
  simMean.textContent = '—'; simMed.textContent = '—'; simStd.textContent = '—';
  simMsg.textContent = '準備好了，按下左邊的按鈕試試看！';
  simStart.disabled = false;
  simStart.textContent = '▶ 按一下開始讀數';
}
resetSim();
simStart.addEventListener('click', () => {
  if (simRunning){ resetSim(); return; }
  resetSim();
  simRunning = true;
  simStart.disabled = true;
  simStart.textContent = '讀數中…';
  const truth = 2446.30 + Math.random() * 0.18;
  const noise = 0.001 + Math.random() * 0.0035; // 類似真實的標準差 1–4.5 µGal
  const vals = [];
  let step = 0;
  simMsg.textContent = '📡 儀器正在量測中，每 30 秒記一筆…';
  const push = () => {
    if (step >= 5){
      simRunning = false;
      simStart.disabled = false;
      simStart.textContent = '🔁 再量一次';
      const st = statsOf(vals);
      simMsg.innerHTML = `完成！5 筆平均是 <b>${st.mean.toFixed(4)}</b> mGal，標準差只有 <b>${(st.std * 1000).toFixed(1)} µGal</b>（0.001 mGal = 1 µGal）。量 5 筆再取平均，可以讓結果更穩定。`;
      return;
    }
    const v = truth + gauss() * noise;
    vals.push(v);
    const slot = simSlots.querySelector(`[data-slot="${step}"]`);
    slot.classList.add('filled');
    slot.innerHTML = `<small>讀次 ${step + 1}</small>${v.toFixed(4)}`;
    const st = statsOf(vals);
    simMean.textContent = st.mean.toFixed(4);
    simMed.textContent = st.med.toFixed(4);
    simStd.textContent = vals.length > 1 ? st.std.toFixed(4) : '—';
    step++;
    simTimer = setTimeout(push, 620);
  };
  push();
});

/* ---------- 資料處理②：漂移修正計算機 ---------- */
const calcRange = $('#calcRange');
function updateCalc(){
  const s = stations[parseInt(calcRange.value, 10)];
  const mm = String(Math.floor(s.e / 60)).padStart(2, '0'), ss = String(s.e % 60).padStart(2, '0');
  $('#calcBadge').textContent = `設站序 ${s.k}｜測點 ${s.pt}｜中間時間 ${s.time}`;
  $('#calcE').textContent = `${s.e} 秒`;
  $('#calcEsmall').textContent = `（${mm}:${ss}）`;
  $('#calcCorr').textContent = s.corr.toFixed(6) + ' mGal';
  $('#calcRes').textContent = fmt(s.c) + ' mGal';
  $('#calcDg').textContent = (s.dg >= 0 ? '+' : '') + s.dg.toFixed(5) + ' mGal';
  $('#calcFormula').innerHTML = `修正量 = 漂移率 × 經過秒數 = <span>7.710493×10⁻⁷</span> × <span>${s.e}</span> = <span>${s.corr.toFixed(6)}</span> mGal<br>修正後 = ${fmt(s.m)} − ${s.corr.toFixed(6)} = <b>${fmt(s.c)}</b> mGal`;
}
calcRange.addEventListener('input', updateCalc);
updateCalc();

/* ---------- 資料處理③：沿測線的重力變化圖 ---------- */
const chartSvg = $('#chartSvg'), chartTip = $('#chartTip'), chartNote = $('#chartNote');
let chartMode = 'corrected';
const MODES = {
  corrected:{ label:'修正後', color:'#e0785a', vals: stations.map(s => s.c),
    note:'線性修正後，頭尾兩次基站都回到 2446.47700 mGal；沿測線最多下降 <b>0.18321 mGal</b>（測點 26）。' },
  typo:{ label:'更正筆誤後', color:'#5e9e6e', vals: stations.map(s => s.cf),
    note:'把兩筆疑似筆誤改成 .4263 與 .3661 後（測點 8 與 18 略有改變），整體形狀差不多，測點 26 仍是 −0.18321 mGal。' },
  raw:{ label:'原始平均（未修正）', color:'#8a7f6c', dashed:true, vals: stations.map(s => s.m),
    note:'還沒修正漂移時，頭尾兩次基站讀值不一樣：2446.47700 → 2446.48124 mGal（差 0.00424 mGal）。' },
  dg:{ label:'相對基站 Δg', color:'#3f93bb', vals: stations.map(s => s.dg),
    note:'以基站為零，畫出各測點相對基站的差值 Δg；最低點在測點 26：<b>−0.18321 mGal</b>。' }
};
const CH = {W:760, H:390, L:80, R:28, T:26, B:58};
function smoothPath(pts){
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++){
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}
function drawChart(){
  const mode = MODES[chartMode];
  const vals = mode.vals;
  const isDg = chartMode === 'dg';
  const yMin = isDg ? -0.20 : 2446.28, yMax = isDg ? 0.02 : 2446.50;
  const ticks = isDg ? [-0.20, -0.16, -0.12, -0.08, -0.04, 0, 0.02] : [2446.28, 2446.32, 2446.36, 2446.40, 2446.44, 2446.48];
  const plotW = CH.W - CH.L - CH.R, plotH = CH.H - CH.T - CH.B;
  const X = i => CH.L + i * plotW / (stations.length - 1);
  const Y = v => CH.T + (yMax - v) / (yMax - yMin) * plotH;
  let g = '';
  // 格線
  ticks.forEach(t => {
    const y = Y(t);
    g += `<line x1="${CH.L}" y1="${y.toFixed(1)}" x2="${CH.W - CH.R}" y2="${y.toFixed(1)}" stroke="#e3dac5" stroke-width="1.6" stroke-dasharray="3 7" stroke-linecap="round"/>`;
    g += `<text x="${CH.L - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="13" fill="#7c7466">${isDg ? (t === 0 ? '0' : t.toFixed(2)) : t.toFixed(2)}</text>`;
  });
  // 座標軸（微微歪斜的手繪感）
  g += `<path d="M ${CH.L - 2} ${CH.T - 6} Q ${CH.L - 1} ${CH.T + plotH / 2} ${CH.L - 1} ${CH.T + plotH} L ${CH.W - CH.R + 4} ${CH.T + plotH + 1}" fill="none" stroke="#4a453d" stroke-width="2.6" stroke-linecap="round"/>`;
  g += `<text x="${CH.L - 6}" y="${CH.T - 12}" text-anchor="start" font-size="13" fill="#7c7466">${isDg ? 'Δg (mGal)' : '重力讀值 (mGal)'}</text>`;
  // x 標籤
  stations.forEach((s, i) => {
    const x = X(i);
    g += `<line x1="${x.toFixed(1)}" y1="${CH.T + plotH}" x2="${x.toFixed(1)}" y2="${CH.T + plotH + 6}" stroke="#4a453d" stroke-width="2" stroke-linecap="round"/>`;
    g += `<text x="${x.toFixed(1)}" y="${CH.T + plotH + 24}" text-anchor="middle" font-size="13" fill="${s.base ? '#c9644a' : '#4a453d'}">${s.pt}</text>`;
    if (s.base) g += `<text x="${x.toFixed(1)}" y="${CH.T + plotH + 40}" text-anchor="middle" font-size="11" fill="#c9644a">基站</text>`;
  });
  g += `<text x="${CH.L + plotW / 2}" y="${CH.H - 6}" text-anchor="middle" font-size="13" fill="#7c7466">測點編號（依量測順序由左到右）</text>`;
  // 曲線
  const pts = vals.map((v, i) => [X(i), Y(v)]);
  // 以直線段連接（不平滑化，避免曲線在資料點之間產生不存在的起伏）
  const d = pts.map((p, i) => (i ? 'L' : 'M') + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  if (mode.dashed){
    g += `<path d="${d}" fill="none" stroke="${mode.color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.022 0.014" pathLength="1"/>`;
  } else {
    g += `<path d="${d}" fill="none" stroke="${mode.color}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="chart-line"/>`;
  }
  // 資料點
  const labels = stations.map(s => s.pt === 0 ? '0（基站）' : String(s.pt));
  pts.forEach((p, i) => {
    g += `<circle class="cpt" data-i="${i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6.2" fill="#fffdf7" stroke="${mode.color}" stroke-width="3" style="cursor:pointer;transition:r .15s"/>`;
  });
  chartSvg.innerHTML = g;
  chartSvg.setAttribute('viewBox', `0 0 ${CH.W} ${CH.H}`);
  chartNote.innerHTML = mode.note;

  $$('.cpt', chartSvg).forEach(c => {
    const i = parseInt(c.dataset.i, 10), s = stations[i], p = pts[i];
    const show = () => {
      c.setAttribute('r', '9');
      const rawTxt = chartMode === 'raw' ? `<br>原始平均：<b>${fmt(s.m)}</b> mGal` : '';
      const valTxt = chartMode === 'dg'
        ? `Δg：<b>${(s.dg >= 0 ? '+' : '') + s.dg.toFixed(5)}</b> mGal`
        : `數值：<b>${fmt(vals[i])}</b> mGal`;
      chartTip.innerHTML = `設站序 ${s.k}・測點 ${s.pt}${s.base ? '（基站）' : ''}<br>${valTxt}${rawTxt}<br><span style="opacity:.8">時間 ${s.time}${s.susp ? '・有存疑讀數' : ''}</span>`;
      chartTip.style.left = (p[0] / CH.W * 100) + '%';
      chartTip.style.top = (p[1] / CH.H * 100) + '%';
      chartTip.classList.add('show');
    };
    const hide = () => { c.setAttribute('r', '6.2'); chartTip.classList.remove('show'); };
    c.addEventListener('pointerenter', show);
    c.addEventListener('pointerleave', hide);
    c.addEventListener('click', show);
  });
  $$('.cbtn').forEach(b => b.classList.toggle('active', b.dataset.mode === chartMode));
}
$$('.cbtn').forEach(b => b.addEventListener('click', () => { chartMode = b.dataset.mode; drawChart(); }));
drawChart();

/* ---------- 資料處理④：成果表 ---------- */
const tbody = $('#dataBody'), fixSwitch = $('#fixSwitch');
let fixOn = false;
const STD_MAP = {1:0.00558,2:0.00196,3:0.00382,4:0.00288,5:0.00405,6:0.00444,7:0.00592,8:0.00793,9:0.00448,10:0.01425,11:0.00284,12:0.00793,13:0.00201,14:0.00354,15:0.00111};
function renderTable(){
  tbody.innerHTML = stations.map(s => {
    const useFix = fixOn && Math.abs(s.cf - s.c) > 1e-9;
    const meanV = useFix ? s.mf : s.m;
    const resV = useFix ? s.cf : s.c;
    const changed = useFix ? 'changed' : '';
    return `<tr class="${s.base ? 'base-row' : ''}">
      <td>${s.k}</td>
      <td>${s.pt}${s.base ? ' <span style="font-family:var(--font-hand);font-size:.8rem;color:#c9644a;">基站</span>' : ''}</td>
      <td>${s.time}</td>
      <td class="${changed}">${fmt(meanV)}</td>
      <td>${s.corr.toFixed(6)}</td>
      <td class="${changed}">${fmt(resV)}</td>
      <td>${(useFix ? (s.cf - BASE) : s.dg) >= 0 ? '+' : ''}${(useFix ? (s.cf - BASE) : s.dg).toFixed(5)}</td>
      <td>${s.susp ? '<span class="q" title="有存疑讀數">?</span>' : '<span class="none">－</span>'}</td>
    </tr>`;
  }).join('');
}
renderTable();
fixSwitch.addEventListener('click', () => {
  fixOn = !fixOn;
  fixSwitch.classList.toggle('on', fixOn);
  fixSwitch.setAttribute('aria-pressed', fixOn);
  renderTable();
});

/* ---------- 實驗心得：畫重點 ---------- */
const hlBtn = $('#hlBtn'), paperNote = $('#paperNote');
hlBtn.addEventListener('click', () => {
  const on = paperNote.classList.toggle('on');
  hlBtn.textContent = on ? '🧽 清除重點' : '✏️ 幫我畫重點';
  hlBtn.classList.toggle('pink', on);
});
