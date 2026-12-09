/* World Clock Widget — renderer */
(() => {
  'use strict';

  // In a plain browser (preview/testing) there is no Electron bridge.
  const api = window.widget || {
    getState: async () => ({ alwaysOnTop: true, opacity: 1, openAtLogin: false, platform: 'browser', version: 'dev' }),
    setPin() {}, setOpacity() {}, setLogin() {}, hide() {}, minimize() {}, quit() {}, onState() {},
  };

  // ---------------- text ----------------
  const I18N = {
    ko: {
      title: '세계 시간', add: '시계 추가', search: '나라 · 도시 검색 (예: 일본, 뉴욕, 上海)',
      settings: '설정', language: '언어', theme: '테마', dark: '다크', light: '라이트', system: '시스템',
      h24: '24시간제', seconds: '초 표시', compact: '작게 보기', pin: '항상 위에 표시', login: '컴퓨터 켤 때 자동 실행',
      opacity: '투명도', quit: '앱 종료', same: '같은 시간', mine: '내 시간', today: '오늘', tomorrow: '내일', yesterday: '어제',
      h: '시간', m: '분', empty: '＋ 버튼을 눌러 보고 싶은 나라의 시계를 추가하세요.', noResult: '검색 결과가 없습니다',
      remove: '삭제', rename: '더블클릭해서 이름 바꾸기',
      tips: '· 카드를 끌어서 순서를 바꿀 수 있습니다\n· 도시 이름을 더블클릭하면 이름을 바꿀 수 있습니다\n· 창을 닫아도 트레이/메뉴바에 남아 있습니다',
    },
    en: {
      title: 'World Clock', add: 'Add clock', search: 'Search country or city (e.g. Japan, Paris)',
      settings: 'Settings', language: 'Language', theme: 'Theme', dark: 'Dark', light: 'Light', system: 'System',
      h24: '24-hour time', seconds: 'Show seconds', compact: 'Compact view', pin: 'Always on top', login: 'Launch at login',
      opacity: 'Opacity', quit: 'Quit app', same: 'Same time', mine: 'Your time', today: 'Today', tomorrow: 'Tomorrow', yesterday: 'Yesterday',
      h: 'h', m: 'm', empty: 'Press ＋ to add a clock for any country.', noResult: 'No results',
      remove: 'Remove', rename: 'Double-click to rename',
      tips: '· Drag cards to reorder\n· Double-click a city name to rename it\n· Closing the window keeps it in the tray / menu bar',
    },
    zh: {
      title: '世界时钟', add: '添加时钟', search: '搜索国家或城市（例：韩国、纽约）',
      settings: '设置', language: '语言', theme: '主题', dark: '深色', light: '浅色', system: '跟随系统',
      h24: '24小时制', seconds: '显示秒', compact: '紧凑模式', pin: '窗口置顶', login: '开机自动启动',
      opacity: '透明度', quit: '退出', same: '时间相同', mine: '本地时间', today: '今天', tomorrow: '明天', yesterday: '昨天',
      h: '小时', m: '分', empty: '点击 ＋ 添加想查看的国家时间。', noResult: '没有结果',
      remove: '删除', rename: '双击修改名称',
      tips: '· 拖动卡片可调整顺序\n· 双击城市名称可重命名\n· 关闭窗口后仍保留在托盘 / 菜单栏',
    },
    ja: {
      title: '世界時計', add: '時計を追加', search: '国・都市を検索（例：韓国、ニューヨーク）',
      settings: '設定', language: '言語', theme: 'テーマ', dark: 'ダーク', light: 'ライト', system: 'システム',
      h24: '24時間表示', seconds: '秒を表示', compact: 'コンパクト表示', pin: '常に最前面', login: 'ログイン時に起動',
      opacity: '不透明度', quit: '終了', same: '同じ時刻', mine: '現在地', today: '今日', tomorrow: '明日', yesterday: '昨日',
      h: '時間', m: '分', empty: '＋ を押して見たい国の時計を追加してください。', noResult: '結果がありません',
      remove: '削除', rename: 'ダブルクリックで名前を変更',
      tips: '・カードをドラッグして並べ替え\n・都市名をダブルクリックで名前変更\n・ウィンドウを閉じてもトレイ／メニューバーに残ります',
    },
  };

  // Localized names for well-known cities: [ko, zh, ja, extra search aliases]
  const CITY = {
    'Asia/Seoul': ['서울', '首尔', 'ソウル', 'korea 한국 韩国'],
    'Asia/Tokyo': ['도쿄', '东京', '東京', 'osaka 오사카 大阪'],
    'Asia/Shanghai': ['베이징', '北京', '北京', 'beijing shanghai 상하이 上海 광저우 广州 선전 深圳 중국'],
    'Asia/Hong_Kong': ['홍콩', '香港', '香港', ''],
    'Asia/Taipei': ['타이베이', '台北', '台北', 'taiwan 대만'],
    'Asia/Macau': ['마카오', '澳门', 'マカオ', ''],
    'Asia/Singapore': ['싱가포르', '新加坡', 'シンガポール', ''],
    'Asia/Bangkok': ['방콕', '曼谷', 'バンコク', ''],
    'Asia/Ho_Chi_Minh': ['호찌민', '胡志明市', 'ホーチミン', 'hanoi 하노이 河内 saigon'],
    'Asia/Jakarta': ['자카르타', '雅加达', 'ジャカルタ', ''],
    'Asia/Makassar': ['발리 · 마카사르', '巴厘岛', 'バリ', 'bali denpasar'],
    'Asia/Manila': ['마닐라', '马尼拉', 'マニラ', ''],
    'Asia/Kuala_Lumpur': ['쿠알라룸푸르', '吉隆坡', 'クアラルンプール', ''],
    'Asia/Kolkata': ['뉴델리', '新德里', 'ニューデリー', 'delhi mumbai 뭄바이 孟买 kolkata'],
    'Asia/Dubai': ['두바이', '迪拜', 'ドバイ', 'abu dhabi'],
    'Asia/Riyadh': ['리야드', '利雅得', 'リヤド', ''],
    'Asia/Tehran': ['테헤란', '德黑兰', 'テヘラン', ''],
    'Asia/Ulaanbaatar': ['울란바토르', '乌兰巴托', 'ウランバートル', ''],
    'Asia/Vladivostok': ['블라디보스토크', '符拉迪沃斯托克', 'ウラジオストク', ''],
    'Asia/Yangon': ['양곤', '仰光', 'ヤンゴン', ''],
    'Asia/Phnom_Penh': ['프놈펜', '金边', 'プノンペン', ''],
    'Asia/Almaty': ['알마티', '阿拉木图', 'アルマトイ', ''],
    'Asia/Tashkent': ['타슈켄트', '塔什干', 'タシケント', ''],
    'Asia/Karachi': ['카라치', '卡拉奇', 'カラチ', ''],
    'Asia/Dhaka': ['다카', '达卡', 'ダッカ', ''],
    'Asia/Kathmandu': ['카트만두', '加德满都', 'カトマンズ', ''],
    'Europe/London': ['런던', '伦敦', 'ロンドン', 'uk england'],
    'Europe/Paris': ['파리', '巴黎', 'パリ', ''],
    'Europe/Berlin': ['베를린', '柏林', 'ベルリン', 'frankfurt munich 프랑크푸르트 뮌헨'],
    'Europe/Madrid': ['마드리드', '马德里', 'マドリード', 'barcelona 바르셀로나'],
    'Europe/Rome': ['로마', '罗马', 'ローマ', 'milan 밀라노 米兰'],
    'Europe/Amsterdam': ['암스테르담', '阿姆斯特丹', 'アムステルダム', ''],
    'Europe/Brussels': ['브뤼셀', '布鲁塞尔', 'ブリュッセル', ''],
    'Europe/Zurich': ['취리히', '苏黎世', 'チューリッヒ', 'geneva 제네바'],
    'Europe/Vienna': ['빈', '维也纳', 'ウィーン', 'wien'],
    'Europe/Stockholm': ['스톡홀름', '斯德哥尔摩', 'ストックホルム', ''],
    'Europe/Warsaw': ['바르샤바', '华沙', 'ワルシャワ', ''],
    'Europe/Prague': ['프라하', '布拉格', 'プラハ', ''],
    'Europe/Athens': ['아테네', '雅典', 'アテネ', ''],
    'Europe/Lisbon': ['리스본', '里斯本', 'リスボン', ''],
    'Europe/Dublin': ['더블린', '都柏林', 'ダブリン', ''],
    'Europe/Istanbul': ['이스탄불', '伊斯坦布尔', 'イスタンブール', ''],
    'Europe/Moscow': ['모스크바', '莫斯科', 'モスクワ', ''],
    'America/New_York': ['뉴욕', '纽约', 'ニューヨーク', 'washington 워싱턴 华盛顿 boston 보스턴 miami 마이애미'],
    'America/Chicago': ['시카고', '芝加哥', 'シカゴ', 'dallas houston 댈러스 휴스턴'],
    'America/Denver': ['덴버', '丹佛', 'デンバー', ''],
    'America/Los_Angeles': ['로스앤젤레스', '洛杉矶', 'ロサンゼルス', 'la san francisco 샌프란시스코 旧金山 seattle 시애틀 西雅图'],
    'America/Anchorage': ['앵커리지', '安克雷奇', 'アンカレッジ', ''],
    'America/Toronto': ['토론토', '多伦多', 'トロント', 'montreal 몬트리올'],
    'America/Vancouver': ['밴쿠버', '温哥华', 'バンクーバー', ''],
    'America/Mexico_City': ['멕시코시티', '墨西哥城', 'メキシコシティ', ''],
    'America/Sao_Paulo': ['상파울루', '圣保罗', 'サンパウロ', 'rio 리우'],
    'America/Argentina/Buenos_Aires': ['부에노스아이레스', '布宜诺斯艾利斯', 'ブエノスアイレス', ''],
    'America/Bogota': ['보고타', '波哥大', 'ボゴタ', ''],
    'America/Lima': ['리마', '利马', 'リマ', ''],
    'America/Santiago': ['산티아고', '圣地亚哥', 'サンティアゴ', ''],
    'Pacific/Honolulu': ['호놀룰루', '檀香山', 'ホノルル', 'hawaii 하와이 夏威夷'],
    'Pacific/Guam': ['괌', '关岛', 'グアム', ''],
    'Pacific/Saipan': ['사이판', '塞班', 'サイパン', ''],
    'Pacific/Auckland': ['오클랜드', '奥克兰', 'オークランド', 'new zealand'],
    'Australia/Sydney': ['시드니', '悉尼', 'シドニー', 'canberra 캔버라'],
    'Australia/Melbourne': ['멜버른', '墨尔本', 'メルボルン', ''],
    'Australia/Brisbane': ['브리즈번', '布里斯班', 'ブリスベン', ''],
    'Australia/Perth': ['퍼스', '珀斯', 'パース', ''],
    'Africa/Cairo': ['카이로', '开罗', 'カイロ', ''],
    'Africa/Johannesburg': ['요하네스버그', '约翰内斯堡', 'ヨハネスブルグ', ''],
    'Africa/Lagos': ['라고스', '拉各斯', 'ラゴス', ''],
    'Africa/Nairobi': ['나이로비', '内罗毕', 'ナイロビ', ''],
    'UTC': ['UTC', 'UTC', 'UTC', 'gmt utc 협정 세계시 协调世界时'],
  };
  const LANG_IDX = { ko: 0, zh: 1, ja: 2 };

  // ---------------- settings ----------------
  const LS = { clocks: 'wcw.clocks', prefs: 'wcw.prefs' };
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const prefs = Object.assign({ lang: 'auto', theme: 'dark', h24: true, sec: false, compact: false }, load(LS.prefs, {}));
  let clocks = load(LS.clocks, null);
  if (!Array.isArray(clocks)) {
    const picks = [localTz, 'Asia/Seoul', 'Asia/Shanghai', 'Asia/Tokyo', 'America/New_York', 'Europe/London'];
    clocks = [...new Set(picks)].slice(0, 5).map(tz => ({ tz }));
    save(LS.clocks, clocks);
  }

  const lang = () => {
    if (prefs.lang !== 'auto') return prefs.lang;
    const n = (navigator.language || 'en').toLowerCase();
    return n.startsWith('ko') ? 'ko' : n.startsWith('zh') ? 'zh' : n.startsWith('ja') ? 'ja' : 'en';
  };
  const T = (k) => (I18N[lang()] || I18N.en)[k] ?? I18N.en[k] ?? k;
  const locale = () => ({ ko: 'ko-KR', zh: 'zh-CN', ja: 'ja-JP', en: 'en-US' }[lang()]);

  // ---------------- time zone helpers ----------------
  const TZ_COUNTRIES = new Map(window.TZ_DATA);
  if (!TZ_COUNTRIES.has('UTC')) TZ_COUNTRIES.set('UTC', []);
  if (!TZ_COUNTRIES.has(localTz)) TZ_COUNTRIES.set(localTz, []);

  const regionNames = {};
  const countryName = (code, lg = lang()) => {
    if (!code) return '';
    try {
      regionNames[lg] ||= new Intl.DisplayNames([lg], { type: 'region' });
      return regionNames[lg].of(code) || code;
    } catch { return code; }
  };
  const EN_NAME = { 'Asia/Shanghai': 'Beijing', 'Asia/Kolkata': 'New Delhi', 'Asia/Makassar': 'Bali · Makassar', 'Asia/Ho_Chi_Minh': 'Ho Chi Minh City' };
  const cityEn = (tz) => EN_NAME[tz] || (tz === 'UTC' ? 'UTC' : tz.split('/').pop().replace(/_/g, ' '));
  const cityName = (tz) => {
    const i = LANG_IDX[lang()];
    return (i !== undefined && CITY[tz]) ? CITY[tz][i] : cityEn(tz);
  };
  const primaryCountry = (tz) => (TZ_COUNTRIES.get(tz) || [])[0];

  // offset of tz from UTC, in minutes, at time `d`
  const dtfCache = {};
  function offsetMin(tz, d = new Date()) {
    const f = dtfCache[tz] ||= new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    });
    const p = Object.fromEntries(f.formatToParts(d).map(x => [x.type, x.value]));
    const asUTC = Date.UTC(+p.year, p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return Math.round((asUTC - Math.floor(d.getTime() / 1000) * 1000) / 60000);
  }
  function fmtUtc(min) {
    const s = min < 0 ? '−' : '+'; const a = Math.abs(min);
    return `UTC${s}${Math.floor(a / 60)}${a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''}`;
  }
  function fmtDiff(min) {
    if (min === 0) return T('same');
    const s = min < 0 ? '−' : '+'; const a = Math.abs(min);
    const h = Math.floor(a / 60), m = a % 60;
    return `${s}${h ? h + T('h') : ''}${m ? (h && lang() !== 'en' ? ' ' : '') + m + T('m') : ''}`;
  }
  const partsCache = {};
  function partsIn(tz, d) {
    const f = partsCache[tz] ||= new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' });
    const p = Object.fromEntries(f.formatToParts(d).map(x => [x.type, x.value]));
    return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: p.minute, s: p.second };
  }

  // ---------------- search index ----------------
  let INDEX = null;
  function buildIndex() {
    INDEX = [...TZ_COUNTRIES.entries()].map(([tz, codes]) => {
      const c = CITY[tz];
      const names = [tz, cityEn(tz), ...(c ? c : []), ...codes];
      for (const lg of ['ko', 'en', 'zh', 'ja']) codes.forEach(cc => names.push(countryName(cc, lg)));
      return { tz, popular: !!c, key: names.join(' ').toLowerCase() };
    }).sort((a, b) => (b.popular - a.popular) || a.tz.localeCompare(b.tz));
  }
  function search(q) {
    if (!INDEX) buildIndex();
    q = q.trim().toLowerCase();
    if (!q) return INDEX.filter(x => x.popular).slice(0, 60);
    const words = q.split(/\s+/);
    return INDEX.filter(x => words.every(w => x.key.includes(w))).slice(0, 80);
  }

  // ---------------- rendering ----------------
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function applyStaticText() {
    document.documentElement.lang = lang();
    $('#title').textContent = T('title');
    $('#btnAdd').title = T('add');
    $('#btnPin').title = T('pin');
    $('#btnSettings').title = T('settings');
    $('#settingsTitle').textContent = T('settings');
    $('#search').placeholder = T('search');
    document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = T(n.dataset.i18n); });
    document.querySelector('.hint').innerHTML = T('tips').split('\n').map(escapeHtml).join('<br>');
  }
  const escapeHtml = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function applyTheme() {
    const dark = prefs.theme === 'auto' ? matchMedia('(prefers-color-scheme: dark)').matches : prefs.theme === 'dark';
    document.body.classList.toggle('light', !dark);
    document.body.classList.toggle('compact', !!prefs.compact);
  }

  function renderClocks() {
    const box = $('#clocks');
    box.innerHTML = '';
    if (!clocks.length) { box.appendChild(el('div', 'empty', T('empty'))); return; }
    clocks.forEach((c, i) => {
      const card = el('div', 'clock' + (c.tz === localTz ? ' local' : ''));
      card.draggable = true;
      card.dataset.i = i;

      const place = el('div', 'place');
      const city = el('div', 'city', c.label || cityName(c.tz));
      city.title = T('rename');
      city.addEventListener('dblclick', (e) => { e.stopPropagation(); startRename(card, city, i); });
      const meta = el('div', 'meta');
      place.append(city, meta);

      const tw = el('div', 'time-wrap');
      const time = el('div', 'time');
      const date = el('div', 'date');
      tw.append(time, date);

      const rm = el('button', 'remove', '✕');
      rm.title = T('remove');
      rm.addEventListener('click', (e) => { e.stopPropagation(); clocks.splice(i, 1); save(LS.clocks, clocks); renderClocks(); });

      card.append(place, tw, rm);
      card._refs = { meta, time, date, tz: c.tz };
      attachDnD(card);
      box.appendChild(card);
    });
    tick();
  }

  function startRename(card, city, i) {
    card.draggable = false;
    const inp = el('input', 'label-input');
    inp.value = clocks[i].label || cityName(clocks[i].tz);
    city.replaceWith(inp);
    inp.focus(); inp.select();
    const done = (commit) => {
      if (commit) {
        const v = inp.value.trim();
        if (!v || v === cityName(clocks[i].tz)) delete clocks[i].label; else clocks[i].label = v;
        save(LS.clocks, clocks);
      }
      renderClocks();
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); });
    inp.addEventListener('blur', () => done(true));
  }

  // drag & drop reorder
  let dragFrom = null;
  function attachDnD(card) {
    card.addEventListener('dragstart', (e) => { dragFrom = +card.dataset.i; card.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
    card.addEventListener('dragend', () => { card.classList.remove('dragging'); document.querySelectorAll('.drop-target').forEach(n => n.classList.remove('drop-target')); });
    card.addEventListener('dragover', (e) => { e.preventDefault(); card.classList.add('drop-target'); });
    card.addEventListener('dragleave', () => card.classList.remove('drop-target'));
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      const to = +card.dataset.i;
      if (dragFrom === null || dragFrom === to) return;
      const [m] = clocks.splice(dragFrom, 1);
      clocks.splice(to, 0, m);
      dragFrom = null;
      save(LS.clocks, clocks);
      renderClocks();
    });
  }

  function tick() {
    const now = new Date();
    const localOff = offsetMin(localTz, now);
    const lp = partsIn(localTz, now);
    const localDay = Date.UTC(lp.y, lp.mo - 1, lp.d);
    const loc = locale();
    const dateFmt = {};

    document.querySelectorAll('.clock').forEach(card => {
      const r = card._refs; if (!r) return;
      const p = partsIn(r.tz, now);
      const off = offsetMin(r.tz, now);

      // time
      let h = p.h, ampm = '';
      if (!prefs.h24) {
        ampm = new Intl.DateTimeFormat(loc, { timeZone: r.tz, hour: 'numeric', hour12: true })
          .formatToParts(now).find(x => x.type === 'dayPeriod')?.value || (h < 12 ? 'AM' : 'PM');
        h = h % 12 || 12;
      }
      const hh = prefs.h24 ? String(h).padStart(2, '0') : String(h);
      r.time.innerHTML = `${hh}:${p.mi}` + (prefs.sec ? `<span class="sec">:${p.s}</span>` : '') + (ampm ? `<span class="ampm">${escapeHtml(ampm)}</span>` : '');

      // date + relative day
      const f = dateFmt[r.tz] ||= new Intl.DateTimeFormat(loc, { timeZone: r.tz, month: 'short', day: 'numeric', weekday: 'short' });
      const dayDiff = Math.round((Date.UTC(p.y, p.mo - 1, p.d) - localDay) / 86400000);
      const rel = dayDiff === 1 ? T('tomorrow') : dayDiff === -1 ? T('yesterday') : '';
      const isDay = p.h >= 6 && p.h < 18;
      r.date.innerHTML = `<span class="phase ${isDay ? 'day' : 'night'}">${isDay ? '☀' : '☾'}</span>` + escapeHtml(f.format(now) + (rel ? ` · ${rel}` : ''));

      // meta: country · UTC offset · difference from me
      const country = countryName(primaryCountry(r.tz));
      const diff = r.tz === localTz ? T('mine') : fmtDiff(off - localOff);
      r.meta.textContent = [country, fmtUtc(off), diff].filter(Boolean).join(' · ');
    });

    // refresh visible search times once per minute is enough, but cheap to do every tick
    if (!$('#addPanel').classList.contains('hidden')) updateResultTimes(now);
  }

  // ---------------- add panel ----------------
  let activeIdx = 0;
  function renderResults() {
    const list = $('#results');
    list.innerHTML = '';
    const items = search($('#search').value);
    if (!items.length) { list.appendChild(el('li', 'r-sub', T('noResult'))); return; }
    const have = new Set(clocks.map(c => c.tz));
    activeIdx = Math.min(activeIdx, items.length - 1);
    items.forEach((it, i) => {
      const li = el('li', (have.has(it.tz) ? 'added' : '') + (i === activeIdx ? ' active' : ''));
      const left = el('div'); left.style.minWidth = '0';
      const cc = TZ_COUNTRIES.get(it.tz) || [];
      left.append(
        el('div', 'r-name', cityName(it.tz) + (cc.length ? ` · ${countryName(cc[0])}` : '')),
        el('div', 'r-sub', it.tz),
      );
      const t = el('div', 'r-time'); t.dataset.tz = it.tz;
      li.append(left, t);
      li.addEventListener('click', () => addClock(it.tz));
      li._tz = it.tz;
      list.appendChild(li);
    });
    updateResultTimes(new Date());
  }
  function updateResultTimes(now) {
    document.querySelectorAll('.r-time').forEach(n => {
      const p = partsIn(n.dataset.tz, now);
      n.textContent = `${String(p.h).padStart(2, '0')}:${p.mi}`;
    });
  }
  function addClock(tz) {
    if (clocks.some(c => c.tz === tz)) return;
    clocks.push({ tz });
    save(LS.clocks, clocks);
    renderClocks();
    closePanels();
    const box = $('#clocks'); box.scrollTop = box.scrollHeight;
  }
  function openAdd() {
    closePanels();
    $('#addPanel').classList.remove('hidden');
    $('#search').value = '';
    activeIdx = 0;
    renderResults();
    setTimeout(() => $('#search').focus(), 0);
  }
  function closePanels() {
    $('#addPanel').classList.add('hidden');
    $('#settingsPanel').classList.add('hidden');
  }

  // ---------------- settings panel ----------------
  let state = {};
  async function openSettings() {
    closePanels();
    state = await api.getState();
    $('#optLang').value = prefs.lang;
    $('#optTheme').value = prefs.theme;
    $('#opt24').checked = prefs.h24;
    $('#optSec').checked = prefs.sec;
    $('#optCompact').checked = prefs.compact;
    $('#optPin').checked = !!state.alwaysOnTop;
    $('#optLogin').checked = !!state.openAtLogin;
    $('#optOpacity').value = Math.round((state.opacity || 1) * 100);
    $('#ver').textContent = 'v' + (state.version || '');
    $('#settingsPanel').classList.remove('hidden');
  }
  function setPref(k, v) {
    prefs[k] = v; save(LS.prefs, prefs);
    applyTheme(); applyStaticText(); renderClocks();
  }
  function reflectPin(on) { $('#btnPin').classList.toggle('on', !!on); $('#optPin').checked = !!on; }

  // ---------------- wiring ----------------
  $('#btnAdd').addEventListener('click', () => $('#addPanel').classList.contains('hidden') ? openAdd() : closePanels());
  $('#closeAdd').addEventListener('click', closePanels);
  $('#btnSettings').addEventListener('click', () => $('#settingsPanel').classList.contains('hidden') ? openSettings() : closePanels());
  $('#closeSettings').addEventListener('click', closePanels);
  $('#btnHide').addEventListener('click', () => api.hide());
  $('#btnPin').addEventListener('click', () => { const on = !$('#btnPin').classList.contains('on'); reflectPin(on); api.setPin(on); });
  $('#btnQuit').addEventListener('click', () => api.quit());

  $('#search').addEventListener('input', () => { activeIdx = 0; renderResults(); });
  $('#search').addEventListener('keydown', (e) => {
    const lis = [...document.querySelectorAll('#results li')].filter(l => l._tz);
    if (e.key === 'ArrowDown') { activeIdx = Math.min(activeIdx + 1, lis.length - 1); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { activeIdx = Math.max(activeIdx - 1, 0); e.preventDefault(); }
    else if (e.key === 'Enter') { if (lis[activeIdx]) addClock(lis[activeIdx]._tz); return; }
    else if (e.key === 'Escape') { closePanels(); return; }
    else return;
    lis.forEach((l, i) => l.classList.toggle('active', i === activeIdx));
    lis[activeIdx]?.scrollIntoView({ block: 'nearest' });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanels(); });

  $('#optLang').addEventListener('change', (e) => { setPref('lang', e.target.value); openSettings(); });
  $('#optTheme').addEventListener('change', (e) => setPref('theme', e.target.value));
  $('#opt24').addEventListener('change', (e) => setPref('h24', e.target.checked));
  $('#optSec').addEventListener('change', (e) => setPref('sec', e.target.checked));
  $('#optCompact').addEventListener('change', (e) => setPref('compact', e.target.checked));
  $('#optPin').addEventListener('change', (e) => { reflectPin(e.target.checked); api.setPin(e.target.checked); });
  $('#optLogin').addEventListener('change', (e) => api.setLogin(e.target.checked));
  $('#optOpacity').addEventListener('input', (e) => api.setOpacity(e.target.value / 100));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  api.onState((s) => reflectPin(s.alwaysOnTop));

  // ---------------- start ----------------
  (async () => {
    state = await api.getState();
    if (state.platform === 'win32' || state.platform === 'linux') document.body.classList.add('win');
    reflectPin(state.alwaysOnTop);
    applyTheme();
    applyStaticText();
    renderClocks();
    // tick on each second boundary
    const loop = () => { tick(); setTimeout(loop, 1000 - (Date.now() % 1000) + 5); };
    loop();
  })();
})();
