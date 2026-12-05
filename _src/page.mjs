const escRaw = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// keep short Russian words on the same line as the next word (from the client draft)
const glue = s => String(s).replace(/(?<=^|[\s(«])(в|во|и|с|со|к|ко|у|о|об|а|но|до|от|на|по|из|за|без|для|не|при|под|над|через|про|г\.)\s/gi, '$1 ');
let esc = escRaw;

// city codes on the cards read like luggage tags
const code = { moscow: 'MOW', spb: 'LED', kazan: 'KZN', nsk: 'OVB', vlad: 'VVO', other: 'RU' };
const cyr = { moscow: 'МОСКВА', spb: 'САНКТ-ПЕТЕРБУРГ', kazan: 'КАЗАНЬ', nsk: 'НОВОСИБИРСК', vlad: 'ВЛАДИВОСТОК' };

// folk flower from the client's logo: five round petals and a centre
const flower = (x, y, r, cls = '') => `<g class="fl ${cls}" transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a =>
  `<circle cx="${(Math.sin(a * Math.PI / 180) * r).toFixed(1)}" cy="${(-Math.cos(a * Math.PI / 180) * r).toFixed(1)}" r="${(r * .62).toFixed(1)}"/>`).join('')}<circle class="c" r="${(r * .45).toFixed(1)}"/></g>`;
const leaf = (x, y, a, s = 1) => `<path class="lf" transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C8-10 22-12 34-6C22 2 10 4 0 0Z"/>`;

// round ink stamp: ring text on a path, a big word in the middle
let sid = 0;
const roundStamp = (ring, mid, tone = 'blue', r = -8) => {
  const id = `ring${++sid}`;
  return `<svg class="stamp round ${tone}" style="--r:${r}deg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
<defs><path id="${id}" d="M60 60m-41 0a41 41 0 1 1 82 0a41 41 0 1 1-82 0"/></defs>
<g filter="url(#ink)"><circle cx="60" cy="60" r="55" class="ring"/><circle cx="60" cy="60" r="31" class="ring thin"/>
<text class="rt"><textPath href="#${id}" startOffset="0">${escRaw(ring)}</textPath></text>
<text class="mid" x="60" y="${/^\d+$/.test(mid) ? 72 : 66}" text-anchor="middle">${escRaw(mid)}</text></g></svg>`;
};
const boxStamp = (top, big, tone = 'red', r = 6) => `<span class="stamp box ${tone}" style="--r:${r}deg" aria-hidden="true"><span>${escRaw(top)}</span><b>${escRaw(big)}</b></span>`;

const check = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10.5l3.2 3L15 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const arrow = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h11m-4-4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function page(t, unis, { partners = [], base = '', alt = null, site = '' } = {}) {
  const zh = t.lang !== 'ru', b = base;
  esc = zh ? escRaw : s => escRaw(glue(s));
  const langLink = alt ? `<a class="lang" href="${escRaw(alt.href)}" hreflang="${escRaw(alt.lang)}" lang="${escRaw(alt.lang)}" aria-label="${escRaw(alt.title)}">${escRaw(alt.label)}</a>` : '';
  const ui = zh ? {
    skip: '跳到内容', nav: '导航', unis: '所', shown: '显示', top: '重点', step: '第', stepEnd: '步',
    file: '留学档案', fileNo: 'STUDY FILE · XM-2026', from: '出发', fromV: '厦门 XIAMEN', to: '目的地', toV: '俄罗斯 · 40+ 所高校',
    lang: '语言', langV: '俄语 / 英语授课', svc: '服务', svcV: '选校 · 材料 · 签证 · 接机',
    s1: ['邀请函', 'ПРИГЛАШЕНИЕ'], s2: ['签证', 'ВИЗА'], ringCity: 'МОСКВА · MOSCOW · 莫斯科 · ',
    more: '查看合作院校', levels: '等级', start: [['1', '小时生成完整方案'], ['5', '个匹配职业'], ['3', '套升学路径']],
    form: '申请表', formRu: 'ЗАЯВЛЕНИЕ', done: '已受理', route: '厦门 → 俄罗斯',
  } : {
    skip: 'К содержанию', nav: 'Разделы', unis: 'вуз|вуза|вузов', shown: 'Показано', top: 'Флагман', step: 'Шаг', stepEnd: '',
    file: 'Учебное досье', fileNo: 'STUDY FILE · XM-2026', from: 'Откуда', fromV: 'Сямэнь XIAMEN', to: 'Куда', toV: 'Россия · 40+ вузов',
    lang: 'Язык', langV: 'русский / английский', svc: 'Сервис', svcV: 'вуз · документы · виза · встреча',
    s1: ['ПРИГЛАШЕНИЕ', '邀请函'], s2: ['ВИЗА', '签证'], ringCity: 'МОСКВА · MOSCOW · 莫斯科 · ',
    more: 'Смотреть вузы', levels: 'Уровни', start: [['1', 'час до готового плана'], ['5', 'подходящих профессий'], ['3', 'маршрута обучения']],
    form: 'Заявка', formRu: '申请表', done: 'ПРИНЯТО', route: 'Сямэнь → Россия',
  };
  const cityName = Object.fromEntries(t.cities);
  const profName = Object.fromEntries(t.profiles);
  const count = k => k === 'all' ? unis.length : unis.filter(u => u.city.includes(k)).length;
  const pcount = k => k === 'all' ? unis.length : unis.filter(u => u.profile === k).length;
  const chip = (group, [k, label], n) =>
    `<button type="button" class="chip" data-${group}="${escRaw(k)}" aria-pressed="${k === 'all'}">${esc(label)}<span class="n">${n}</span></button>`;
  const uniCard = u => {
    const place = u.place || u.city.map(c => cityName[c]).join(', ');
    const dir = t.uni_dir_prefix + (zh && u.zh ? u.zh : u.short ? `${u.short} (${u.ru})` : u.ru);
    return `<li class="uni" data-city="${escRaw(u.city.join(' '))}" data-profile="${escRaw(u.profile || '')}"${u.top ? ' data-top' : ''}>
<div class="uni-head"><span class="tag" aria-hidden="true">${u.city.map(c => code[c] || 'RU').join(' · ')}</span>${u.top ? `<span class="badge">${ui.top}</span>` : ''}</div>
<div class="ulogo"><img src="${b}img/${escRaw(u.logo)}.webp" width="${+u.lw / 2}" height="${+u.lh / 2}" loading="lazy" decoding="async" alt=""></div>
${zh && u.zh ? `<h3 lang="zh-CN">${escRaw(u.zh)}</h3>\n<p class="sub" lang="ru">${escRaw(u.short || u.ru)}</p>` : `<h3>${esc(u.ru)}</h3>\n<p class="sub" lang="en">${escRaw(u.en || '')}</p>`}
<p class="meta">${esc(place)}${u.profile ? ' · ' + esc(profName[u.profile]) : ''}</p>
<button type="button" class="link" data-open="${escRaw(dir)}">${esc(t.uni_cta)}${arrow}</button>
</li>`;
  };
  const partnerBtn = cls => `<button type="button" class="${cls}" data-open="${escRaw(t.partner_dir)}" data-label="${escRaw(t.partner_contact)}">${esc(t.partner_dir)}</button>`;
  const dirOptions = t.programs.map(p => `<option>${escRaw(p.dir)}</option>`).join('');
  const [num, numLabel] = t.stats[0];
  const cities = t.cities.filter(([k]) => cyr[k]);
  const [higher, rki, start] = t.programs;
  const progCta = p => `<button type="button" class="btn ${p.id === 'higher' ? 'light' : 'ink'}" data-open="${escRaw(p.dir)}">${esc(p.cta)}${arrow}</button>`;
  const points = p => `<ul class="points">${p.points.map(x => `<li>${check}<span>${esc(x)}</span></li>`).join('')}</ul>`;
  const stepTilt = [-7, 5, -3, 8, -5];

  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escRaw(t.title)}</title>
<meta name="description" content="${escRaw(t.description)}">
<meta name="theme-color" content="#f6f1e7">
<meta name="robots" content="noindex">
<link rel="icon" href="${b}favicon.png" type="image/png">
<link rel="apple-touch-icon" href="${b}apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${escRaw(t.title)}">
<meta property="og:description" content="${escRaw(t.description)}">
<meta property="og:image" content="${site ? escRaw(site) : b}og.png">${alt ? `\n<link rel="alternate" hreflang="${escRaw(alt.lang)}" href="${escRaw(alt.href)}">` : ''}
<link rel="stylesheet" href="${b}tokens.css">
<link rel="stylesheet" href="${b}style.css">
<script src="${b}app.js" defer></script>
</head>
<body>
<svg class="defs" aria-hidden="true" focusable="false"><filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" result="d"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.2 0 0 0 2.05" result="holes"/>
<feComposite in="d" in2="holes" operator="in"/></filter></svg>
<a class="skip" href="#main">${ui.skip}</a>
<header class="bar" id="bar">
<div class="wrap bar-in">
<a class="logo" href="#top" aria-label="俄罗斯教育中心 ${escRaw(t.brand_en)}"><img class="mark" src="${b}img/r.webp" width="36" height="40" alt=""><span class="words"><b>俄罗斯教育中心</b><span>${escRaw(t.brand_en)}</span></span></a>
<nav class="nav" id="nav" aria-label="${ui.nav}">${t.nav.map(([h, l]) => h === 'partner' ? partnerBtn('navlink') : `<a class="navlink" href="${escRaw(h)}">${esc(l)}</a>`).join('')}</nav>
${langLink}<button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="nav">${zh ? '菜单' : 'Меню'}</button><button type="button" class="btn sm" data-open="">${esc(t.cta_header)}</button>
</div>
</header>

<main id="main">
<section class="hero" id="top">
<div class="stage">
<div class="wrap hero-in">
<div class="hero-copy">
<p class="eyebrow">${zh ? `俄罗斯教育中心 <span lang="ru">Российский образовательный центр</span>` : `${esc(t.brand_sub)} <span lang="zh-CN">俄罗斯教育中心</span>`}</p>
<h1>${zh && t.hero_h1.includes('与') ? t.hero_h1.split(/(?<=与)/).map(s => `<span class="nb">${escRaw(s)}</span>`).join('<wbr>') : esc(t.hero_h1)}</h1>
<p class="lead">${esc(t.hero_sub)}</p>
<div class="hero-cta">
<button type="button" class="btn lg" data-open="">${esc(t.hero_cta)}${arrow}</button>
<a class="btn lg line" href="#universities">${esc(ui.more)}</a>
</div>
</div>
<div class="hero-art" aria-hidden="true">
<svg class="field" viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" focusable="false">
${flower(342, 62, 16)}${leaf(322, 92, 140)}${flower(58, 392, 18, 'red')}${leaf(80, 372, -30)}${flower(360, 412, 9)}
</svg>
<div class="book">
<div class="doc">
<div class="doc-head"><b>${esc(ui.file)}</b><span>XM-2026</span></div>
<dl class="doc-rows">
<div><dt>${esc(ui.from)}</dt><dd>${esc(ui.fromV)}</dd></div>
<div><dt>${esc(ui.to)}</dt><dd>${esc(ui.toV)}</dd></div>
<div><dt>${esc(ui.lang)}</dt><dd>${esc(ui.langV)}</dd></div>
<div><dt>${esc(ui.svc)}</dt><dd>${esc(ui.svcV)}</dd></div>
</dl>
<p class="doc-cities">${cities.map(([k]) => `<span>${code[k]}</span>`).join('')}</p>
<div class="doc-stamps">${boxStamp(ui.s1[0], ui.s1[1], 'red', 7)}${boxStamp(ui.s2[0], ui.s2[1], 'blue', -6)}${roundStamp(ui.ringCity.repeat(2), zh ? '莫斯科' : 'МОСКВА', 'blue', -12)}</div>
</div>
<div class="cover">
<div class="front"><span class="emblem"><img src="${b}img/r.webp" width="72" height="80" alt=""></span><b>${zh ? '留学护照' : 'Учебный паспорт'}</b><span class="en">STUDY PASSPORT</span><span class="org">俄罗斯教育中心 · ${escRaw(t.brand_en)}</span></div>
<div class="back"><svg viewBox="0 0 200 280" focusable="false">${flower(150, 50, 18)}${leaf(128, 82, 140)}${flower(52, 96, 12, 'red')}${leaf(70, 120, -30)}${flower(170, 140, 7)}</svg><p>${zh ? '一份档案，<br>从厦门到俄罗斯。' : 'Одно досье —<br>из Сямэня в Россию.'}</p></div>
</div>
</div>
<p class="hint">${zh ? '向下滚动 · 打开档案' : 'Листайте вниз'}</p>
</div>
</div>
</div>
</section>

<section class="sec about" id="about" aria-labelledby="why-h">
<div class="wrap">
<div class="sec-head rv"><h2 id="why-h">${esc(t.why_h)}</h2></div>
<div class="bento">
<div class="tile big blue stat rv"><p class="bignum"><b class="num" data-count="${escRaw(num.replace(/\D/g, ''))}">${escRaw(num.replace(/\D/g, ''))}</b><span class="plus">${escRaw(num.replace(/\d/g, ''))}</span></p>
<p>${esc(numLabel)}</p><p class="codes" aria-hidden="true">${cities.map(([k]) => cyr[k]).join(' · ')}</p></div>
${t.stats.slice(1).map(([a, s], i) => `<div class="tile rv" style="--i:${i + 1}">${i === 0 ? roundStamp('ДИПЛОМ · DIPLOMA · 学历 · ДИПЛОМ · DIPLOMA · 学历 · ', '✓', 'red', 10) : ''}<h3>${esc(a)}</h3><p>${esc(s)}</p></div>`).join('')}
<ol class="tile wide checks rv" style="--i:3">${t.why.map((w, i) => `<li><span class="no" aria-hidden="true">0${i + 1}</span>${esc(w)}</li>`).join('')}</ol>
</div>
</div>
</section>

<section class="sec programs" id="programs" aria-labelledby="programs-h">
<div class="wrap">
<div class="sec-head rv"><h2 id="programs-h">${esc(t.programs_h)}</h2></div>
<div class="progs">
<article class="prog feat rv" id="p-${escRaw(higher.id)}">
<h3>${esc(higher.title)}</h3>${points(higher)}${progCta(higher)}
<div class="board"><p class="board-h"><span>XMN →</span><span>${zh ? '城市' : 'Город'}</span><span>${zh ? '合作高校' : 'Вузов'}</span></p>
<ul>${cities.map(([k, l]) => `<li><span class="c">${code[k]}</span><span class="n">${esc(l)}<i lang="ru">${cyr[k]}</i></span><b>${count(k)}</b></li>`).join('')}</ul></div>
</article>
<article class="prog rv" style="--i:1" id="p-${escRaw(rki.id)}">
<h3>${esc(rki.title)}</h3>
<ol class="ladder" aria-label="${esc(ui.levels)}">${['ТЭУ A1', 'ТБУ A2', 'ТРКИ-1 B1', 'ТРКИ-2 B2'].map((l, i) => `<li style="--i:${i}"><span>${l}</span></li>`).join('')}</ol>
${points(rki)}${progCta(rki)}
</article>
<article class="prog rv" style="--i:2" id="p-${escRaw(start.id)}">
<h3>${esc(start.title)}</h3>
<ul class="figs">${ui.start.map(([n, l]) => `<li><b>${n}</b><span>${esc(l)}</span></li>`).join('')}</ul>
${points(start)}${progCta(start)}
</article>
</div>
</div>
</section>

<section class="sec unis-sec" id="universities" aria-labelledby="uni-h">
<div class="wrap">
<div class="sec-head rv"><h2 id="uni-h">${esc(t.uni_h)}</h2></div>
<div class="filters rv">
<p class="flabel" id="city-l">${esc(t.city_label)}</p>
<div class="chips" role="group" aria-labelledby="city-l">${t.cities.map(c => chip('city', c, count(c[0]))).join('')}</div>
<p class="flabel" id="prof-l">${esc(t.profile_label)}</p>
<div class="chips" role="group" aria-labelledby="prof-l">${t.profiles.map(p => chip('profile', p, pcount(p[0]))).join('')}</div>
</div>
<p class="result" id="uni-count" aria-live="polite" data-shown="${ui.shown}" data-unis="${ui.unis}">${ui.shown}: ${unis.length} ${ui.unis.split('|').pop()}</p>
<ul class="unis" id="unis">
${unis.map(uniCard).join('\n')}
</ul>
<div class="more-wrap"><button type="button" class="btn line" id="uni-more" aria-controls="unis" aria-expanded="false" data-more="${escRaw(t.uni_more)}" data-less="${escRaw(t.uni_less)}">${esc(t.uni_more)}</button></div>
<p class="empty" id="uni-empty" hidden>${esc(t.uni_empty)}</p>
</div>
</section>

<section class="sec steps" id="admission" aria-labelledby="admission-h">
<div class="wrap">
<div class="sec-head rv"><h2 id="admission-h">${esc(t.admission_h)}</h2><p class="route" aria-hidden="true">${esc(ui.route)}</p></div>
<div class="tabs rv" role="tablist" aria-labelledby="admission-h" hidden>${t.tabs.map((tab, i) =>
  `<button type="button" role="tab" id="tab-${escRaw(tab.id)}" aria-controls="panel-${escRaw(tab.id)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(tab.label)}</button>`).join('')}</div>
${t.tabs.map(tab => `<div class="panel" role="tabpanel" id="panel-${escRaw(tab.id)}" aria-labelledby="tab-${escRaw(tab.id)}" tabindex="0">
<h3 class="panel-h">${esc(tab.label)}</h3>
<ol class="pages">${tab.steps.map(([h, d], i) => `<li class="page rv" style="--i:${i}">${roundStamp(`${'STEP · ЭТАП · 步骤 · '.repeat(3)}`, String(i + 1), i === tab.steps.length - 1 ? 'red' : 'blue', stepTilt[i])}<p class="step-n">${ui.step} ${i + 1} ${ui.stepEnd}</p><h4>${esc(h)}</h4><p>${esc(d)}</p></li>`).join('')}</ol>
</div>`).join('\n')}
</div>
</section>

${partners.length && t.partners_h ? `<section class="sec partners" id="partners" aria-labelledby="partners-h">
<div class="wrap partners-in">
<h2 id="partners-h" class="rv">${esc(t.partners_h)}</h2>
<ul class="plogos">${partners.map((p, i) => `<li class="rv" style="--i:${i}"><img src="${b}img/partners/${escRaw(encodeURIComponent(p.file))}" alt="${escRaw(p.name)}" title="${escRaw(p.name)}" loading="lazy" decoding="async"></li>`).join('')}</ul>
</div>
</section>

` : ''}<section class="sec contact" id="contact" aria-labelledby="form-h">
<div class="wrap contact-in">
<div class="contact-copy rv">
<h2 id="form-h">${esc(t.form_h)}</h2>
<p class="fsub">${esc(t.form_sub)}</p>
<dl class="where"><div><dt>${zh ? '合作单位' : 'Партнёр'}</dt><dd>${esc(t.company.replace(/^[^：:]+[：:]\s*/, ''))}</dd></div><div><dt>${zh ? '地址' : 'Адрес'}</dt><dd>${esc(t.address.replace(/^[^：:]+[：:]\s*/, ''))}</dd></div></dl>
<div class="seal">${roundStamp('XIAMEN · 厦门 · СЯМЭНЬ · XIAMEN · 厦门 · СЯМЭНЬ · ', ui.done, 'red', -10)}</div>
</div>
<div class="formbox rv" id="formbox">
<div class="form-head" aria-hidden="true"><b>${esc(ui.form)}</b><span>${escRaw(ui.formRu)}</span></div>
<p class="picked"></p>
<form class="lead" novalidate data-picked="${escRaw(t.picked_prefix)}" data-err-required="${esc(t.f_required)}" data-err-consent="${esc(t.f_consent_err)}" data-preview="${esc(t.f_preview)}">
<div class="fld"><label for="f-name">${esc(t.f_name)} *</label><input id="f-name" name="name" type="text" autocomplete="name" maxlength="80" required aria-describedby="e-name"><p class="err" id="e-name"></p></div>
<div class="fld"><label for="f-contact" data-default="${escRaw(t.f_contact)}">${esc(t.f_contact)} *</label><input id="f-contact" name="contact" type="text" autocomplete="tel" maxlength="80" required aria-describedby="e-contact"><p class="err" id="e-contact"></p></div>
<div class="fld dir"><label for="f-dir">${esc(t.f_dir)}</label><select id="f-dir" name="direction"><option value="">${esc(t.f_dir_any)}</option>${dirOptions}</select></div>
<div class="fld"><label class="chk"><input name="consent" type="checkbox" required aria-describedby="e-consent"> <span>${esc(t.f_consent)}</span></label><p class="err" id="e-consent"></p></div>
<p class="status" role="status" hidden></p>
<button type="submit" class="btn lg block">${esc(t.f_submit)}${arrow}</button>
</form>
<div class="ok" hidden tabindex="-1">${check}<h3>${esc(t.f_ok_h)}</h3><p>${esc(t.f_ok_p)}</p></div>
</div>
</div>
</section>
</main>

<footer class="foot">
<div class="wrap foot-in">
<p class="logo"><img class="mark" src="${b}img/r.webp" width="36" height="40" alt=""><span class="words"><b>俄罗斯教育中心</b><span>${escRaw(t.brand_en)}</span></span></p>
<div class="foot-meta">
<p>${partnerBtn('footlink')}</p>
<p>${esc(t.company)}</p>
<p>${esc(t.address)}</p>
<p>${esc(t.year)}</p>
</div>
</div>
</footer>

<div class="sticky" id="sticky"><button type="button" class="btn lg block" data-open="">${esc(t.sticky)}</button></div>

<dialog class="modal" id="modal" aria-labelledby="modal-h">
<div class="modal-card">
<button type="button" class="x" id="modal-x" aria-label="${esc(t.close)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
<h2 id="modal-h">${esc(t.form_h)}</h2>
<p class="fsub">${esc(t.form_sub)}</p>
<div class="modal-body"></div>
</div>
</dialog>
</body>
</html>
`;
}
