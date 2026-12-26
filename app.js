{
const NOW = new Date().getFullYear();
const TODAY = new Date().toISOString().slice(0, 10);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;
const EN = window.EN || {};
const IN_CLAUDE = /claude|anthropic/i.test(location.hostname) || location.protocol === 'about:' || location.protocol === 'blob:';

// ===== 语言：zh 中文 / bi 中英对照 / en English =====
let LANG = 'zh';
try { const s = localStorage.getItem('uk-lang'); if (['zh', 'bi', 'en'].includes(s)) LANG = s; } catch (e) {}
const T = (zh, en) => LANG === 'en' ? (en ?? zh) : zh;
const NB = (zh, en) => LANG === 'zh' || !en ? esc(zh) : LANG === 'en' ? esc(en) : esc(zh) + ` <span class="en">${esc(en)}</span>`;
const PN = (zh, en) => LANG === 'en' && en ? en : zh;
const DESC = (zh, en) => LANG === 'zh' || !en ? `<p>${esc(zh)}</p>` : LANG === 'en' ? `<p>${esc(en)}</p>` : `<p>${esc(zh)}</p><p class="enp">${esc(en)}</p>`;
const DT = (zh, en) => LANG === 'en' && en ? en : zh;

const G = Object.fromEntries(GROUPS.map(g => [g.id, g]));
const D = Object.fromEntries(PER.map(d => [d.id, d]));
const col = d => d.c || G[d.g].c;
for (const d of PER) d.E = (EN.PER || {})[d.id] || {};
const gN = g => NB(g.n, (EN.GROUPS || {})[g.id]);
const pT = d => PN(d.n, d.E.n), pF = d => PN(d.full, d.E.full);

// 年份
const fy = (y, ap) => {
  if (y == null) return '—';
  if (LANG === 'en') { if (y <= -10000) return 'c. ' + (-y).toLocaleString('en') + ' BC'; return (ap ? 'c. ' : '') + (y < 0 ? (-y) + ' BC' : String(y)); }
  if (y <= -10000) return '约前' + (-y / 10000) + '万';
  return (ap ? '约' : '') + (y < 0 ? '前' + (-y) : String(y));
};
const span = (s, e, ap, present) => {
  if (s == null && e == null) return T('年代不详', 'date unknown');
  const a = fy(s, ap), b = e == null ? (present ? T('今', 'present') : '—') : fy(e, ap && e < 0);
  return s === e ? a : a + '—' + b.replace(/^约|^c\. /, '');
};
const life = (b, d) => b == null && d == null ? T('不详', 'unknown') : d == null && b != null ? (LANG === 'en' ? 'b. ' + fy(b) : fy(b) + '年生') : fy(b) + '—' + fy(d);
const yrs = (s, e) => { if (s == null) return null; const t = e ?? NOW; return t - s - (s < 0 && t > 0 ? 1 : 0); };
const nYrs = n => LANG === 'en' ? (n >= 10000 ? 'c. ' + Math.round(n / 1000).toLocaleString('en') + ',000' : String(n)) + ' yrs' : (n >= 10000 ? '约' + Math.round(n / 10000) + '万' : String(n)) + '年';

// 王国
const KR = {roman:['rom'], picts:['sco'], alba:['sco'], dunkeld:['sco'], bruce:['sco'], stewart:['sco'], wales:['wal'],
  subrom:['hep'], heptarchy:['hep'], kent:['hep'], essex:['hep'], sussex:['hep'], eangl:['hep'], mercia:['hep'], northumbria:['hep'], wessex:['hep', 'eng'], danelaw:['hep'],
  aseng:['eng'], danish:['eng'], norman:['eng'], plant:['eng'], lanc:['eng'], york:['eng'], tudor:['eng'],
  stuart:['eng', 'sco'], cw:['eng', 'sco'], stuart2:['eng', 'sco', 'uk'], hanover:['uk'], saxe:['uk'], windsor:['uk'],
  palaeo:['eng'], meso:['eng'], neo:['eng'], bronze:['eng'], iron:['eng']};
const KN = {eng:['英格兰', 'England'], sco:['苏格兰', 'Scotland'], wal:['威尔士', 'Wales'], hep:['七国与维京', 'Heptarchy & Vikings'], rom:['罗马不列颠', 'Roman Britain'], uk:['大不列颠与联合王国', 'Great Britain & UK']};
const kN = k => T(...KN[k]);

// 君主
const RL = [];
for (const d of PER) (RUL[d.id] || []).forEach((r, k) => { const E = ((EN.RUL || {})[d.id] || [])[k] || [];
  RL.push({i: RL.length, k, p: d.id, t: r[0], en: r[1], s: r[2], e: r[3], note: r[4], ap: !!r[5], q: r[6] || r[0], b: r[7], dd: r[8], te: E[0] || r[1], ne: E[1]}); });
const byPer = id => RL.filter(r => r.p === id);
const reign = r => (r.s == null ? null : r.e == null && r.p !== 'windsor' ? null : yrs(r.s, r.e));
const reignTxt = r => { const n = reign(r); return n == null ? '' : LANG === 'en' ? (n === 0 ? '<1 yr' : n + ' yrs') : (n === 0 ? '不足1年' : n + '年'); };
const short = t => t.replace(/（.*?）|\s*\(.*?\)/g, '');
const rT = r => PN(r.t, r.te), rS = r => short(rT(r));
const realRL = RL.filter(r => r.s != null && !(r.ap && r.e == null));
const monarchsAt = (a, b) => realRL.filter(r => r.s <= b && (r.e ?? NOW) >= a && (!['roman', 'picts', 'subrom'].includes(r.p) || (r.p === 'roman' && /皇帝/.test(r.t))));
const byEn = new Map(); for (const r of RL) if (!byEn.has(r.en)) byEn.set(r.en, r);

// 首相
const PARTY_EN = {whig:'Whig', tory:'Tory', con:'Conservative', peelite:'Peelite', lib:'Liberal', lab:'Labour', natlab:'National Labour', coal:'Coalition Liberal'};
const dayN = s => Math.floor(Date.parse(s) / 864e5);
const PMS = PM.map((p, i) => {
  const terms = p[4].map(([a, b]) => ({a, b: b || TODAY, cur: !b}));
  const days = terms.reduce((t, x) => t + dayN(x.b) - dayN(x.a), 0);
  return {i, no: p[0], n: p[1], en: p[2], pt: p[3], terms, days, b: p[5], dd: p[6], note: p[7], ne: (EN.PM || [])[i], q: p[8] || p[1], s: +terms[0].a.slice(0, 4), e: +terms[terms.length - 1].b.slice(0, 4), cur: terms.some(x => x.cur)};
});
const termList = PMS.flatMap(p => p.terms.map(t => ({p, ...t}))).sort((x, y) => x.a.localeCompare(y.a));
const pmAt = (a, b) => PMS.filter(p => p.terms.some(t => +t.a.slice(0, 4) <= b && +t.b.slice(0, 4) >= a));
const ptN = k => T(PARTIES[k]?.n || k, PARTY_EN[k] || k), ptC = k => PARTIES[k]?.c || '#777';
const pmN = p => PN(p.n, p.en), pmS = p => PN(p.n.replace(/（.*?）/, ''), p.en);
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const dTxt = d => { const y = d / 365.25; return LANG === 'en' ? (y >= 1 ? y.toFixed(1) + ' yrs' : d + ' days') : (y >= 1 ? y.toFixed(1) + '年' : d + '天'); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fdate = s => { const [y, m, d] = s.split('-'); return LANG === 'en' ? `${+d} ${MON[m - 1]} ${y}` : `${y}年${+m}月${+d}日`; };

// 事件、法律、人物、世界、故事
const EV = EVT.map((e, i) => { const E = (EN.EVT || [])[i] || []; return {i, s: e[0], e: e[1], t: e[2], p: e[3], c: e[4], d: e[5], q: e[6] || e[2], pl: e[7], te: E[0], de: E[1]}; }).sort((a, b) => a.s - b.s || a.i - b.i);
const EVi = Object.fromEntries(EV.map(e => [e.i, e]));
const evYear = e => e.e ? span(e.s, e.e) : fy(e.s, e.s < -3000 || ['subrom'].includes(e.p));
const eT = e => PN(e.t, e.te);
const cat = c => T(c, (EN.CATS || {})[c]);
const LW = LAWS.map((l, i) => ({i, y: l[0], t: l[1], en: l[2], c: l[3], p: l[4], d: l[5], q: l[6] || l[1], de: (EN.LAWS || [])[i]}));
const lT = l => PN(l.t, l.en), lcat = c => T(c, (EN.LAWCATS || {})[c]);
const PP = PEOPLE.map((h, i) => ({i, n: h[0], en: h[1], b: h[2], dd: h[3], c: h[4], p: h[5], d: h[6], q: h[7] || h[0], de: (EN.PEOPLE || [])[i]}));
const hN = h => PN(h.n, h.en), hcat = c => T(c, (EN.PCATS || {})[c]);
const ppEn = new Map(PP.map(h => [h.en, h]));
const WD = WORLD.map((w, i) => ({i, y: w[0], r: w[1], t: w[2], q: w[3] || w[2], te: (EN.WORLD || [])[i]}));
const wreg = r => T(r, (EN.WREG || {})[r]);
const ST = (window.STORIES || []).slice().sort((a, b) => a.y - b.y);
const STi = Object.fromEntries(ST.map(s => [s.id, s]));
const MD = window.MEDIA || [];
const GR = window.GRAPHS || [];

// 同期中国
const CNEN = {'三皇五帝（传说时代）':'Three Sovereigns and Five Emperors (legend)','夏朝':'Xia','商朝（殷）':'Shang','西周':'Western Zhou','东周':'Eastern Zhou','秦朝':'Qin','西汉（前汉）':'Western Han','新朝':'Xin','东汉（后汉）':'Eastern Han','三国·魏':'Cao Wei','西晋':'Western Jin','东晋':'Eastern Jin','南朝·宋':'Liu Song','南朝·齐':'Southern Qi','南朝·梁':'Liang','南朝·陈':'Chen','隋朝':'Sui','唐朝（含武周）':'Tang','五代·后梁':'Later Liang','五代·后唐':'Later Tang','五代·后晋':'Later Jin','五代·后汉':'Later Han','五代·后周':'Later Zhou','北宋':'Northern Song','南宋':'Southern Song','元朝（含大蒙古国）':'Yuan','明朝':'Ming','清朝（含后金）':'Qing','中华民国（大陆时期）':'Republic of China','中华人民共和国':"People's Republic of China",'三国·蜀（汉）':'Shu Han','三国·吴':'Eastern Wu','北朝·北魏':'Northern Wei','辽朝（契丹）':'Liao','金朝（女真）':'Jin (Jurchen)','西夏（大夏）':'Western Xia'};
const cnDyn = y => CN_DYN.filter(d => d[1] <= y && (d[2] ?? NOW + 1) > y);
const cnName = n => NB(n, CNEN[n]);
const cnBox = (a, b) => {
  const y = Math.round((a + b) / 2), ds = [...new Map([a, y, b].flatMap(cnDyn).map(d => [d[0], d])).values()];
  let h = `<div class="cn"><div class="cnh">${T('同期中国', 'China at the time')}</div>`;
  if (!ds.length) h += `<div>${a < -2070 ? T('中国处于新石器时代或传说时代（仰韶、龙山等文化）', 'China was in the Neolithic / legendary age (Yangshao, Longshan cultures)') : '—'}</div>`;
  else h += `<div>${ds.map(d => `<a href="${wikiUrl('zh', d[0].replace(/（.*?）/, ''))}" target="_blank" rel="noopener">${cnName(d[0])}</a><span class="small">（${esc(span(d[1], d[2], d[1] < -1000, d[2] == null))}）</span>`).join(T('、', ', '))}</div>`;
  const es = CN_EMP.filter(r => r[2] <= b && (r[3] ?? NOW) >= a);
  if (es.length && b - a <= 120 && LANG !== 'en') h += `<div class="small" style="margin-top:4px">当时中国君主／领导人：${es.slice(0, 8).map(r => esc(r[4] + (/[帝王汗宗祖]/.test(r[0].slice(-1)) || r[0].length < 6 ? r[0] : r[1]))).join('、')}${es.length > 8 ? '等' : ''}</div>`;
  return h + '</div>';
};
const worldIn = (a, b, n) => { const w = WD.filter(x => x.y >= a && x.y <= b); if (!n || w.length <= n) return w; const st = (w.length - 1) / (n - 1); return Array.from({length: n}, (_, k) => w[Math.round(k * st)]); };
const wItem = (x, cls) => `<button type="button" class="${cls || 'wi'}" data-wl="${LANG === 'en' ? 'en' : 'zh'}" data-wt="${esc(LANG === 'en' ? (x.te || x.q) : x.q)}"><b>${esc(fy(x.y))}</b><span class="tag r${WREG.indexOf(x.r)}">${esc(wreg(x.r))}</span>${NB(x.t, x.te)}</button>`;
const worldBox = (a, b, n) => { const w = worldIn(a, b, n); return w.length ? `<h3>${T('同期中国与世界', 'China and the world at the time')}</h3><div class="wl">${w.map(x => wItem(x)).join('')}</div>` : ''; };

// ===== 链接与“在弹窗里阅读” =====
const wikiUrl = (l, q) => `https://${l}.wikipedia.org/${l === 'zh' ? 'zh-cn' : 'wiki'}/Special:Search?search=${enc(q)}&go=Go`;
const brit = q => 'https://www.britannica.com/search?query=' + enc(q);
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + enc(q);
const links = (zh, en, extra) => `<div class="links">
<button type="button" class="rd" data-wl="zh" data-wt="${esc(zh)}">${T('在这里读中文维基', '中文维基 (in page)')}</button>
${en ? `<button type="button" class="rd" data-wl="en" data-wt="${esc(en)}">${T('在这里读英文维基', 'Read English Wikipedia here')}</button>` : ''}</div>
<div class="links small2"><a class="alt" href="${wikiUrl('zh', zh)}" target="_blank" rel="noopener">中文维基 ↗</a>${en ? `<a class="alt" href="${wikiUrl('en', en)}" target="_blank" rel="noopener">English Wikipedia ↗</a><a class="alt" href="${brit(en)}" target="_blank" rel="noopener">${T('大英百科', 'Britannica')} ↗</a><a class="alt" href="${ytSearch(en + ' history')}" target="_blank" rel="noopener">${T('YouTube 搜索', 'YouTube search')} ↗</a>` : ''}${extra || ''}</div>`;
const vidBlock = v => IN_CLAUDE
  ? `<div class="vid"><div class="vcap">▶ ${NB(v[4], v[2])}</div><div class="small">${esc(v[2])} · ${esc(v[3])}</div><a class="btn" href="https://www.youtube.com/watch?v=${esc(v[1])}" target="_blank" rel="noopener">${T('在 YouTube 观看', 'Watch on YouTube')} ↗</a></div>`
  : `<div class="vid"><div class="vcap">▶ ${NB(v[4], v[2])}</div><div class="vbox" data-vid="${esc(v[1])}"><button type="button" class="vplay">${T('点击播放视频', 'Play video')}</button></div><div class="small">${esc(v[2])} · ${esc(v[3])} · <a href="https://www.youtube.com/watch?v=${esc(v[1])}" target="_blank" rel="noopener">${T('在 YouTube 打开', 'Open on YouTube')} ↗</a></div></div>`;
const vids = (list, n) => list.length ? `<h3>${T('视频', 'Videos')}（${list.length}）</h3>${list.slice(0, n || 9).map(vidBlock).join('')}` : '';
const picBlock = (q, l) => q ? `<div class="pics" data-pq="${esc(q)}" data-pl="${l || 'en'}"></div>` : '';

const wcache = new Map();
const wfetch = async url => { const c = new AbortController(); const t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(url, {signal: c.signal}); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(t); } };
const api = l => `https://${l}.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*`;
const resolveTitle = async (l, q) => {
  const k = 't|' + l + '|' + q; if (wcache.has(k)) return wcache.get(k);
  let j = await wfetch(api(l) + '&action=query&redirects=1&titles=' + enc(q));
  const p = j.query && j.query.pages && j.query.pages[0];
  let title = p && !p.missing && !p.invalid ? p.title : null;
  if (!title) { j = await wfetch(api(l) + '&action=query&list=search&srlimit=1&srsearch=' + enc(q)); title = j.query && j.query.search && j.query.search[0] && j.query.search[0].title; }
  wcache.set(k, title || null); return title || null;
};
const SKIPNS = /^(File|Special|Help|Wikipedia|Category|Template|Portal|Talk|User|Module|Draft|文件|特殊|帮助|分类|模板|主题|讨论|用户)[:：]/i;
const cleanHtml = (html, l) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,link,meta,iframe,object,embed,form,input,button,noscript,.mw-editsection,.navbox,.vertical-navbox,.sistersitebox,.metadata,.ambox,.mbox-small,sup.reference,.mw-references-wrap,.reflist,.references,.mw-empty-elt,.noprint,.portalbox,.authority-control').forEach(n => n.remove());
  doc.querySelectorAll('*').forEach(n => { for (const a of [...n.attributes]) { const nm = a.name.toLowerCase(); if (nm.startsWith('on') || nm === 'style' || nm === 'srcset' || nm === 'id') n.removeAttribute(a.name); } });
  doc.querySelectorAll('img').forEach(im => { let s = im.getAttribute('src') || ''; if (s.startsWith('//')) s = 'https:' + s; if (!/^https:\/\/upload\.wikimedia\.org\//.test(s)) { im.remove(); return; } im.setAttribute('src', s); im.setAttribute('loading', 'lazy'); im.removeAttribute('width'); im.removeAttribute('height'); });
  doc.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || '';
    let t = ''; try { t = h.startsWith('/wiki/') ? decodeURIComponent(h.slice(6).split('#')[0]).replace(/_/g, ' ') : ''; } catch (e) { t = ''; }
    if (t && !SKIPNS.test(t)) { a.setAttribute('data-wl', l); a.setAttribute('data-wt', t); a.setAttribute('href', '#'); a.setAttribute('class', 'wl'); }
    else if (/^https?:\/\//.test(h)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
    else a.removeAttribute('href'); });
  doc.querySelectorAll('table').forEach(t => { const w = doc.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.appendChild(t); });
  return doc.body.innerHTML;
};
const loadArticle = async (l, q) => {
  const title = await resolveTitle(l, q); if (!title) throw new Error('notfound');
  const k = 'a|' + l + '|' + title; if (wcache.has(k)) return wcache.get(k);
  const j = await wfetch(api(l) + '&action=parse&prop=text&redirects=1&disableeditsection=1&disablelimitreport=1' + (l === 'zh' ? '&variant=zh-cn&uselang=zh-cn' : '') + '&page=' + enc(title));
  if (!j.parse) throw new Error('parse');
  const res = {title: j.parse.title, html: cleanHtml(j.parse.text, l)}; wcache.set(k, res); return res;
};
const BADIMG = /flag|icon|logo|symbol|commons-|wiki|coat of arms|seal of|locator|signature|question|edit-|ambox|crystal|portal|disambig|\.svg/i;
const loadPics = async box => {
  const q = box.dataset.pq, l = box.dataset.pl || 'en';
  try {
    const title = await resolveTitle(l, q); if (!title) { box.remove(); return; }
    const j = await wfetch(api(l) + '&action=query&redirects=1&generator=images&gimlimit=40&prop=imageinfo&iiprop=url|mime&iiurlwidth=480&titles=' + enc(title));
    const ps = ((j.query && j.query.pages) || []).filter(p => p.imageinfo && /jpeg|png|webp/.test(p.imageinfo[0].mime) && !BADIMG.test(p.title)).slice(0, 10);
    if (!ps.length) { box.remove(); return; }
    box.innerHTML = `<h3>${T('图片（来自维基共享资源）', 'Pictures (Wikimedia Commons)')}</h3><div class="gal">${ps.map(p => { const ii = p.imageinfo[0], cap = p.title.replace(/^(File|文件):/, '').replace(/\.[a-z]+$/i, '').replace(/_/g, ' ');
      return `<button type="button" class="gimg" data-img="${esc(ii.url)}" data-imgt="${esc(cap)}" data-imgp="${esc(ii.descriptionurl)}"><img src="${esc(ii.thumburl)}" alt="${esc(cap)}" loading="lazy"></button>`; }).join('')}</div><p class="small">${T('点图片可放大。图片版权归各自作者，放大后可点开查看许可。', 'Tap a picture to enlarge. Each picture belongs to its author; open the file page for its licence.')}</p>`;
    box.querySelectorAll('img').forEach(im => { im.onerror = () => im.parentElement.remove(); });
  } catch (e) { box.remove(); }
};

// ===== 主题 =====
const setTheme = dark => {
  document.documentElement.classList.toggle('dark', dark);
  $('themeBtn').textContent = dark ? T('浅色', 'Light') : T('深色', 'Dark');
  $('themeBtn').setAttribute('aria-pressed', dark);
  try { localStorage.setItem('uk-theme', dark ? 'dark' : 'light'); } catch (e) {}
};
let dark0 = false; try { dark0 = localStorage.getItem('uk-theme') === 'dark'; } catch (e) {}
setTheme(dark0);
$('themeBtn').onclick = () => setTheme(!document.documentElement.classList.contains('dark'));

// ===== 标签 =====
const VIEWS = [...$('tabs').children].map(b => b.dataset.v);
let curView = 'overview', gw = 0;
const show = v => {
  if (!VIEWS.includes(v)) v = 'overview';
  curView = v;
  for (const x of VIEWS) $('v-' + x).classList.toggle('on', x === v);
  for (const b of $('tabs').children) { const on = b.dataset.v === v; b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
  if (v === 'timeline') { gw = 0; drawGantt(); }
  if (v === 'map') drawMap();
  if (v === 'graphs') drawGraph();
};
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; location.hash = b.dataset.v; window.scrollTo({top: 0}); };
addEventListener('hashchange', () => show(location.hash.slice(1)));

// ===== 静态文字 =====
const applyStatic = () => {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-CN';
  document.querySelectorAll('[data-en]').forEach(el => { if (el.dataset.zh == null) el.dataset.zh = el.textContent; el.textContent = LANG === 'en' ? el.dataset.en : el.dataset.zh; });
  document.querySelectorAll('[data-ph-en]').forEach(el => { if (el.dataset.phZh == null) el.dataset.phZh = el.placeholder; el.placeholder = LANG === 'en' ? el.dataset.phEn : el.dataset.phZh; });
  document.title = T('英国历代全史', 'A Complete History of Britain');
  for (const b of $('langs').children) b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
};

// ===== 总览 =====
const LINE = ['iron', 'roman', 'subrom', 'heptarchy', 'aseng', 'norman', 'plant', 'lanc', 'york', 'tudor', 'stuart', 'cw', 'stuart2', 'hanover', 'saxe', 'windsor'];
const drawOverview = () => {
  $('ribbon').innerHTML = LINE.map(id => { const d = D[id]; const n = yrs(d.s, d.e);
    return `<button type="button" data-d="${id}" style="background:${col(d)};flex:${Math.sqrt(n).toFixed(2)} 1 0" aria-label="${esc(pF(d))}"><b>${esc(pT(d))}</b><i>${esc(fy(d.s, d.approx))}</i></button>`; }).join('');
  $('legend').innerHTML = GROUPS.map(g => `<span style="--c:${g.c}">${gN(g)}</span>`).join('');
  const SL = [[PER.length, '个时期与王朝', 'periods & dynasties'], [RL.length, '位君主与统治者', 'monarchs & rulers'], [PMS.length, '位首相', 'prime ministers'], [EV.length, '件历史大事', 'events'], [ST.length, '个历史故事', 'stories'], [LW.length, '部法律与改革', 'laws & reforms'], [PP.length, '位历史名人', 'famous people'], [GR.length, '张人物关系图', 'relationship charts']];
  $('stats').innerHTML = SL.map(([a, z, e]) => `<div class="stat"><b>${a}</b><span>${T(z, e)}</span></div>`).join('');
  const curK = RL.find(r => r.p === 'windsor' && r.e == null), curP = PMS.find(p => p.cur);
  $('today').innerHTML = `<h3>${T('今日英国', 'The UK today')}</h3><div class="facts">
<div><span>${T('国名', 'Country')}</span>${NB('大不列颠及北爱尔兰联合王国', 'United Kingdom of Great Britain and Northern Ireland')}</div><div><span>${T('首都', 'Capital')}</span>${NB('伦敦', 'London')}</div>
<div><span>${T('国王', 'King')}</span><button type="button" class="lnk" data-r="${curK.i}">${NB(curK.t, curK.te)}</button>（${T(curK.s + '年起', 'since ' + curK.s)}）</div>
<div><span>${T('首相', 'Prime Minister')}</span><button type="button" class="lnk" data-p="${curP.i}">${NB(curP.n, curP.en)}</button>（${esc(ptN(curP.pt))}，${T(fdate(curP.terms.at(-1).a) + '起', 'since ' + fdate(curP.terms.at(-1).a))}）</div>
<div class="w"><span>${T('组成部分', 'Nations')}</span>${T('英格兰（伦敦）、苏格兰（爱丁堡）、威尔士（加的夫）、北爱尔兰（贝尔法斯特）', 'England (London), Scotland (Edinburgh), Wales (Cardiff), Northern Ireland (Belfast)')}</div></div>
<p class="small">${T(`首相信息核对于2026年12月：基尔·斯塔默2026年7月20日卸任，安迪·伯纳姆接任，为第${curP.no}位首相。`, `Checked December 2026: Keir Starmer left office on 20 July 2026 and Andy Burnham became the ${ord(curP.no)} prime minister.`)}</p>`;
  $('groups').innerHTML = GROUPS.map(g => { const ds = PER.filter(d => d.g === g.id);
    const s = Math.min(...ds.map(d => d.s)), e = ds.some(d => d.e == null) ? null : Math.max(...ds.map(d => d.e));
    const nr = RL.filter(r => D[r.p].g === g.id).length, ne = EV.filter(x => D[x.p].g === g.id).length;
    return `<div class="gcard" style="--c:${g.c}"><h4>${gN(g)}</h4><div class="small">${esc(span(s, e, g.id === 'pre', true))} · ${T(`${ds.length}个时期 · ${nr}位君主 · ${ne}件大事`, `${ds.length} periods · ${nr} rulers · ${ne} events`)}</div><div class="chips">${ds.map(d => `<button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button>`).join('')}</div></div>`; }).join('');
  $('ovStories').innerHTML = ST.map(s => `<button type="button" class="chip" data-s="${s.id}">${esc(fy(s.y, s.y < 0))} ${esc(PN(s.zh, s.en))}</button>`).join('');
};

// ===== 时间轴 =====
const SEG = [[-900000, -10000, 60 / 890000], [-10000, -800, .012], [-800, 43, .06], [43, 1066, .7], [1066, 1714, 1.2], [1714, NOW + 1, 2]];
const Y = y => { let p = 0; for (const [a, b, k] of SEG) { if (y <= b) return p + (Math.max(y, a) - a) * k; p += (b - a) * k; } return p; };
const LANES = [[['英格兰·不列颠', 'England / Britain'], ['palaeo', 'meso', 'neo', 'bronze', 'iron', 'roman', 'subrom', 'heptarchy', 'aseng', 'norman', 'plant', 'lanc', 'york', 'tudor', 'stuart', 'cw', 'stuart2', 'hanover', 'saxe', 'windsor']],
  [['肯特·维京', 'Kent / Vikings'], ['kent', 'danelaw', 'danish']], [['埃塞克斯', 'Essex'], ['essex']], [['萨塞克斯', 'Sussex'], ['sussex']], [['东盎格利亚', 'East Anglia'], ['eangl']], [['麦西亚', 'Mercia'], ['mercia']], [['诺森布里亚', 'Northumbria'], ['northumbria']], [['威塞克斯', 'Wessex'], ['wessex']], [['苏格兰', 'Scotland'], ['picts', 'alba', 'dunkeld', 'bruce', 'stewart']], [['威尔士', 'Wales'], ['wales']]];
const TICKS = [-900000, -10000, -4000, -2500, -800, 43, 410, 600, 800, 927, 1066, 1200, 1300, 1400, 1485, 1603, 1707, 1800, 1900, 2000];
const drawGantt = () => {
  const g = $('gantt'); const W = g.clientWidth; if (!W || W === gw) return; gw = W;
  const ax = 62, lw = (W - ax) / LANES.length, top0 = 34, H = Y(NOW + 1) + top0 + 10;
  g.style.height = H + 'px';
  let h = LANES.map(([n], k) => `<div class="lh" style="left:${(ax + k * lw).toFixed(1)}px;width:${(lw - 3).toFixed(1)}px">${esc(T(...n))}</div>`).join('');
  h += TICKS.map(t => `<div class="tick" style="top:${(Y(t) + top0).toFixed(1)}px"><span>${esc(fy(t))}</span></div>`).join('');
  LANES.forEach(([, ids], k) => { for (const id of ids) { const d = D[id];
    const top = Y(d.s) + top0, ht = Math.max(16, Y(d.e ?? NOW) + top0 - top), tiny = ht < 36;
    h += `<button type="button" class="bar${d.period ? ' period' : ''}${tiny ? ' tiny' : ''}" data-d="${d.id}" style="top:${top.toFixed(1)}px;height:${ht.toFixed(1)}px;left:${(ax + k * lw).toFixed(1)}px;width:${(lw - 3).toFixed(1)}px;background-color:${col(d)}" aria-label="${esc(pF(d) + ' ' + span(d.s, d.e, d.approx, d.id === 'windsor'))}"><b>${esc(pT(d))}</b>${tiny ? '' : esc(span(d.s, d.e, d.approx, d.id === 'windsor'))}</button>`; } });
  g.innerHTML = h;
};
new ResizeObserver(() => { if ($('v-timeline').classList.contains('on')) { gw = 0; drawGantt(); } }).observe($('gantt'));

// ===== 时期 =====
const drawPeriods = () => { $('perList').innerHTML = GROUPS.map(g => `<div class="ghead" style="--c:${g.c}">${gN(g)}</div><div class="dgrid">${PER.filter(d => d.g === g.id).map(d => {
  const n = yrs(d.s, d.e), nr = byPer(d.id).length;
  return `<button type="button" class="dcard" style="--c:${col(d)}" data-d="${d.id}"><h4>${NB(d.full, d.E.full)}</h4><div class="yr">${esc(span(d.s, d.e, d.approx, d.id === 'windsor'))} · ${esc((d.approx && LANG !== 'en' ? '约' : '') + nYrs(n))}</div><div class="meta">${LANG === 'zh' ? esc(d.en) + '<br>' : ''}${d.period ? T('时期', 'Period') : T('开国：', 'Founder: ') + esc(DT(d.f, d.E.f))}${nr ? T(' · 收录' + nr + '位统治者', ` · ${nr} rulers`) : ''}</div></button>`; }).join('')}</div>`).join(''); };

// ===== 君主 =====
const rRow = r => { const d = D[r.p];
  return `<button type="button" class="row" style="--c:${col(d)}" data-r="${r.i}"><span><span class="t">${NB(r.t, r.te)}</span><span class="s">${LANG === 'zh' ? esc(r.en) + ' · ' : ''}${esc(life(r.b, r.dd))}</span></span><span class="y"><b>${esc(span(r.s, r.e, r.ap, r.p === 'windsor'))}</b>${esc(reignTxt(r))}</span></button>`; };
const drawRulers = () => {
  const q = $('rq').value.trim().toLowerCase(), k = $('rk').value, so = $('rs').value;
  let list = RL.filter(r => (!k || KR[r.p].includes(k)) && (!q || [r.t, r.en, r.te, r.note, r.ne, D[r.p].n].join(' ').toLowerCase().includes(q)));
  $('rcount').textContent = T(`共 ${list.length} 位`, `${list.length} rulers`);
  if (so === 'l') { list = list.filter(r => reign(r) != null && !r.ap).sort((a, b) => reign(b) - reign(a)); $('rulerList').innerHTML = `<div class="rlist">${list.map(rRow).join('')}</div>`; return; }
  let h = '', cur = '';
  for (const r of list) { if (r.p !== cur) { if (cur) h += '</div>'; cur = r.p; const d = D[cur]; h += `<div class="ghead" style="--c:${col(d)}">${NB(d.full, d.E.full)}<span class="small">${esc(span(d.s, d.e, d.approx, d.id === 'windsor'))}</span></div><div class="rlist">`; } h += rRow(r); }
  if (cur) h += '</div>';
  $('rulerList').innerHTML = h || `<p class="small">${T('没有找到匹配的君主。', 'No matching rulers.')}</p>`;
};
for (const id of ['rq', 'rk', 'rs']) $(id).addEventListener('input', drawRulers);

// ===== 首相 =====
const P0 = 1721, P1 = NOW + 1;
let ppt = '';
const drawPMTab = () => {
  $('pmBand').innerHTML = `<div class="pband">${termList.map(t => { const a = +t.a.slice(0, 4) + (+t.a.slice(5, 7) - 1) / 12, b = +t.b.slice(0, 4) + (+t.b.slice(5, 7) - 1) / 12;
    return `<button type="button" data-p="${t.p.i}" title="${esc(pmN(t.p))}" aria-label="${esc(pmN(t.p) + ' ' + t.a.slice(0, 4))}" style="left:${((a - P0) / (P1 - P0) * 100).toFixed(2)}%;width:${Math.max(.25, (b - a) / (P1 - P0) * 100).toFixed(2)}%;background:${ptC(t.p.pt)}"></button>`; }).join('')}</div><div class="paxis">${[1721, 1800, 1900, 2000].map(y => `<span style="left:${((y - P0) / (P1 - P0) * 100).toFixed(1)}%">${y}</span>`).join('')}</div>
  <div class="legend">${[...new Set(PMS.map(p => p.pt))].map(k => `<span style="--c:${ptC(k)}">${esc(ptN(k))}</span>`).join('')}</div>`;
  $('pparty').innerHTML = ['', ...new Set(PMS.map(p => p.pt))].map(k => `<button type="button" class="chip${k === ppt ? ' sel' : ''}" data-pt="${k}" aria-pressed="${k === ppt}">${k ? esc(ptN(k)) : T('全部政党', 'All parties')}</button>`).join('');
  drawPMs();
};
const pRow = p => `<button type="button" class="row" style="--c:${ptC(p.pt)}" data-p="${p.i}"><span><span class="t"><span class="no">${p.no}</span>${NB(p.n, p.en)}</span><span class="s">${LANG === 'zh' ? esc(p.en) + ' · ' : ''}${esc(ptN(p.pt))}${p.terms.length > 1 ? T(' · ' + p.terms.length + '次任期', ` · ${p.terms.length} terms`) : ''}</span></span><span class="y"><b>${p.terms.map(t => t.a.slice(0, 4) + '—' + (t.cur ? T('今', 'now') : t.b.slice(0, 4))).join(', ')}</b>${dTxt(p.days)}</span></button>`;
const drawPMs = () => {
  const q = $('pq').value.trim().toLowerCase(), so = $('ps').value;
  let list = PMS.filter(p => (!ppt || p.pt === ppt) && (!q || [p.n, p.en, p.note, p.ne].join(' ').toLowerCase().includes(q)));
  if (so === 'l') list = list.slice().sort((a, b) => b.days - a.days);
  $('pcount').textContent = T(`共 ${list.length} 位`, `${list.length} prime ministers`);
  $('pmList').innerHTML = `<div class="rlist">${list.map(pRow).join('')}</div>`;
  $('ptable').tBodies[0].innerHTML = PMS.map(p => `<tr><td>${p.no}</td><td class="name"><button type="button" data-p="${p.i}">${NB(p.n, p.en)}</button></td><td><span class="dot" style="--c:${ptC(p.pt)}"></span>${esc(ptN(p.pt))}</td><td>${p.terms.map(t => fdate(t.a) + ' — ' + (t.cur ? T('今', 'present') : fdate(t.b))).join('<br>')}</td><td>${dTxt(p.days)}</td></tr>`).join('');
};
$('pparty').onclick = e => { const b = e.target.closest('[data-pt]'); if (!b) return; ppt = b.dataset.pt; drawPMTab(); };
$('pq').addEventListener('input', drawPMs); $('ps').addEventListener('input', drawPMs);

// ===== 大事 =====
let ecat = '';
const evCard = e => { const d = D[e.p];
  return `<button type="button" class="ev" style="--c:${col(d)}" data-e="${e.i}"><div class="yr">${esc(evYear(e))}<span class="tag">${esc(pT(d))}</span><span class="tag">${esc(cat(e.c))}</span></div><div class="tt">${NB(e.t, e.te)}</div><div class="ds">${esc(DT(e.d, e.de))}</div></button>`; };
const drawEventTab = () => {
  const v = $('eg').value; $('eg').innerHTML = `<option value="">${T('全部阶段', 'All eras')}</option>` + GROUPS.map(g => `<option value="${g.id}">${esc(T(g.n, (EN.GROUPS || {})[g.id]))}</option>`).join(''); $('eg').value = v;
  $('ecats').innerHTML = ['', ...CATS].map(c => `<button type="button" class="chip${c === ecat ? ' sel' : ''}" data-c="${c}" aria-pressed="${c === ecat}">${c ? esc(cat(c)) : T('全部类别', 'All types')}</button>`).join('');
  drawEvents();
};
const drawEvents = () => {
  const q = $('eq').value.trim().toLowerCase(), g = $('eg').value;
  const list = EV.filter(e => (!ecat || e.c === ecat) && (!g || D[e.p].g === g) && (!q || [e.t, e.d, e.te, e.de, D[e.p].n, e.pl].join(' ').toLowerCase().includes(q)));
  $('ecount').textContent = T(`共 ${list.length} 件`, `${list.length} events`);
  $('evList').innerHTML = list.map(evCard).join('') || `<p class="small">${T('没有找到匹配的事件。', 'No matching events.')}</p>`;
};
$('ecats').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; ecat = b.dataset.c; drawEventTab(); };
$('eq').addEventListener('input', drawEvents); $('eg').addEventListener('input', drawEvents);

// ===== 故事 =====
const drawStories = () => {
  $('storyList').innerHTML = `<div class="dgrid">${ST.map(s => { const d = D[s.p];
    return `<button type="button" class="dcard" style="--c:${col(d)}" data-s="${s.id}"><h4>${NB(s.zh, s.en)}</h4><div class="yr">${esc(fy(s.y, s.y < 0))} · ${esc(pT(d))}${s.legend ? ` <span class="tag lg">${T('传说', 'legend')}</span>` : ''}</div><div class="meta ds">${esc(DT(s.tzh, s.ten).split('\n')[0])}</div></button>`; }).join('')}</div>`;
  const byP = PER.filter(d => MD.some(m => m[0] === d.id));
  $('videoList').innerHTML = (IN_CLAUDE ? `<div class="note">${T('Claude 预览不允许在页面里播放视频，请点按钮在 YouTube 打开；在本页的 GitHub 网页版可以直接播放。', 'This Claude preview cannot play videos in the page. Use the buttons to open YouTube, or use the GitHub version of this page.')}</div>` : '') +
    byP.map(d => `<div class="ghead" style="--c:${col(d)}">${NB(d.full, d.E.full)}</div>${MD.filter(m => m[0] === d.id).map(vidBlock).join('')}`).join('');
};

// ===== 关系图 =====
let gi = 0;
const EK = {parent:['#57534e', '父母—子女', 'parent → child', ''], spouse:['#be185d', '夫妻', 'married', ''], sibling:['#0f766e', '兄弟姐妹', 'siblings', '6 4'], kin:['#8c6a2f', '亲属', 'relatives', '2 5'], succ:['#b7791f', '继位', 'succeeded by', '10 5'], rival:['#b8281f', '敌对／争位', 'rivals', '8 4'], killed:['#7f1d1d', '杀死／处死', 'killed / executed', '']};
const nodeAttr = n => { const r = byEn.get(n.en); if (r) return `data-r="${r.i}"`; const h = ppEn.get(n.en); if (h) return `data-h="${h.i}"`; return `data-wl="${LANG === 'en' ? 'en' : 'zh'}" data-wt="${esc(LANG === 'en' ? n.en : n.zh)}"`; };
const drawGraph = () => {
  const g = GR[gi]; if (!g) return;
  for (const b of $('graphPick').children) { const on = +b.dataset.gi === gi; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }
  const CW = 150, CH = 118, BW = 136, BH = 66, mx = Math.max(...g.nodes.map(n => n.x)) + 1, my = Math.max(...g.nodes.map(n => n.y)) + 1;
  const W = mx * CW + 10, H = my * CH + 10, pos = {};
  for (const n of g.nodes) pos[n.id] = {x: 5 + n.x * CW + (CW - BW) / 2, y: 5 + n.y * CH + 8, n};
  let s = `<svg class="gsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(PN(g.zh, g.en))}"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="context-stroke"/></marker></defs>`;
  const lab = [];
  for (const e of g.edges) { const a = pos[e.a], b = pos[e.b]; if (!a || !b) continue; const k = EK[e.t] || EK.kin;
    let d, lx, ly;
    if (e.t === 'parent' && b.y > a.y) { const x1 = a.x + BW / 2, y1 = a.y + BH, x2 = b.x + BW / 2, y2 = b.y, ym = y2 - 18; d = `M${x1},${y1}V${ym}H${x2}V${y2}`; lx = (x1 + x2) / 2; ly = ym - 4; }
    else if (a.y === b.y) { const L = a.x < b.x ? a : b, R = a.x < b.x ? b : a, yy = a.y + BH / 2 + (e.t === 'spouse' ? 0 : (e.t === 'rival' || e.t === 'killed') ? 16 : -16); d = `M${L.x + BW},${yy}H${R.x}`; lx = (L.x + BW + R.x) / 2; ly = yy - 5; }
    else { const x1 = a.x + BW / 2, y1 = a.y + (b.y > a.y ? BH : 0), x2 = b.x + BW / 2, y2 = b.y + (b.y > a.y ? 0 : BH); d = `M${x1},${y1}C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`; lx = (x1 + x2) / 2; ly = (y1 + y2) / 2; }
    s += `<path d="${d}" fill="none" stroke="${k[0]}" stroke-width="${e.t === 'spouse' ? 3 : 2.2}" ${k[3] ? `stroke-dasharray="${k[3]}"` : ''} ${['succ', 'killed', 'rival'].includes(e.t) ? 'marker-end="url(#ar)"' : ''}/>`;
    const tx = LANG === 'en' ? e.en : e.zh; if (tx) lab.push(`<text x="${lx.toFixed(0)}" y="${ly.toFixed(0)}" class="el" text-anchor="middle" fill="${k[0]}">${esc(tx)}</text>`); }
  s += lab.join('');
  for (const id in pos) { const {x, y, n} = pos[id]; const lk = byEn.get(n.en) || ppEn.get(n.en);
    s += `<g class="gn" ${nodeAttr(n)} role="button" tabindex="0" aria-label="${esc(PN(n.zh, n.en))}"><rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="10" class="gbx${n.k === 'm' ? ' km' : ''}${lk ? '' : ' kx'}"/><text x="${x + BW / 2}" y="${y + 22}" text-anchor="middle" class="nl">${esc(PN(n.zh, n.en).slice(0, 16))}</text>${LANG === 'bi' ? `<text x="${x + BW / 2}" y="${y + 38}" text-anchor="middle" class="ns">${esc(n.en.slice(0, 22))}</text>` : ''}<text x="${x + BW / 2}" y="${y + (LANG === 'bi' ? 55 : 44)}" text-anchor="middle" class="ns">${esc(DT(n.szh, n.sen).slice(0, 22))}</text></g>`; }
  s += '</svg>';
  $('graphBox').innerHTML = s;
  $('graphInfo').innerHTML = `<h3>${NB(g.zh, g.en)}</h3>${DESC(g.dzh, g.den)}<div class="legend">${Object.values(EK).map(v => `<span style="--c:${v[0]}">${esc(T(v[1], v[2]))}</span>`).join('')}<span style="--c:#a8a29e">${T('灰框：本页未收录，点开读维基', 'grey box: not in this page, opens Wikipedia')}</span></div>`;
  const nm = Object.fromEntries(g.nodes.map(n => [n.id, n]));
  $('graphRows').innerHTML = `<h3>${T('关系列表', 'All relationships')}</h3><div class="scroll"><table><thead><tr><th>${T('人物', 'Person')}</th><th>${T('关系', 'Relation')}</th><th>${T('人物', 'Person')}</th></tr></thead><tbody>${g.edges.map(e => `<tr><td class="name"><button type="button" ${nodeAttr(nm[e.a])}>${NB(nm[e.a].zh, nm[e.a].en)}</button></td><td>${esc(LANG === 'en' ? (e.en || EK[e.t][2]) : (e.zh || EK[e.t][1]))}</td><td class="name"><button type="button" ${nodeAttr(nm[e.b])}>${NB(nm[e.b].zh, nm[e.b].en)}</button></td></tr>`).join('')}</tbody></table></div>`;
};
$('graphPick').onclick = e => { const b = e.target.closest('[data-gi]'); if (!b) return; gi = +b.dataset.gi; drawGraph(); };
$('graphBox').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.gn')) { e.preventDefault(); e.target.closest('.gn').dispatchEvent(new MouseEvent('click', {bubbles: true})); } });

// ===== 法律 =====
let lc = '';
const LCOL = ['#b8281f', '#1e40af', '#6b4c9a', '#0f766e', '#b7791f', '#57534e', '#2f6f6a'];
const drawLawTab = () => { $('lcats').innerHTML = ['', ...LAWCATS].map(c => `<button type="button" class="chip${c === lc ? ' sel' : ''}" data-lc="${c}" aria-pressed="${c === lc}">${c ? esc(lcat(c)) : T('全部类别', 'All types')}</button>`).join(''); drawLaws(); };
const drawLaws = () => {
  const q = $('lq').value.trim().toLowerCase();
  const list = LW.filter(l => (!lc || l.c === lc) && (!q || [l.t, l.en, l.d, l.de].join(' ').toLowerCase().includes(q)));
  $('lcount').textContent = T(`共 ${list.length} 项`, `${list.length} items`);
  $('lawList').innerHTML = list.map(l => `<button type="button" class="ev" style="--c:${LCOL[LAWCATS.indexOf(l.c)]}" data-l="${l.i}"><div class="yr">${esc(fy(l.y))}<span class="tag">${esc(lcat(l.c))}</span><span class="tag">${esc(pT(D[l.p]))}</span></div><div class="tt">${LANG === 'en' ? esc(l.en) : esc(l.t) + ` <span class="small">${esc(l.en)}</span>`}</div><div class="ds">${esc(DT(l.d, l.de))}</div></button>`).join('') || `<p class="small">${T('没有找到。', 'Nothing found.')}</p>`;
};
$('lcats').onclick = e => { const b = e.target.closest('[data-lc]'); if (!b) return; lc = b.dataset.lc; drawLawTab(); };
$('lq').addEventListener('input', drawLaws);

// ===== 名人 =====
let hc = '';
const HCOL = ['#b8281f', '#57534e', '#0f766e', '#b7791f', '#6b4c9a', '#1e40af', '#2f6f6a', '#be185d', '#9a3412', '#8c6a2f', '#15803d'];
const drawPeopleTab = () => { $('hcats').innerHTML = ['', ...PCATS].map(c => `<button type="button" class="chip${c === hc ? ' sel' : ''}" data-hc="${c}" aria-pressed="${c === hc}">${c ? esc(hcat(c)) + `<span class="small"> ${PP.filter(h => h.c === c).length}</span>` : T('全部', 'All')}</button>`).join(''); drawPeople(); };
const drawPeople = () => {
  const q = $('hq').value.trim().toLowerCase();
  const list = PP.filter(h => (!hc || h.c === hc) && (!q || [h.n, h.en, h.d, h.de].join(' ').toLowerCase().includes(q)));
  $('hcount').textContent = T(`共 ${list.length} 位`, `${list.length} people`);
  $('peopleList').innerHTML = `<div class="dgrid">${list.map(h => `<button type="button" class="dcard" style="--c:${HCOL[PCATS.indexOf(h.c)]}" data-h="${h.i}"><h4>${NB(h.n, h.en)}</h4><div class="yr">${LANG === 'zh' ? esc(h.en) : ''}</div><div class="meta">${esc(life(h.b, h.dd))} · ${esc(hcat(h.c))}</div></button>`).join('')}</div>`;
};
$('hcats').onclick = e => { const b = e.target.closest('[data-hc]'); if (!b) return; hc = b.dataset.hc; drawPeopleTab(); };
$('hq').addEventListener('input', drawPeople);

// ===== 同期 =====
const drawWorldTab = () => {
  const v = $('wg').value || 'tud';
  $('wg').innerHTML = GROUPS.map(g => `<option value="${g.id}">${esc(T(g.n, (EN.GROUPS || {})[g.id]))}</option>`).join(''); $('wg').value = v;
  drawWorld();
  $('cnTable').tBodies[0].innerHTML = PER.filter(d => d.s > -5000).map(d => { const e = d.e ?? NOW, ds = [...new Map([d.s, Math.round((d.s + e) / 2), e - 1].flatMap(cnDyn).map(x => [x[0], x])).values()];
    return `<tr><td class="name"><button type="button" data-d="${d.id}">${esc(pT(d))}</button></td><td>${esc(span(d.s, d.e, d.approx, d.id === 'windsor'))}</td><td>${ds.length ? ds.map(x => cnName(x[0])).join(T('、', ', ')) : esc(d.s < -2070 ? T('新石器时代／传说时代', 'Neolithic / legendary age') : '—')}</td></tr>`; }).join('');
};
const drawWorld = () => {
  const g = $('wg').value, ds = PER.filter(d => d.g === g), a = Math.min(...ds.map(d => d.s)), b = Math.max(...ds.map(d => d.e ?? NOW));
  const items = [...EV.filter(e => D[e.p].g === g).map(e => ({y: e.s, k: 'uk', e})), ...WD.filter(w => w.y >= a && w.y < b + (g === 'mod' ? 1 : 0)).map(w => ({y: w.y, k: 'w', w}))].sort((x, y) => x.y - y.y || (x.k === 'uk' ? -1 : 1));
  $('worldList').innerHTML = `<p class="small">${esc(span(a, b === NOW ? null : b, g === 'pre', true))}：${T(`英国大事 ${items.filter(x => x.k === 'uk').length} 件，同期中国与世界 ${items.filter(x => x.k === 'w').length} 件`, `${items.filter(x => x.k === 'uk').length} British events, ${items.filter(x => x.k === 'w').length} in China and the world`)}</p>` + items.map(x => x.k === 'uk'
    ? `<button type="button" class="wrow uk" data-e="${x.e.i}"><b>${esc(evYear(x.e))}</b><span class="tag ruk">${T('英国', 'Britain')}</span>${NB(x.e.t, x.e.te)}</button>`
    : wItem(x.w, 'wrow')).join('');
};
$('wg').addEventListener('input', drawWorld);

// ===== 地图 =====
const K = GEO.k, PX = (lon, lat) => [((lon + 11) * K * 100), ((61 - lat) * 100)];
const UNITS = ['Ireland', 'NIreland', 'England', 'Wales', 'Scotland', 'IoM'];
const MODERN = [['伦敦', 'London', -0.13, 51.51], ['爱丁堡', 'Edinburgh', -3.19, 55.95], ['加的夫', 'Cardiff', -3.18, 51.48], ['贝尔法斯特', 'Belfast', -5.93, 54.60], ['都柏林', 'Dublin', -6.26, 53.35], ['曼彻斯特', 'Manchester', -2.24, 53.48], ['伯明翰', 'Birmingham', -1.90, 52.48], ['格拉斯哥', 'Glasgow', -4.25, 55.86], ['约克', 'York', -1.08, 53.96], ['因弗内斯', 'Inverness', -4.22, 57.48], ['普利茅斯', 'Plymouth', -4.14, 50.37], ['利物浦', 'Liverpool', -2.98, 53.41], ['阿伯丁', 'Aberdeen', -2.10, 57.15], ['纽卡斯尔', 'Newcastle', -1.61, 54.97]];
const base = fill => UNITS.map(u => { const c = fill && fill[u === 'IoM' ? 'England' : u]; return `<path d="${GEO.p[u]}" class="land" style="fill:${c || 'var(--landc)'};${c ? 'fill-opacity:.55' : ''}"/>`; }).join('');
let mapI = MAPS.length - 1, showModern = true, vb = [0, 0, GEO.w, GEO.h];
const plN = i => PN(PL[i][0], (EN.PL || [])[i]?.[0]), plM = i => PN(PL[i][2], (EN.PL || [])[i]?.[1]);
const mE = m => (EN.MAPS || {})[m.id] || {};
const svgOpen = (v, cls) => `<svg class="${cls}" viewBox="${v.join(' ')}" xmlns="http://www.w3.org/2000/svg" role="img">`;
const FILLN = {
  m_rom:{'#9a3412':['罗马不列颠尼亚行省', 'Roman province of Britannia']}, m_1066:{'#1e40af':['英格兰王国', 'Kingdom of England'], '#0369a1':['苏格兰王国', 'Kingdom of Scotland'], '#b45309':['威尔士诸王公', 'Welsh princes']},
  m_1300:{'#1e40af':['英格兰王国', 'Kingdom of England'], '#3b5bdb':['被征服的威尔士', 'Conquered Wales'], '#0369a1':['苏格兰王国', 'Kingdom of Scotland']},
  m_1603:{'#b8281f':['英格兰王国（含威尔士）', 'Kingdom of England (with Wales)'], '#1e3a8a':['苏格兰王国', 'Kingdom of Scotland'], '#15803d':['爱尔兰王国', 'Kingdom of Ireland']},
  m_1707:{'#6b4c9a':['大不列颠王国', 'Kingdom of Great Britain'], '#15803d':['爱尔兰王国', 'Kingdom of Ireland']}, m_1801:{'#6b4c9a':['大不列颠及爱尔兰联合王国', 'United Kingdom of Great Britain and Ireland']},
  m_now:{'#0f766e':['英格兰', 'England'], '#b45309':['威尔士', 'Wales'], '#1e3a8a':['苏格兰', 'Scotland'], '#7c3aed':['北爱尔兰', 'Northern Ireland'], '#d6d3d1':['爱尔兰共和国（独立国家）', 'Republic of Ireland (independent)']}};
const drawMap = () => {
  const m = MAPS[mapI], me = mE(m);
  $('mapEras').innerHTML = MAPS.map((x, i) => `<button type="button" class="chip${i === mapI ? ' sel' : ''}" data-mi="${i}" aria-pressed="${i === mapI}">${esc(PN(x.n, mE(x).n))}</button>`).join('');
  let s = svgOpen(vb, 'map') + base(m.fill);
  for (const [n, lon, lat, r, c] of m.labels) { const [x, y] = PX(lon, lat); s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(r * K * 100).toFixed(0)}" ry="${(r * 100 * .8).toFixed(0)}" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-width="2" stroke-dasharray="6 4"/>`; }
  for (const id of m.lines) { const L = LINES[id]; s += `<polyline points="${L.pts.map(p => PX(...p).map(v => v.toFixed(0)).join(',')).join(' ')}" fill="none" stroke="${L.c}" stroke-width="${/长城|堤/.test(L.n) ? 5 : 3}" stroke-linecap="round" ${/道路|大道/.test(L.n) ? 'stroke-dasharray="10 6"' : ''}/>`; }
  m.labels.forEach(([n, lon, lat], k) => { const [x, y] = PX(lon, lat); s += `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" class="mlab" text-anchor="middle">${esc(PN(n, (me.labels || [])[k]))}</text>`; });
  if (showModern) for (const [n, en, lon, lat] of MODERN) { const [x, y] = PX(lon, lat); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4" class="mdot"/><text x="${(x + 7).toFixed(0)}" y="${(y + 4).toFixed(0)}" class="mmod">${esc(PN(n, en))}</text>`; }
  const ps = PL.map((p, i) => ({p, i})).filter(({p}) => p[6].split(',').some(id => m.pts.split(',').includes(id)));
  for (const {p, i} of ps) { const [x, y] = PX(p[4], p[5]); s += `<g class="mpin" data-x="${i}" role="button" tabindex="0" aria-label="${esc(plN(i) + ' → ' + plM(i))}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="16" fill="transparent"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="8" class="pin"/><text x="${(x + 11).toFixed(0)}" y="${(y - 8).toFixed(0)}" class="mold">${esc(LANG === 'en' ? p[1] : p[0])}</text></g>`; }
  const evs = EV.filter(e => e.pl && LOC[e.pl] && (m.pts.split(',').includes(e.p) || e.p === m.per));
  const seen = new Set(ps.map(({p}) => p[3]));
  for (const e of evs) { if (seen.has(e.pl)) continue; seen.add(e.pl); const [x, y] = PX(LOC[e.pl][1], LOC[e.pl][2]); s += `<g class="mpin" data-e="${e.i}" role="button" tabindex="0" aria-label="${esc(eT(e))}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="16" fill="transparent"/><rect x="${(x - 6).toFixed(0)}" y="${(y - 6).toFixed(0)}" width="12" height="12" class="epin" transform="rotate(45 ${x.toFixed(0)} ${y.toFixed(0)})"/><text x="${(x + 11).toFixed(0)}" y="${(y + 16).toFixed(0)}" class="mev">${esc(eT(e))}</text></g>`; }
  s += '</svg>';
  $('mapBox').innerHTML = s;
  $('mapInfo').innerHTML = `<h3>${esc(PN(m.n, me.n))}：${esc(PN(m.t, me.t))}</h3>${DESC(m.d, me.d)}<div class="chips"><button type="button" class="chip" data-d="${m.per}">${esc(pF(D[m.per]))}</button></div>
${m.lines.length ? `<div class="legend" style="margin-top:8px">${m.lines.map(id => `<span style="--c:${LINES[id].c}">${esc(PN(LINES[id].n, (EN.LINES || {})[id]))}</span>`).join('')}</div>` : ''}
${Object.keys(m.fill).length ? `<div class="legend" style="margin-top:8px">${[...new Set(Object.values(m.fill))].map(c => `<span style="--c:${c}">${esc(T(...(FILLN[m.id]?.[c] || ['', ''])))}</span>`).join('')}</div>` : ''}
${ps.length ? `<h3>${T('本图古今地名', 'Old and modern place names')}（${ps.length}）</h3><div class="rlist">${ps.map(({p, i}) => `<button type="button" class="row" style="--c:#b8281f" data-x="${i}"><span><span class="t">${esc(plN(i))} <span class="small">${esc(p[1])}</span></span><span class="s">${T('今：', 'Today: ')}${esc(plM(i))}（${esc(p[3])}）</span></span><span class="y">›</span></button>`).join('')}</div>` : ''}
${evs.length ? `<h3>${T('本图标出的大事地点', 'Events marked on this map')}</h3><div class="chips">${evs.map(e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(eT(e))}</button>`).join('')}</div>` : ''}`;
};
$('mapEras').onclick = e => { const b = e.target.closest('[data-mi]'); if (!b) return; mapI = +b.dataset.mi; drawMap(); };
$('mModern').onchange = e => { showModern = e.target.checked; drawMap(); };
const clampVb = () => { vb[0] = Math.max(-40, Math.min(GEO.w - vb[2] + 40, vb[0])); vb[1] = Math.max(-40, Math.min(GEO.h - vb[3] + 40, vb[1])); };
const zoom = f => { const [x, y, w] = vb, cx = x + w / 2, cy = y + vb[3] / 2, nw = Math.min(GEO.w, Math.max(120, w * f)), nh = nw * GEO.h / GEO.w; vb = [cx - nw / 2, cy - nh / 2, nw, nh]; clampVb(); drawMap(); };
$('zIn').onclick = () => zoom(.6); $('zOut').onclick = () => zoom(1 / .6); $('zReset').onclick = () => { vb = [0, 0, GEO.w, GEO.h]; drawMap(); };
{ let drag = null; const box = $('mapBox');
  box.addEventListener('pointerdown', e => { if (vb[2] >= GEO.w || e.target.closest('.mpin')) return; drag = {x: e.clientX, y: e.clientY, v: vb.slice(), k: vb[2] / box.clientWidth}; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (!drag) return; vb[0] = drag.v[0] - (e.clientX - drag.x) * drag.k; vb[1] = drag.v[1] - (e.clientY - drag.y) * drag.k; clampVb(); box.querySelector('svg').setAttribute('viewBox', vb.join(' ')); });
  box.addEventListener('pointerup', () => { drag = null; }); box.addEventListener('pointercancel', () => { drag = null; }); }
$('mapBox').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.mpin')) { e.preventDefault(); e.target.closest('.mpin').dispatchEvent(new MouseEvent('click', {bubbles: true})); } });
const miniMap = (lon, lat, label) => { const [x, y] = PX(lon, lat); return `<div class="mini">${svgOpen([0, 0, GEO.w, GEO.h], 'map small')}${base(null)}<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="20" class="pin"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="40" fill="none" stroke="var(--red)" stroke-width="4"/></svg><div class="small">${esc(label)}</div></div>`; };
const drawPlTable = () => { $('plTable').tBodies[0].innerHTML = PL.map((p, i) => `<tr><td class="name"><button type="button" data-x="${i}">${esc(plN(i))}</button><div class="small">${esc(p[1])}</div></td><td>${esc(plM(i))}<div class="small">${esc(p[3])}</div></td><td>${p[6].split(',').slice(0, 3).map(id => esc(pT(D[id]))).join(T('、', ', '))}</td></tr>`).join(''); };

// ===== 图表 =====
const bars = (el, rows, max) => { max = max || Math.max(...rows.map(r => r.v));
  $(el).innerHTML = rows.map(r => `<button type="button" class="brow" style="--c:${r.c}" ${r.a || ''}><span class="lb">${esc(r.l)}</span><span class="tr"><span class="fl" style="display:block;width:${Math.max(1.5, r.v / max * 100).toFixed(1)}%"></span></span><span class="v">${esc(r.t ?? r.v)}</span></button>`).join(''); };
const drawCharts = () => {
  bars('c1', PER.filter(d => !d.period && d.s > 0).map(d => ({l: pT(d), v: yrs(d.s, d.e), c: col(d), a: `data-d="${d.id}"`})));
  bars('c2', realRL.filter(r => reign(r) != null && !r.ap && r.p !== 'roman').sort((a, b) => reign(b) - reign(a)).slice(0, 20).map(r => ({l: rS(r), v: reign(r), c: col(D[r.p]), a: `data-r="${r.i}"`})));
  bars('c3', PMS.slice().sort((a, b) => b.days - a.days).slice(0, 20).map(p => ({l: pmS(p), v: p.days, t: (p.days / 365.25).toFixed(1), c: ptC(p.pt), a: `data-p="${p.i}"`})));
  const byParty = {}; for (const t of termList) byParty[t.p.pt] = (byParty[t.p.pt] || 0) + dayN(t.b) - dayN(t.a);
  bars('c4', Object.entries(byParty).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({l: ptN(k), v, t: Math.round(v / 365.25), c: ptC(k)})));
  bars('c5', RL.filter(r => ['stuart2', 'hanover', 'saxe', 'windsor'].includes(r.p) && r.s >= 1714).map(r => ({l: rS(r), v: pmAt(r.s, r.e ?? NOW).length, c: col(D[r.p]), a: `data-r="${r.i}"`})));
  bars('c6', GROUPS.map(g => ({l: T(g.n, (EN.GROUPS || {})[g.id]), v: EV.filter(e => D[e.p].g === g.id).length, c: g.c})));
  bars('c7', CATS.map((c, i) => ({l: cat(c), v: EV.filter(e => e.c === c).length, c: LCOL[i % LCOL.length]})));
  bars('c8', PCATS.map((c, i) => ({l: hcat(c), v: PP.filter(h => h.c === c).length, c: HCOL[i]})));
  bars('c9', realRL.filter(r => r.b != null && r.dd != null && !r.ap && r.dd - r.b > 0).sort((a, b) => (b.dd - b.b) - (a.dd - a.b)).slice(0, 12).map(r => ({l: rS(r), v: r.dd - r.b, c: col(D[r.p]), a: `data-r="${r.i}"`})));
  $('dtable').tBodies[0].innerHTML = PER.map(d => `<tr><td class="name"><button type="button" data-d="${d.id}">${esc(pF(d))}</button></td><td>${esc(span(d.s, d.e, d.approx, d.id === 'windsor'))}</td><td>${esc(nYrs(yrs(d.s, d.e)))}</td><td>${byPer(d.id).length || '—'}</td><td>${esc(DT(d.cap, d.E.cap))}</td><td>${esc(DT(d.f, d.E.f))}</td><td>${esc(DT(d.l, d.E.l))}</td></tr>`).join('');
};

// ===== 资料 =====
const SRC = [
  ['英国王室官网：历代君主', 'The Royal Family: Kings and Queens', 'https://www.royal.uk/kings-and-queens-1066'],
  ['英国政府：历任首相', 'GOV.UK: Past Prime Ministers', 'https://www.gov.uk/government/history/past-prime-ministers'],
  ['英国议会：议会历史', 'UK Parliament: Living Heritage', 'https://www.parliament.uk/about/living-heritage/'],
  ['英国国家档案馆', 'The National Archives', 'https://www.nationalarchives.gov.uk/'],
  ['英国法律数据库', 'legislation.gov.uk', 'https://www.legislation.gov.uk/'],
  ['英文维基百科：英格兰君主列表', 'Wikipedia: List of English monarchs', 'https://en.wikipedia.org/wiki/List_of_English_monarchs'],
  ['英文维基百科：苏格兰君主列表', 'Wikipedia: List of Scottish monarchs', 'https://en.wikipedia.org/wiki/List_of_Scottish_monarchs'],
  ['英文维基百科：英国君主列表', 'Wikipedia: List of British monarchs', 'https://en.wikipedia.org/wiki/List_of_British_monarchs'],
  ['英文维基百科：英国首相列表', 'Wikipedia: List of prime ministers of the UK', 'https://en.wikipedia.org/wiki/List_of_prime_ministers_of_the_United_Kingdom'],
  ['中文维基百科：英国历史', 'Chinese Wikipedia: History of the UK', wikiUrl('zh', '英国历史')],
  ['大英百科全书：英国历史', 'Britannica: United Kingdom – History', 'https://www.britannica.com/place/United-Kingdom/History'],
  ['Historic UK（用于抽查核对）', 'Historic UK (spot checks)', 'https://www.historic-uk.com/HistoryUK/HistoryofBritain/'],
  ['首相博物馆', 'Museum of the Prime Minister', 'https://www.museumofpm.org/'],
  ['大英博物馆', 'British Museum', 'https://www.britishmuseum.org/'],
  ['Natural Earth（地图底图，公共领域）', 'Natural Earth (base map, public domain)', 'https://www.naturalearthdata.com/']
];
const drawSources = () => {
  const zh = `<h3>本页收录范围</h3>
<div class="scroll"><table><thead><tr><th>内容</th><th>数量</th><th>说明</th></tr></thead><tbody>
<tr><td>时期与王朝</td><td>${PER.length}</td><td>史前五个时代、罗马不列颠、七国、丹麦区、英格兰与苏格兰各王朝、共和国、汉诺威、温莎等</td></tr>
<tr><td>君主与统治者</td><td>${RL.length}</td><td>927年以后英格兰全部国王；843年以后苏格兰全部君主；1707年以后大不列颠与联合王国全部君主；威塞克斯802年以后全部国王；罗马、七国、威尔士只收代表人物</td></tr>
<tr><td>首相</td><td>${PMS.length}</td><td>从沃波尔（1721）到安迪·伯纳姆（2026），全部收录，含每段任期起止日期</td></tr>
<tr><td>历史大事</td><td>${EV.length}</td><td>${CATS.join('、')}七类</td></tr>
<tr><td>历史故事</td><td>${ST.length}</td><td>中英文对照，传说故事已标明</td></tr>
<tr><td>人物关系图</td><td>${GR.length}</td><td>1066年王位之争、金雀花家族、玫瑰战争、亨利八世、王冠联合、汉诺威继承、维多利亚、温莎王室</td></tr>
<tr><td>法律与改革</td><td>${LW.length}</td><td>从《埃塞尔伯特法典》到2026年世袭贵族退出上议院</td></tr>
<tr><td>历史名人</td><td>${PP.length}</td><td>不含君主与首相；${PCATS.length}类</td></tr>
<tr><td>同期中国与世界</td><td>${WD.length}</td><td>另有中国朝代与君主${CN_EMP.length}条，取自“中华历代全史”页面</td></tr>
<tr><td>视频</td><td>${MD.length}</td><td>全部经 YouTube 官方接口核实存在、可嵌入（2026年12月）</td></tr>
<tr><td>古今地名</td><td>${PL.length}</td><td>另有${Object.keys(LOC).length}个事件地点；${MAPS.length}幅时代地图</td></tr>
</tbody></table></div>
<div class="note"><b>核对情况与较薄弱的部分：</b><br>
· 君主在位年份对照了英文维基百科各王国君主列表，并用 Historic UK 等网站抽查；首相任期日期对照了英文维基百科首相列表，并用英国政府网站、Historic UK、英国下议院图书馆资料核对年份。个别首相的任命日期在不同资料中相差一两天，本页采用维基百科的日期。<br>
· 2026年的首相更替（斯塔默卸任、伯纳姆7月20日就任）来自维基百科、politics.co.uk 和首相博物馆，并与英国政府网站2026年12月17日的首相声明相符。<br>
· 威尔士诸王、七国国王、皮克特与达尔里阿达诸王、罗马总督只收录代表人物；843—1005年间多数苏格兰国王生年不详；传说人物（如亚瑟王、亨吉斯特）年代不可靠。<br>
· 名人生卒年、大部分大事细节、“同期中国与世界”条目依据通行说法整理，没有逐条与第二个来源核对；中世纪人物生年多为约数。<br>
· 英文版由中文内容翻译而来；页内维基阅读、维基图片和视频播放需要联网，在 Claude 预览里会被拦截，请用 GitHub 网页版。<br>
· 时代地图中的部落和王国范围是示意位置，不是精确边界；1066年以后按今日英格兰、苏格兰、威尔士、北爱尔兰和爱尔兰的边界填色，与当时实际疆界有出入。</div>
<h3>年代说明</h3>
<ul><li>英国在1752年才从儒略历改用格里高利历（当年9月2日之后直接跳到9月14日），1752年以前的日期按当时的儒略历记录。</li>
<li>1752年以前英格兰以3月25日为新年，1—3月的事件在旧文献中年份可能早一年（如查理一世被处死于“1648年1月30日”，按1月1日新年计为1649年）。本页统一按1月1日为新年。</li>
<li>两度在位的君主（如埃塞尔雷德二世、亨利六世、爱德华四世）列为一条，具体分段写在简介里。首相“任期总长”为各段任期之和，现任首相计算到今天。</li></ul>`;
  const en = `<h3>What this page covers</h3>
<div class="scroll"><table><thead><tr><th>Content</th><th>Count</th><th>Notes</th></tr></thead><tbody>
<tr><td>Periods & dynasties</td><td>${PER.length}</td><td>Prehistory to the House of Windsor, including the Heptarchy, the Danelaw and Scottish dynasties</td></tr>
<tr><td>Monarchs & rulers</td><td>${RL.length}</td><td>All kings of England from 927, all Scottish monarchs from 843, all British monarchs from 1707, all kings of Wessex from 802; Roman, Heptarchy and Welsh rulers are representative only</td></tr>
<tr><td>Prime ministers</td><td>${PMS.length}</td><td>Walpole (1721) to Andy Burnham (2026), with exact term dates</td></tr>
<tr><td>Events / stories / charts</td><td>${EV.length} / ${ST.length} / ${GR.length}</td><td>Legends are marked as such</td></tr>
<tr><td>Laws / people / world items</td><td>${LW.length} / ${PP.length} / ${WD.length}</td><td>People exclude monarchs and PMs</td></tr>
<tr><td>Videos</td><td>${MD.length}</td><td>All checked through YouTube's oEmbed service (Dec 2026)</td></tr></tbody></table></div>
<div class="note"><b>How it was checked:</b> reign dates were checked against Wikipedia's monarch lists and spot-checked on Historic UK; PM dates against Wikipedia's list, GOV.UK, Historic UK and the House of Commons Library. The 2026 change of prime minister comes from Wikipedia, politics.co.uk and the Museum of the Prime Minister and matches GOV.UK. Birth and death dates of famous people, many event details and the China/world items follow standard accounts and were not each checked against a second source. The English text is a translation of the Chinese. The in-page Wikipedia reader, pictures and videos need the internet and are blocked inside the Claude preview; use the GitHub version. Map extents for tribes and early kingdoms are approximate.</div>
<h3>Dates</h3><ul><li>Britain changed from the Julian to the Gregorian calendar in 1752; earlier dates are Julian.</li><li>Before 1752 the English year began on 25 March; this page counts years from 1 January.</li></ul>`;
  $('srcBody').innerHTML = (LANG === 'en' ? en : zh) + `<h3>${T('资料链接', 'Sources')}</h3><ul class="srcs">${SRC.map(([z, e, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(T(z, e))}</a></li>`).join('')}</ul>`;
};

// ===== 弹窗 =====
const hist = [];
const modal = $('modal'), body = $('mbody');
const setHead = (title, c) => { $('mttl').textContent = title; $('shead').style.borderTopColor = c; $('mBack').style.visibility = hist.length < 2 ? 'hidden' : 'visible'; $('mBack').textContent = T('‹ 返回', '‹ Back'); $('mClose').setAttribute('aria-label', T('关闭', 'Close')); };
const after = () => { if (!IN_CLAUDE) body.querySelectorAll('.pics[data-pq]').forEach(loadPics); else body.querySelectorAll('.pics').forEach(b => b.remove()); };
const rChip = r => `<button type="button" class="chip" data-r="${r.i}">${esc(rS(r))}<span class="small"> ${esc(span(r.s, r.e, r.ap, r.p === 'windsor'))}</span></button>`;
const pChip = p => `<button type="button" class="chip" data-p="${p.i}"><span class="dot" style="--c:${ptC(p.pt)}"></span>${esc(pmS(p))}<span class="small"> ${p.s}—${p.cur ? T('今', 'now') : p.e}</span></button>`;
const eChip = e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(eT(e))}</button>`;
const lChip = l => `<button type="button" class="chip" data-l="${l.i}">${esc(fy(l.y))} ${esc(lT(l))}</button>`;
const hChip = h => `<button type="button" class="chip" data-h="${h.i}">${esc(hN(h))}</button>`;
const sChip = s => `<button type="button" class="chip" data-s="${s.id}">📖 ${esc(PN(s.zh, s.en))}</button>`;
const sec = (z, e, arr, f, n) => arr.length ? `<h3>${T(z, e)}（${arr.length}）</h3><div class="chips">${arr.slice(0, n || 99).map(f).join('')}${arr.length > (n || 99) ? `<span class="small">……</span>` : ''}</div>` : '';
const nav = (attr, pv, nx, lp, ln) => `<div class="nav2"><button type="button" ${attr}="${pv ?? ''}" ${pv == null ? 'disabled' : ''}>‹ ${lp}</button><button type="button" ${attr}="${nx ?? ''}" ${nx == null ? 'disabled' : ''}>${ln} ›</button></div>`;
const subEn = (zh, en) => LANG === 'zh' || !en ? '' : `<div class="en big">${esc(LANG === 'en' ? zh : en)}</div>`;
const render = ([type, id]) => {
  let h = '';
  if (type === 'd') {
    const d = D[id], E = d.E, rs = byPer(id), es = EV.filter(e => e.p === id), ls = LW.filter(l => l.p === id), hs = PP.filter(x => x.p === id), idx = PER.indexOf(d), e = d.e ?? NOW;
    const pms = d.s >= 1700 ? pmAt(d.s, e) : [];
    const hl = LANG === 'en' ? (E.h || d.h) : d.h;
    setHead(pF(d), col(d));
    h = `<h2>${esc(pF(d))}</h2>${subEn(d.full, E.full)}<div class="sub">${LANG === 'zh' ? esc(d.en) + '<br>' : ''}${gN(G[d.g])} · ${esc(span(d.s, d.e, d.approx, d.id === 'windsor'))}（${esc((d.approx && LANG !== 'en' ? '约' : '') + nYrs(yrs(d.s, d.e)))}）</div>
<div class="facts"><div class="w"><span>${T('都城／中心', 'Capital / centre')}</span>${esc(DT(d.cap, E.cap))}</div>${d.period ? '' : `<div><span>${T('开国君主', 'Founder')}</span>${esc(DT(d.f, E.f))}</div><div><span>${T('末代君主', 'Last ruler')}</span>${esc(DT(d.l, E.l))}</div>`}<div><span>${T('所属王国', 'Realm')}</span>${esc(KR[d.id].map(kN).join(T('、', ', ')))}</div><div><span>${T('本页收录统治者', 'Rulers listed')}</span>${rs.length}</div></div>
${DESC(d.d, E.d)}<h3>${T('要点', 'Key points')}</h3><ul>${hl.map((x, k) => `<li>${esc(x)}${LANG === 'bi' && E.h ? ` <span class="en">${esc(E.h[k])}</span>` : ''}</li>`).join('')}</ul>
${sec('故事', 'Stories', ST.filter(s => s.p === id), sChip)}${sec('君主', 'Rulers', rs, rChip)}${sec('首相', 'Prime ministers', pms, pChip)}${sec('大事', 'Events', es, eChip)}${sec('法律与改革', 'Laws & reforms', ls, lChip)}${sec('名人', 'People', hs, hChip)}
${vids(MD.filter(m => m[0] === id))}${picBlock(d.en)}
${d.s > -5000 ? cnBox(d.s, e) + worldBox(d.s, e, 14) : ''}
${links(d.q, d.en)}${nav('data-d', PER[idx - 1]?.id, PER[idx + 1]?.id, esc(PER[idx - 1] ? pT(PER[idx - 1]) : ''), esc(PER[idx + 1] ? pT(PER[idx + 1]) : ''))}`;
  } else if (type === 'r') {
    const r = RL[id], d = D[r.p], sib = byPer(r.p), k = sib.indexOf(r), pv = sib[k - 1], nx = sib[k + 1], e = r.e ?? NOW;
    const es = r.s != null ? EV.filter(x => x.s >= r.s && x.s <= e && (KR[x.p].some(k => KR[r.p].includes(k)) || x.p === r.p)) : EV.filter(x => x.p === r.p);
    const pms = r.s != null && r.s >= 1700 ? pmAt(r.s, e) : [];
    const ls = r.s != null ? LW.filter(l => l.y >= r.s && l.y <= e && KR[l.p].some(k => KR[r.p].includes(k))) : [];
    const sts = ST.filter(s => (s.people || []).includes(r.en));
    const age = r.b != null && r.dd != null ? r.dd - r.b : null;
    setHead(rT(r), col(d));
    h = `<h2>${esc(rT(r))}</h2>${subEn(r.t, r.te)}<div class="sub">${LANG === 'zh' ? esc(r.en) + ' · ' : ''}<button type="button" class="chip" data-d="${d.id}">${esc(pF(d))}</button></div>
<div class="facts"><div><span>${T('在位', 'Reign')}</span>${esc(span(r.s, r.e, r.ap, r.p === 'windsor'))}</div><div><span>${T('在位时长', 'Length')}</span>${esc(reignTxt(r) || T('不详', 'unknown'))}</div>
<div><span>${T('生卒', 'Lived')}</span>${esc(life(r.b, r.dd))}</div><div><span>${T('享年', 'Age')}</span>${age != null ? T('约' + age + '岁', 'about ' + age) : r.dd == null && r.b != null ? T('在世', 'living') : T('不详', 'unknown')}</div>
<div><span>${T('王朝／时期', 'Dynasty / period')}</span>${esc(pT(d))}，${T(`第${k + 1}位（共${sib.length}位）`, `no. ${k + 1} of ${sib.length}`)}</div><div><span>${T('王国', 'Realm')}</span>${esc(KR[r.p].map(kN).join(T('、', ', ')))}</div></div>
${DESC(r.note, r.ne)}${sec('相关故事', 'Stories', sts, sChip)}
${sec('在位期间的首相', 'Prime ministers in the reign', pms, pChip)}${sec('在位期间的大事', 'Events in the reign', es, eChip, 20)}${sec('在位期间的法律与改革', 'Laws in the reign', ls, lChip)}
${picBlock(r.en)}${r.s != null ? cnBox(r.s, e) + worldBox(r.s, e, 10) : ''}
${links(r.q, r.en)}${nav('data-r', pv?.i, nx?.i, T('前任', 'Previous') + (pv ? '：' + esc(rS(pv)) : ''), T('继任', 'Next') + (nx ? '：' + esc(rS(nx)) : ''))}`;
  } else if (type === 'p') {
    const p = PMS[id], pv = PMS[id - 1], nx = PMS[id + 1], a = p.s, b = p.e;
    const ks = realRL.filter(r => ['stuart2', 'hanover', 'saxe', 'windsor'].includes(r.p) && p.terms.some(t => +t.a.slice(0, 4) <= (r.e ?? NOW) && +t.b.slice(0, 4) >= r.s));
    const inT = y => p.terms.some(t => y >= +t.a.slice(0, 4) && y <= +t.b.slice(0, 4));
    const es = EV.filter(e => e.s >= 1700 && inT(e.s)), ls = LW.filter(l => inT(l.y));
    setHead(pmN(p), ptC(p.pt));
    h = `<h2>${esc(pmN(p))}</h2>${subEn(p.n, p.en)}<div class="sub">${LANG === 'zh' ? esc(p.en) + ' · ' : ''}${T(`第${p.no}位首相`, `${ord(p.no)} prime minister`)} · <span class="dot" style="--c:${ptC(p.pt)}"></span>${esc(ptN(p.pt))}</div>
<div class="facts"><div class="w"><span>${T('任期', 'Terms')}</span>${p.terms.map(t => fdate(t.a) + ' — ' + (t.cur ? T('今（在任）', 'present (in office)') : fdate(t.b))).join('<br>')}</div><div><span>${T('任期总长', 'Total time in office')}</span>${dTxt(p.days)}（${p.days}${T('天', ' days')}）</div><div><span>${T('生卒', 'Lived')}</span>${esc(life(p.b, p.dd))}</div>
<div class="w"><span>${T('当时君主', 'Monarch(s)')}</span>${ks.map(r => `<button type="button" class="lnk" data-r="${r.i}">${esc(rS(r))}</button>`).join(T('、', ', '))}</div></div>
${DESC(p.note, p.ne)}
${sec('任内大事', 'Events in office', es, eChip)}${sec('任内法律与改革', 'Laws in office', ls, lChip)}
${picBlock(p.en)}${cnBox(a, b)}${worldBox(a, b, 8)}
${links(p.q, p.en, `<a class="alt" href="https://www.gov.uk/government/history/past-prime-ministers" target="_blank" rel="noopener">${T('英国政府历任首相', 'GOV.UK past PMs')} ↗</a>`)}${nav('data-p', pv?.i, nx?.i, T('前一位', 'Previous') + (pv ? '：' + esc(pmS(pv)) : ''), T('后一位', 'Next') + (nx ? '：' + esc(pmS(nx)) : ''))}`;
  } else if (type === 'e') {
    const e = EVi[id], d = D[e.p], k = EV.indexOf(e), pv = EV[k - 1], nx = EV[k + 1], ye = e.e ?? e.s;
    const who = e.s > 0 ? monarchsAt(e.s, ye).filter(r => KR[r.p].some(x => KR[e.p].includes(x) || x === 'uk' || x === 'eng')).slice(0, 8) : [];
    const pms = e.s >= 1721 ? pmAt(e.s, ye) : [];
    const ls = LW.filter(l => Math.abs(l.y - e.s) <= 1 && e.s > 500);
    const sts = ST.filter(s => s.p === e.p && Math.abs(s.y - e.s) <= 3);
    const loc = e.pl && LOC[e.pl];
    setHead(eT(e), col(d));
    h = `<h2>${esc(eT(e))}</h2>${subEn(e.t, e.te)}<div class="sub">${esc(evYear(e))} · ${esc(cat(e.c))} · <button type="button" class="chip" data-d="${d.id}">${esc(pF(d))}</button></div>
${DESC(e.d, e.de)}${loc ? miniMap(loc[1], loc[2], T('地点：' + loc[0] + '（' + e.pl + '）', 'Place: ' + e.pl)) : ''}
${sec('相关故事', 'Stories', sts, sChip)}${sec('当时的君主', 'Monarchs at the time', who, rChip)}${sec('当时的首相', 'Prime ministers at the time', pms, pChip)}${sec('同年前后的法律与改革', 'Laws around then', ls, lChip)}
${picBlock(e.te || e.q, e.te ? 'en' : 'zh')}${e.s > -5000 ? cnBox(e.s, ye) + worldBox(e.s - 10, ye + 10, 8) : ''}
${links(e.q, e.te)}${nav('data-e', pv?.i, nx?.i, T('上一件', 'Previous'), T('下一件', 'Next'))}`;
  } else if (type === 'l') {
    const l = LW[id], pv = LW[id - 1], nx = LW[id + 1], d = D[l.p];
    const who = monarchsAt(l.y, l.y).filter(r => KR[r.p].some(x => KR[l.p].includes(x))), pms = l.y >= 1721 ? pmAt(l.y, l.y) : [];
    setHead(lT(l), LCOL[LAWCATS.indexOf(l.c)]);
    h = `<h2>${esc(lT(l))}</h2><div class="sub">${LANG === 'en' ? '' : esc(l.en) + '<br>'}${esc(fy(l.y))} · ${esc(lcat(l.c))} · <button type="button" class="chip" data-d="${d.id}">${esc(pF(d))}</button></div>
${DESC(l.d, l.de)}${sec('当时的君主', 'Monarchs at the time', who, rChip)}${sec('当时的首相', 'Prime ministers at the time', pms, pChip)}${sec('同年前后的大事', 'Events around then', EV.filter(e => Math.abs(e.s - l.y) <= 2 && e.s > 0), eChip)}
${picBlock(l.en)}${cnBox(l.y, l.y)}${links(l.q, l.en, l.y >= 1235 ? `<a class="alt" href="https://www.legislation.gov.uk/search?title=${enc(l.en.replace(/^The /, ''))}" target="_blank" rel="noopener">${T('英国法律数据库', 'legislation.gov.uk')} ↗</a>` : '')}${nav('data-l', pv?.i, nx?.i, T('上一项', 'Previous'), T('下一项', 'Next'))}`;
  } else if (type === 'h') {
    const x = PP[id], d = D[x.p], same = PP.filter(y => y.c === x.c && y !== x);
    const a = x.b ?? (x.dd - 50), b = x.dd ?? NOW, sts = ST.filter(s => (s.people || []).includes(x.en));
    setHead(hN(x), HCOL[PCATS.indexOf(x.c)]);
    h = `<h2>${esc(hN(x))}</h2>${subEn(x.n, x.en)}<div class="sub">${LANG === 'zh' ? esc(x.en) + ' · ' : ''}${esc(hcat(x.c))}</div>
<div class="facts"><div><span>${T('生卒', 'Lived')}</span>${esc(life(x.b, x.dd))}</div><div><span>${T('享年', 'Age')}</span>${x.b != null && x.dd != null ? T('约' + (x.dd - x.b) + '岁', 'about ' + (x.dd - x.b)) : x.dd == null ? T('在世', 'living') : T('不详', 'unknown')}</div><div class="w"><span>${T('主要活动时期', 'Main period')}</span><button type="button" class="lnk" data-d="${d.id}">${esc(pF(d))}</button></div></div>
${DESC(x.d, x.de)}${sec('相关故事', 'Stories', sts, sChip)}${sec('生前在位的君主', 'Monarchs in their lifetime', a > 0 ? monarchsAt(a, b).filter(r => !['roman', 'picts', 'wales'].includes(r.p) && (KR[r.p].some(k => KR[x.p].includes(k)) || KR[r.p].includes('uk'))) : [], rChip, 12)}
${sec('同类人物', 'Others in this field', same, hChip, 12)}${picBlock(x.en)}${a > 0 ? cnBox(a, b) : ''}${links(x.q, x.en)}${nav('data-h', PP[id - 1]?.i, PP[id + 1]?.i, T('上一位', 'Previous'), T('下一位', 'Next'))}`;
  } else if (type === 's') {
    const s = STi[id], d = D[s.p], k = ST.indexOf(s), pv = ST[k - 1], nx = ST[k + 1];
    const ppl = (s.people || []).map(n => byEn.get(n) ? rChip(byEn.get(n)) : ppEn.get(n) ? hChip(ppEn.get(n)) : '').join('');
    const kw = (s.qen || '').toLowerCase() + ' ' + s.en.toLowerCase(), vs = MD.filter(m => m[0] === s.p || (m[5] && kw.includes(m[5])));
    setHead(PN(s.zh, s.en), col(d));
    h = `<h2>${esc(PN(s.zh, s.en))}</h2>${subEn(s.zh, s.en)}<div class="sub">${esc(fy(s.y, s.y < 0))} · <button type="button" class="chip" data-d="${d.id}">${esc(pF(d))}</button>${s.legend ? ` <span class="tag lg">${T('传说，不一定是史实', 'legend, not necessarily history')}</span>` : ''}</div>
${LANG === 'bi' ? `<div class="story">${esc(s.tzh)}</div><div class="story enp">${esc(s.ten)}</div>` : `<div class="story">${esc(LANG === 'en' ? s.ten : s.tzh)}</div>`}
${ppl ? `<h3>${T('故事中的人物', 'People in the story')}</h3><div class="chips">${ppl}</div>` : ''}
${vids(vs, 3)}${picBlock(s.qen)}${cnBox(s.y - 5, s.y + 5)}
${links(s.q, s.qen)}${nav('data-s', pv?.id, nx?.id, T('上一个故事', 'Previous story'), T('下一个故事', 'Next story'))}`;
  } else if (type === 'x') {
    const p = PL[id], es = EV.filter(e => e.pl === p[3]), ms = MAPS.filter(m => p[6].split(',').some(i => m.pts.split(',').includes(i)));
    setHead(plN(id) + ' → ' + plM(id), '#b8281f');
    h = `<h2>${esc(plN(id))}</h2><div class="sub">${T('古称', 'Old name')} ${esc(p[1])} · ${T('今', 'Today')} ${esc(plM(id))}（${esc(p[3])}）</div>
${miniMap(p[4], p[5], T('今日位置：', 'Location today: ') + plM(id))}${DESC(p[7], (EN.PL || [])[id]?.[2])}
<div class="chips">${p[6].split(',').map(i => `<button type="button" class="chip" data-d="${i}">${esc(pT(D[i]))}</button>`).join('')}</div>
${sec('在此发生的大事', 'Events here', es, eChip)}${ms.length ? `<h3>${T('出现在这些时代地图上', 'On these maps')}</h3><div class="chips">${ms.map(m => `<button type="button" class="chip" data-mapgo="${MAPS.indexOf(m)}">${esc(PN(m.n, mE(m).n))}</button>`).join('')}</div>` : ''}
${picBlock(p[1])}${links(p[2].replace(/（.*?）/, ''), p[1])}`;
  } else if (type === 'img') {
    setHead(id.t, 'var(--ink2)');
    h = `<div class="bigimg"><img src="${esc(id.u)}" alt="${esc(id.t)}"></div><p>${esc(id.t)}</p><div class="links"><a class="alt" href="${esc(id.p)}" target="_blank" rel="noopener">${T('查看图片来源、作者与许可', 'File page, author and licence')} ↗</a></div>`;
  } else if (type === 'w') {
    const {l, q} = id;
    setHead(q, 'var(--ink2)');
    const ext = `<div class="links small2"><a class="alt" href="${wikiUrl(l, q)}" target="_blank" rel="noopener">${l === 'zh' ? '在新窗口打开中文维基' : 'Open in a new window'} ↗</a><button type="button" class="alt rd" data-wl="${l === 'zh' ? 'en' : 'zh'}" data-wt="${esc(q)}">${l === 'zh' ? '改读英文维基' : '改读中文维基'}</button></div>`;
    body.innerHTML = `<div class="wloading">${T('正在载入维基百科……', 'Loading Wikipedia…')}</div>`;
    const me = hist[hist.length - 1];
    loadArticle(l, q).then(res => {
      if (hist[hist.length - 1] !== me) return;
      setHead(res.title, 'var(--ink2)');
      body.innerHTML = `<div class="wsrc">${l === 'zh' ? '中文维基百科' : 'English Wikipedia'} · ${esc(res.title)}</div>${ext}<article class="wiki" lang="${l === 'zh' ? 'zh-CN' : 'en'}">${res.html}</article><p class="small">${l === 'zh' ? '内容来自维基百科，按 CC BY-SA 许可使用。' : 'Text from Wikipedia, CC BY-SA.'}</p>${ext}`;
      body.scrollTop = 0;
    }).catch(err => {
      if (hist[hist.length - 1] !== me) return;
      const nf = err && err.message === 'notfound';
      body.innerHTML = `<div class="note">${nf ? T('维基百科上没有找到这个条目。', 'No Wikipedia article was found for this term.') : IN_CLAUDE ? T('Claude 预览的安全设置不允许在页面里载入维基百科。请用下面的按钮在新窗口打开，或使用本页的 GitHub 网页版，那里可以直接在弹窗里阅读。', 'The Claude preview does not allow loading Wikipedia inside the page. Use the button below, or the GitHub version of this page.') : T('没能载入维基百科（网络被拦截或太慢），请用下面的按钮在新窗口打开。', 'Could not load Wikipedia (blocked or slow). Use the button below.')}</div>${ext}`;
    });
    return;
  }
  body.innerHTML = h; body.scrollTop = 0; after();
};
const open = (type, id) => {
  if (id === '' || id == null || Number.isNaN(id)) return;
  hist.push([type, id]); render(hist[hist.length - 1]);
  if (!modal.classList.contains('on')) { modal.classList.add('on'); document.body.style.overflow = 'hidden'; $('mClose').focus({preventScroll: true}); }
};
const close = () => { modal.classList.remove('on'); hist.length = 0; document.body.style.overflow = ''; };
$('mClose').onclick = close;
$('mBack').onclick = () => { if (hist.length > 1) { hist.pop(); render(hist[hist.length - 1]); } };
modal.addEventListener('click', e => { if (e.target === modal) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) close(); });
const KEYS = ['d', 'r', 'p', 'e', 'l', 'h', 'x', 's'];
document.addEventListener('click', e => {
  const v = e.target.closest('.vplay'); if (v) { const b = v.closest('.vbox'); b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${enc(b.dataset.vid)}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; return; }
  const g = e.target.closest('[data-mapgo]'); if (g) { close(); mapI = +g.dataset.mapgo; location.hash = 'map'; show('map'); return; }
  const im = e.target.closest('[data-img]'); if (im) { open('img', {u: im.dataset.img, t: im.dataset.imgt, p: im.dataset.imgp}); return; }
  const w = e.target.closest('[data-wt]'); if (w) { e.preventDefault(); open('w', {l: w.dataset.wl || 'zh', q: w.dataset.wt}); return; }
  const b = e.target.closest('[data-d],[data-r],[data-p],[data-e],[data-l],[data-h],[data-x],[data-s]'); if (!b || b.disabled) return;
  for (const k of KEYS) if (b.dataset[k] !== undefined) { const v2 = b.dataset[k]; open(k, k === 'd' || k === 's' ? v2 : v2 === '' ? '' : +v2); return; }
});

// ===== 全部重画（切换语言时）=====
const renderAll = () => {
  applyStatic(); setTheme(document.documentElement.classList.contains('dark'));
  const rk = $('rk').value; $('rk').innerHTML = `<option value="">${T('全部王国', 'All realms')}</option>` + Object.keys(KN).map(k => `<option value="${k}">${esc(kN(k))}</option>`).join(''); $('rk').value = rk;
  $('graphPick').innerHTML = GR.map((g, i) => `<button type="button" class="chip" data-gi="${i}">${esc(PN(g.zh, g.en))}</button>`).join('');
  drawOverview(); drawPeriods(); drawRulers(); drawPMTab(); drawEventTab(); drawStories(); drawLawTab(); drawPeopleTab(); drawWorldTab(); drawCharts(); drawSources(); drawPlTable();
  show(curView);
  if (modal.classList.contains('on') && hist.length && hist[hist.length - 1][0] !== 'w') render(hist[hist.length - 1]);
};
$('langs').onclick = e => { const b = e.target.closest('[data-lang]'); if (!b) return; LANG = b.dataset.lang; try { localStorage.setItem('uk-lang', LANG); } catch (er) {} renderAll(); };
curView = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
renderAll();
}
