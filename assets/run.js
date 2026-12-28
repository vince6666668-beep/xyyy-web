/* 校园跑模块：规则默认值、模拟会话、记录与工具函数 */
(function () {
  var CFG = {
    name: '校园夜跑',
    term: '12月8日 — 12月28日',
    days: 21,
    nightDays: [1, 2, 3, 4],     // 周一至周四
    nightStart: 18,              // 18:00
    nightEnd: 22,                // 22:00
    lapMeters: 400,              // 标准跑道一圈
    paceSec: 340,                // 模拟配速 5'40"/km
    targetLaps: 2,               // 达标圈数：2 圈
    targetMeters: 800,           // 达标里程：800m
    totalPeople: 486,
    myRank: 37,
    myBase: { dist: 46800, days: 9, groupDays: 9 },
    modes: {
      group: { key: 'group', name: '集体跑', desc: '夜跑时段 · 操场内 · 计入完成率' },
      fun:   { key: 'fun',   name: '欢乐跑', desc: '不限时段区域 · 只记里程' }
    },
    tiers: [
      { name: '运动之星', range: '前 10%', min: 0, max: 10 },
      { name: '坚持之星', range: '10% – 15%', min: 10, max: 15 },
      { name: '夜跑达人', range: '15% – 30%', min: 15, max: 30 }
    ],
    me: { name: '刘同学', sid: '**********88', cls: '25软件技术2班', college: '信息工程学院', grade: '2025级', phone: '138****6021' }
  };
  window.RUN_CFG = CFG;

  /* 时段判断：周一至周四 18:00–22:00 */
  window.runIsNight = function (d) {
    d = d || new Date();
    var day = d.getDay();
    var h = d.getHours() + d.getMinutes() / 60;
    return CFG.nightDays.indexOf(day) >= 0 && h >= CFG.nightStart && h < CFG.nightEnd;
  };

  window.runSpeed = function () { return 1000 / CFG.paceSec; };

  /* 运动模式：集体跑 / 欢乐跑 */
  window.runModeMeta = function (k) { return CFG.modes[k] || CFG.modes.group; };
  window.runModeOf = function (rec) { return (rec && rec.mode) || 'group'; };
  /* 是否达标：2 圈 800m */
  window.runIsReach = function (meters) { return (meters || 0) >= CFG.targetMeters; };
  window.runGoalPct = function (meters) {
    return Math.max(0, Math.min(100, Math.round((meters || 0) / CFG.targetMeters * 100)));
  };

  window.runFmtClock = function (sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };

  window.runFmtPace = function (secPerKm) {
    secPerKm = Math.round(secPerKm || 0);
    var m = Math.floor(secPerKm / 60), s = secPerKm % 60;
    return m + "'" + String(s).padStart(2, '0') + '"';
  };

  window.runFmtDist = function (meters) { return (Math.round(meters) / 1000).toFixed(2); };
  window.runLaps = function (meters) { return Math.floor(meters / CFG.lapMeters); };

  window.runTierOf = function (rank, people) {
    var pct = (rank / (people || CFG.totalPeople)) * 100;
    var hit = null;
    for (var i = 0; i < CFG.tiers.length; i++) {
      if (pct > CFG.tiers[i].min && pct <= CFG.tiers[i].max) { hit = CFG.tiers[i]; break; }
    }
    return { pct: pct, tier: hit };
  };

  /* 进行中的运动（退出再回来可继续） */
  window.runGetActive = function () {
    try { return JSON.parse(localStorage.getItem('run_active') || 'null'); } catch (e) { return null; }
  };
  window.runSaveActive = function (s) {
    try { localStorage.setItem('run_active', JSON.stringify(s)); } catch (e) {}
  };
  window.runClearActive = function () {
    try { localStorage.removeItem('run_active'); } catch (e) {}
  };

  /* 记录：预置示例 + 本地新增 */
  var SEED = [
    { id: 'r1', date: '12月16日', week: '周三', start: '18:42', end: '18:58', dur: 992, dist: 2860, pace: 347, night: true, area: '操场内', tag: '有效', mode: 'group' },
    { id: 'r2', date: '12月15日', week: '周二', start: '19:05', end: '19:20', dur: 910, dist: 2510, pace: 363, night: true, area: '操场内', tag: '有效', mode: 'group' },
    { id: 'r3', date: '12月14日', week: '周一', start: '18:30', end: '18:46', dur: 935, dist: 2620, pace: 357, night: true, area: '操场内', tag: '有效', mode: 'group' },
    { id: 'r4', date: '12月13日', week: '周日', start: '10:20', end: '10:33', dur: 785, dist: 2240, pace: 350, night: false, area: '不限区域', tag: '有效', mode: 'fun' },
    { id: 'r5', date: '12月11日', week: '周五', start: '19:10', end: '19:28', dur: 1050, dist: 3010, pace: 349, night: false, area: '不限区域', tag: '有效', mode: 'fun' },
    { id: 'r6', date: '12月10日', week: '周三', start: '19:20', end: '19:38', dur: 1080, dist: 3080, pace: 350, night: true, area: '操场内', tag: '补卡', mode: 'group' }
  ];
  window.runLocalRecords = function () {
    try { return JSON.parse(localStorage.getItem('run_records') || '[]'); } catch (e) { return []; }
  };
  window.runAllRecords = function () {
    return window.runLocalRecords().concat(SEED);
  };
  window.runFindRecord = function (id) {
    var all = window.runAllRecords(), i;
    for (i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return all[0] || null;
  };
  window.runSaveRecord = function (rec) {
    var local = window.runLocalRecords();
    local.unshift(rec);
    try { localStorage.setItem('run_records', JSON.stringify(local.slice(0, 30))); } catch (e) {}
  };

  /* 今日是否已打卡（用于首页状态提示） */
  window.runTodayDone = function () {
    var d = new Date(), key = (d.getMonth() + 1) + '月' + d.getDate() + '日';
    var all = window.runAllRecords(), i;
    for (i = 0; i < all.length; i++) {
      if (all[i].date === key && all[i].tag !== '无效') return true;
    }
    return false;
  };

  /* 我的累计数据（含本地新增记录）；完成率只统计集体跑 */
  window.runMyStats = function () {
    var local = window.runLocalRecords();
    var extraDist = 0, extraDays = 0, extraGroupDays = 0, i;
    for (i = 0; i < local.length; i++) {
      extraDist += local[i].dist;
      extraDays += 1;
      if (window.runModeOf(local[i]) === 'group') extraGroupDays += 1;
    }
    var dist = CFG.myBase.dist + extraDist;
    var days = CFG.myBase.days + extraDays;
    var groupDays = CFG.myBase.groupDays + extraGroupDays;
    var rate = Math.min(100, Math.round(groupDays / 10 * 100));
    var rank = Math.max(1, CFG.myRank - extraDays);
    return { dist: dist, days: days, groupDays: groupDays, rate: rate, rank: rank, total: CFG.totalPeople };
  };

  /* ===== 多周期（日/周/月/学期）与范围（全校/学院/年级/班级）榜单 ===== */
  function fmtMD(d) { return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }

  window.runPeriodMeta = function (key) {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    if (key === 'day') return { key: 'day', name: '日榜', range: fmtMD(now), note: '自然日 00:00–24:00 · 实时更新' };
    if (key === 'week') {
      var s = new Date(y, m, now.getDate());
      s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
      var e = new Date(s); e.setDate(s.getDate() + 6);
      return { key: 'week', name: '周榜', range: fmtMD(s) + '–' + fmtMD(e), note: '自然周（周一至周日）· 实时更新' };
    }
    if (key === 'month') {
      var last = new Date(y, m + 1, 0).getDate();
      return { key: 'month', name: '月榜', range: (m + 1) + '月1日–' + (m + 1) + '月' + last + '日', note: '自然月 · 实时更新' };
    }
    return { key: 'term', name: '学期榜', range: CFG.term, note: '2026-2027 学年第一学期 · 共 ' + CFG.days + ' 天 · 实时更新' };
  };

  window.runScopeMeta = function (key) {
    if (key === 'college') return { key: 'college', name: CFG.me.college, total: 132 };
    if (key === 'grade') return { key: 'grade', name: CFG.me.grade, total: 168 };
    if (key === 'class') return { key: 'class', name: CFG.me.cls, total: 46 };
    return { key: 'all', name: '全校', total: CFG.totalPeople };
  };

  /* 榜单演示候选人（姓名 / 学院 / 年级 / 班级 / 各周期指标） */
  var CLS_DEFS = [
    ['25软件技术2班', '2025级', '信息工程学院'],
    ['25软件技术1班', '2025级', '信息工程学院'],
    ['24软件技术1班', '2024级', '信息工程学院'],
    ['24软件技术2班', '2024级', '信息工程学院'],
    ['24计算机网络1班', '2024级', '信息工程学院'],
    ['25大数据技术1班', '2025级', '信息工程学院'],
    ['25大数据与会计1班', '2025级', '经济管理学院'],
    ['24电子商务1班', '2024级', '经济管理学院'],
    ['24大数据与会计2班', '2024级', '经济管理学院'],
    ['25现代物流管理1班', '2025级', '经济管理学院'],
    ['23电子商务2班', '2023级', '经济管理学院'],
    ['25护理1班', '2025级', '护理学院'],
    ['24护理1班', '2024级', '护理学院'],
    ['24护理2班', '2024级', '护理学院'],
    ['23护理2班', '2023级', '护理学院'],
    ['25助产1班', '2025级', '护理学院'],
    ['25学前教育1班', '2025级', '教育学院'],
    ['24学前教育2班', '2024级', '教育学院'],
    ['24早期教育1班', '2024级', '教育学院'],
    ['25音乐教育1班', '2025级', '教育学院'],
    ['25机电一体化1班', '2025级', '机电工程学院'],
    ['24机电一体化1班', '2024级', '机电工程学院'],
    ['24汽车检测1班', '2024级', '机电工程学院'],
    ['23汽修1班', '2023级', '机电工程学院'],
    ['25工业机器人1班', '2025级', '机电工程学院']
  ];
  var NAMES = ['林晓彤', '陈嘉怡', '黄俊杰', '周子昂', '吴倩', '梁思远', '郑浩然', '何雨婷', '刘子涵', '张宇航',
    '李梓萱', '王俊熙', '陈欣怡', '杨博文', '黄诗涵', '赵明轩', '周雨桐', '吴泽宇', '徐梦洁', '孙浩然',
    '马思琪', '朱宇航', '胡佳怡', '郭子涵', '何俊豪', '高欣妍', '林志远', '罗雅琪', '郑凯文', '谢雨欣',
    '韩明宇', '唐思雨', '冯俊杰', '于梦瑶', '董浩宇', '萧雨萱', '程子豪', '曹佳宁', '袁浩然', '邓诗琪', '许文博'];
  var FORCE_CLASS = { 5: 0, 11: 0, 17: 0, 23: 0, 29: 0, 33: 0, 36: 0, 38: 0, 40: 0 };

  function buildPool() {
    var pool = [], i;
    for (i = 0; i < NAMES.length; i++) {
      var ci = FORCE_CLASS.hasOwnProperty(i) ? FORCE_CLASS[i] : (i % CLS_DEFS.length);
      var cd = CLS_DEFS[ci];
      var termKm = i < 36 ? 78.4 - i * 0.88 : 44.2 - (i - 36) * 3.5;
      var termDays = i < 36 ? Math.max(9, Math.round(16 - i * 0.18)) : 8 - (i - 36);
      var termRate = i < 36 ? Math.max(88, Math.round(100 - i * 0.32)) : 86 - (i - 36) * 2;
      var monthKm = Math.round(termKm * (0.52 + ((i * 7) % 18) / 100) * 10) / 10;
      var monthDays = Math.max(2, Math.round(termDays * 0.65));
      var monthRate = Math.min(100, Math.max(45, Math.round(termRate * 0.88 + ((i * 5) % 9) - 3)));
      var weekDays = 1 + (i * 3) % 4;
      var weekKm = Math.round(termKm * (0.15 + ((i * 11) % 14) / 100) * 10) / 10;
      var dayKm = Math.round((1.2 + ((i * 13) % 33) / 10 + i * 0.01) * 100) / 100;
      pool.push({
        name: NAMES[i], cls: cd[0], grade: cd[1], college: cd[2], isMe: false,
        m: {
          day: { km: dayKm, days: 1, rate: 100 },
          week: { km: weekKm, days: weekDays, rate: weekDays * 25 },
          month: { km: monthKm, days: monthDays, rate: monthRate },
          term: { km: Math.round(termKm * 10) / 10, days: termDays, rate: termRate }
        }
      });
    }
    return pool;
  }
  var POOL = buildPool();

  /* 我的各周期数据：日/周按本次实际记录累计；月/学期含演示基础数据 */
  window.runPeriodStats = function (period) {
    var local = window.runLocalRecords(), localDist = 0, localDays = 0, i;
    for (i = 0; i < local.length; i++) { localDist += local[i].dist; localDays += 1; }
    if (period === 'day' || period === 'week') {
      return {
        km: Math.round(localDist / 10) / 100,
        days: localDays > 0 ? 1 : 0,
        rate: localDays > 0 ? 100 : 0,
        ranked: localDays > 0
      };
    }
    if (period === 'month') {
      var mDays = 7 + localDays;
      return {
        km: Math.round((32600 + localDist) / 10) / 100,
        days: mDays,
        rate: Math.min(100, Math.round(mDays / 9 * 100)),
        ranked: true
      };
    }
    var st = window.runMyStats();
    return { km: Math.round(st.dist / 10) / 100, days: st.days, rate: st.rate, ranked: true, baseRank: st.rank };
  };

  window.runPeriodBoard = function (period, metric, scope) {
    var meta = window.runPeriodMeta(period);
    var sm = window.runScopeMeta(scope);
    if (period === 'day' && metric !== 'km') metric = 'km';
    var list = POOL.filter(function (c) {
      if (scope === 'college') return c.college === CFG.me.college;
      if (scope === 'grade') return c.grade === CFG.me.grade;
      if (scope === 'class') return c.cls === CFG.me.cls;
      return true;
    }).map(function (c) {
      var v = c.m[period];
      return { name: c.name, cls: c.cls, grade: c.grade, college: c.college, isMe: false, km: v.km, days: v.days, rate: v.rate };
    });

    var me = window.runPeriodStats(period);
    if (me.ranked) {
      list.push({ name: CFG.me.name, cls: CFG.me.cls, grade: CFG.me.grade, college: CFG.me.college, isMe: true, km: me.km, days: me.days, rate: me.rate });
    }
    list.sort(function (a, b) {
      if (b[metric] !== a[metric]) return b[metric] - a[metric];
      if (b.days !== a.days) return b.days - a.days;
      if (b.km !== a.km) return b.km - a.km;
      if (b.rate !== a.rate) return b.rate - a.rate;
      return a.name.localeCompare(b.name, 'zh');
    });
    var prev = null, rank = 0;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!prev || c[metric] !== prev[metric] || c.days !== prev.days) rank = i + 1;
      c.rank = rank;
      prev = c;
    }

    var total = sm.total;
    var meRow = null;
    for (var j = 0; j < list.length; j++) if (list[j].isMe) meRow = list[j];
    if (meRow && period === 'term' && scope === 'all' && me.baseRank) {
      meRow.rank = me.baseRank;
      total = CFG.totalPeople;
    }
    var my = {
      ranked: !!meRow, rank: meRow ? meRow.rank : null,
      km: me.km, days: me.days, rate: me.rate,
      pct: meRow ? meRow.rank / total * 100 : null,
      tier: meRow ? window.runTierOf(meRow.rank, total).tier : null
    };
    return { period: period, metric: metric, scope: scope, meta: meta, scopeMeta: sm, total: total, my: my, list: list };
  };

  /* 校园示意地图 SVG（广州华南商贸职业学院 · 长学路校区）
     opts.progress: 0~1 本圈完成比例
     opts.showTrail: 是否显示已跑轨迹（默认 true）
     opts.idPrefix: 动态元素 id 前缀（默认空，元素 id 为 runTrail / runDot） */
  window.runTrackSvg = function (opts) {
    opts = opts || {};
    var p = Math.max(0, Math.min(1, opts.progress == null ? 0.42 : opts.progress));
    var pre = opts.idPrefix || '';
    var trailAttr = opts.showTrail === false ? '0 1' : p + ' 1';
    var d = 'M154 140 H226 A35 35 0 0 1 226 210 H154 A35 35 0 0 1 154 140 Z';

    var blds = [
      [8, 8, 80, 38, '1#教学楼'],
      [96, 8, 80, 38, '2#教学楼'],
      [184, 8, 80, 38, '3#教学楼'],
      [272, 8, 80, 38, '4#教学楼'],
      [8, 52, 80, 38, '图书馆'],
      [96, 52, 80, 38, '1#实训楼'],
      [184, 52, 80, 38, '2#实训楼'],
      [272, 52, 80, 38, '3#实训楼'],
      [8, 96, 88, 24, '第一食堂'],
      [8, 123, 88, 24, '第二食堂'],
      [8, 150, 88, 24, '第三食堂'],
      [8, 177, 88, 24, '学生宿舍1栋'],
      [8, 204, 88, 24, '学生宿舍2栋'],
      [8, 231, 88, 24, '学生宿舍3栋'],
      [270, 96, 82, 27, '篮球场'],
      [270, 127, 82, 27, '网球场'],
      [270, 158, 82, 27, '匹克球场'],
      [270, 189, 82, 27, '室内羽毛球馆'],
      [270, 220, 82, 25, '健身房']
    ];
    var bSvg = '';
    for (var i = 0; i < blds.length; i++) {
      var b = blds[i];
      bSvg += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="3" fill="#e1e6e3"/>' +
        '<text x="' + (b[0] + b[2] / 2) + '" y="' + (b[1] + b[3] / 2 + 3.5) + '" text-anchor="middle" font-size="9.5" fill="#66716c">' + b[4] + '</text>';
    }
    return '<svg class="track-svg" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="360" height="300" fill="#edf1ee"/>' +
      /* 绿化 */
      '<circle cx="100" cy="106" r="3.5" fill="#cfe4cc"/><circle cx="100" cy="236" r="3.5" fill="#cfe4cc"/>' +
      '<circle cx="266" cy="70" r="3.5" fill="#cfe4cc"/><circle cx="265" cy="255" r="3.5" fill="#cfe4cc"/>' +
      /* 长学路 + 校门 */
      '<rect x="0" y="270" width="360" height="30" fill="#dfe3e0"/>' +
      '<line x1="2" y1="285" x2="358" y2="285" stroke="#f1f3f2" stroke-width="1.2" stroke-dasharray="8 8"/>' +
      '<text x="10" y="289" font-size="9.5" fill="#8a938f">长学路</text>' +
      '<text x="352" y="289" text-anchor="end" font-size="9.5" fill="#7d8782" font-weight="600">广州华南商贸职业学院</text>' +
      '<rect x="230" y="270" width="14" height="18" fill="#f4f6f5"/>' +
      '<rect x="226" y="268" width="3" height="16" rx="1" fill="#07C160"/><rect x="245" y="268" width="3" height="16" rx="1" fill="#07C160"/>' +
      '<text x="237" y="263" text-anchor="middle" font-size="8.5" fill="#6f7974">校门</text>' +
      /* 建筑与场地 */
      bSvg +
      /* 足球场 */
      '<rect x="270" y="249" width="82" height="17" rx="2" fill="#dcecd9"/>' +
      '<text x="311" y="261" text-anchor="middle" font-size="8.5" fill="#5f835c">足球场</text>' +
      /* 田径场与内场 */
      '<path d="' + d + '" fill="#f8f9f8" stroke="#dfe4e1" stroke-width="32" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#eef2ef" stroke-width="24" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#ffffff" stroke-width="0.8" stroke-dasharray="2 6" stroke-linejoin="round"/>' +
      '<ellipse cx="190" cy="175" rx="50" ry="20" fill="#dcecd9"/>' +
      '<ellipse cx="190" cy="175" rx="34" ry="14" fill="none" stroke="#c9dfc6" stroke-width="1.2"/>' +
      '<line x1="190" y1="155" x2="190" y2="195" stroke="#c9dfc6" stroke-width="1.2"/>' +
      '<text x="190" y="172" text-anchor="middle" font-size="11" fill="#5f835c" font-weight="600">田径场</text>' +
      '<text x="190" y="185" text-anchor="middle" font-size="8.5" fill="#7fa37c">400m 标准跑道</text>' +
      /* 起点 */
      '<text x="154" y="134" text-anchor="middle" font-size="8.5" fill="#07C160" font-weight="600">起点</text>' +
      /* 已跑轨迹 */
      '<path id="' + pre + 'runTrail" d="' + d + '" pathLength="1" fill="none" stroke="#07C160" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="' + trailAttr + '"/>' +
      /* 当前位置 */
      '<circle id="' + pre + 'runDot" cx="154" cy="140" r="6" fill="#07C160" stroke="#fff" stroke-width="2"/>' +
      '</svg>';
  };

  window.runSetTrackProgress = function (p, pre) {
    pre = pre || '';
    p = Math.max(0, Math.min(1, p || 0));
    var trail = document.getElementById(pre + 'runTrail');
    var dot = document.getElementById(pre + 'runDot');
    if (!trail) return;
    trail.setAttribute('stroke-dasharray', p + ' 1');
    if (dot) {
      try {
        var L = trail.getTotalLength();
        var pt = trail.getPointAtLength(L * p);
        dot.setAttribute('cx', pt.x);
        dot.setAttribute('cy', pt.y);
      } catch (e) {}
    }
  };
})();
