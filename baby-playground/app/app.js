/* 宝宝墨纸乐园 - 纯 ES5 核心交互与墨水屏适配引擎 */
(function (w, d) {
  'use strict';

  var DATA = w.BABY_DATA;
  var LOBBY_COUNT = 25;
  var appEl = d.getElementById('app');
  var flashEl = d.getElementById('eink-flash');
  /* 墨水屏判定：UA + window.kindle（WAF 外壳）+ file:// 协议（WAF 以 file:// 加载本地页面；
     有些固件/外壳 UA 里不带 Kindle 字样，只靠 UA 会误判成 PC，于是跑了 PC 的缩放多帧跳跃动画 → 重影） */
  var BOOT = w.BB_BOOT || null;
  var pxMode = BOOT ? !!BOOT.px : false;
  var isKindle = (BOOT && BOOT.eink) ||
    /Kindle|Silk|KFAP|KFSU|KFAU|KFT|KFM|KFK|armv7l/i.test(navigator.userAgent || '') ||
    !!w.kindle ||
    (w.location && w.location.protocol === 'file:');
  var jumpBoost = false;

  /* ---------------- 兼容存储层 (localStorage -> cookie -> memory) ---------------- */
  var memStore = {};
  var storageMode = 'memory';

  function initStorage() {
    try {
      w.localStorage.setItem('_ink_t', '1');
      w.localStorage.removeItem('_ink_t');
      storageMode = 'localStorage';
      return;
    } catch (e) {}
    try {
      d.cookie = '_ink_t=1; path=/';
      if (d.cookie.indexOf('_ink_t=1') !== -1) {
        storageMode = 'cookie';
      }
    } catch (e2) {}
  }

  function storeGet(key, defVal) {
    if (storageMode === 'localStorage') {
      try {
        var v = w.localStorage.getItem('babyink_' + key);
        return v !== null ? v : defVal;
      } catch (e) {}
    }
    if (storageMode === 'cookie') {
      var name = 'babyink_' + key + '=';
      var parts = (d.cookie || '').split(';');
      for (var i = 0; i < parts.length; i++) {
        var s = parts[i].replace(/^\s+/, '');
        if (s.indexOf(name) === 0) {
          return decodeURIComponent(s.substring(name.length));
        }
      }
    }
    return typeof memStore[key] !== 'undefined' ? memStore[key] : defVal;
  }

  function storeSet(key, val) {
    memStore[key] = String(val);
    if (storageMode === 'localStorage') {
      try {
        w.localStorage.setItem('babyink_' + key, String(val));
        return;
      } catch (e) {}
    }
    if (storageMode === 'cookie') {
      try {
        var exp = new Date();
        exp.setTime(exp.getTime() + 365 * 86400 * 1000);
        d.cookie = 'babyink_' + key + '=' + encodeURIComponent(String(val)) + '; expires=' + exp.toUTCString() + '; path=/';
      } catch (e2) {}
    }
  }

  /* ---------------- 响应式缩放 & 老旧 WebKit rem->px 降级 ---------------- */
  var baseFontPx = 16;

  function calcScale() {
    /* px 模式（Kindle 老 WebKit）：样式表 ink.px.css 是按 16px 基准预先生成的，基准固定为 16 */
    if (pxMode) {
      baseFontPx = 16;
      d.documentElement.style.fontSize = '16px';
      return;
    }
    var vw = w.innerWidth || d.documentElement.clientWidth || 600;
    var vh = w.innerHeight || d.documentElement.clientHeight || 660;
    var byWidth = vw / 37.5;
    var byHeight = vh / 41.5;
    baseFontPx = Math.max(9.5, Math.floor(Math.min(byWidth, byHeight, 22) * 10) / 10);
    d.documentElement.style.fontSize = baseFontPx + 'px';
  }

  function supportsRem() {
    var el = d.createElement('div');
    el.style.cssText = 'position:absolute;left:-9999px;width:10rem;height:1px;';
    d.body.appendChild(el);
    var ok = Math.abs(el.offsetWidth - baseFontPx * 10) < 4;
    d.body.removeChild(el);
    return ok;
  }

  function fallbackRemToPx() {
    /* 老 WebKit 不支持 rem：改用预生成好的 px 版样式表（ink.px.css，按 600x800 基准 16px 换算）。
       file:// 下（Kindle WAF 全屏模式）XHR 读不到本地 CSS，所以这里用 link 直接加载，最稳。 */
    try {
      if (d.getElementById('ink-px-css')) return;
      var lk = d.createElement('link');
      lk.id = 'ink-px-css';
      lk.rel = 'stylesheet';
      lk.href = 'ink.px.css?v=20';
      d.getElementsByTagName('head')[0].appendChild(lk);
    } catch (e) {}
  }

  /* ---------------- 墨水屏全屏清屏去残影 ---------------- */
  function sizeFlash() {
    if (!flashEl) return;
    var vw = w.innerWidth || d.documentElement.clientWidth || 600;
    var vh = w.innerHeight || d.documentElement.clientHeight || 800;
    flashEl.style.width = vw + 'px';
    flashEl.style.height = vh + 'px';
    flashEl.style.left = '0';
    flashEl.style.top = '0';
  }

  function flashScreen(dur, cb) {
    if (!flashEl) {
      if (cb) cb();
      return;
    }
    sizeFlash();
    flashEl.style.display = 'block';
    if (flashEl.offsetHeight === 0) { /* 强制一次布局，确保黑幕真的画出来 */ }
    if (cb) {
      /* Kindle 墨屏：黑幕盖着时再换内容，换完后保持一会儿让新画面在黑幕下画好，再撤黑幕 */
      w.setTimeout(function () {
        cb();
        w.setTimeout(function () { flashEl.style.display = 'none'; }, isKindle ? 420 : 60);
      }, isKindle ? 680 : (dur || 60));
    } else {
      w.setTimeout(function () {
        flashEl.style.display = 'none';
      }, dur || (isKindle ? 480 : 180));
    }
  }

  /* 墨水屏“整屏刷新帧”：先整屏刷黑 → 黑幕还盖着的时候把新画面铺好 → 保持到新画面画完再撤黑幕。
     整屏变黑、整屏复原，都会让电泳屏做一次全屏波形刷新（清掉上一帧残影），不会留下局部重绘的旧图。 */
  function einkFrame(cb) {
    if (!flashEl) {
      if (cb) cb();
      return;
    }
    sizeFlash();
    flashEl.style.display = 'block';
    if (flashEl.offsetHeight === 0) { /* 触发重排 */ }
    w.setTimeout(function () {
      if (cb) cb();
      w.setTimeout(function () {
        flashEl.style.display = 'none';
      }, 420);
    }, 700);
  }

  /* 小熊跳跳专用：在墨水屏上临时调高刷新灵敏度，让整屏刷新更彻底（离开跳跳页恢复） */
  function setJumpBoost(on) {
    jumpBoost = !!on;
    try {
      if (w.kindle && w.kindle.device && w.kindle.device.setSensitivity) {
        if (on) w.kindle.device.setSensitivity(true, 90);
        else w.kindle.device.setSensitivity(false);
      }
    } catch (e) {}
  }

  /* ---------------- 工具函数 ---------------- */
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffleCopy(arr) {
    var copy = arr.slice(0);
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function renderStars(filled, total) {
    var out = '';
    for (var i = 0; i < total; i++) {
      out += i < filled ? '★' : '☆';
    }
    return '<div class="stars-row">' + out + '</div>';
  }

  function renderTopBar(title, sub, isHome) {
    var leftBtn = isHome
      ? '<span class="pill pill-nav pill-dark" data-act="go" data-arg="parents">家长说明</span>'
      : '<span class="pill pill-nav pill-dark" data-act="go" data-arg="home">← 返回首页</span>';
    return '' +
      '<table class="topbar"><tr>' +
        '<td class="side-l">' + leftBtn + '</td>' +
        '<td class="mid">' +
          '<div class="app-title">' + esc(title) + '</div>' +
          (sub ? '<div class="app-sub">' + esc(sub) + '</div>' : '') +
        '</td>' +
        '<td class="side-r"><span class="pill pill-nav pill-soft" data-act="flash">刷新清屏</span></td>' +
      '</tr></table>';
  }

  /* ---------------- 全局状态 ---------------- */
  var state = {
    page: 'home',
    totalStars: parseInt(storeGet('stars', '0'), 10) || 0,

    // 1. 孵动物蛋 (4 个超大蛋格)
    eggs: [],
    eggMsg: '点一点蛋蛋，听听谁在里面呀？',

    // 2. 亲子任务卡 (all / speech / action)
    taskFilter: 'all',
    taskOrder: [],
    taskIdx: 0,
    taskStars: 0,
    taskDoneRound: false,

    // 3. 认一认 · 身边物 (6 大类共 67 张)
    cardCat: 'animal',
    cardIdx: 0,
    cardShowSound: false,

    // 4. 找谁呀 (支持全库 67 项 + 按分类筛选)
    findCat: 'all',
    findChoices: 2,
    findTarget: null,
    findLastId: '',
    findOptions: [],
    findMsg: '',
    findSolved: false,
    findStars: 0,
    findWrongIds: {},

    // 5. 嘀嘀出发 (12 种车船飞机)
    vehIdx: 0,
    vehPos: 0,
    vehBanner: '点“按喇叭”或者“往前开”试试看！',

    // 6. 变魔法
    stampType: 'star',
    lastRandStamp: '',
    stamps: [],

    // 7. 小熊跳跳
    jumpIdx: 0,
    jumpCount: 0,
    jumpAnimating: false,
    jumpWord: '',
    jumpSeq: 0,
    jumpAir: false,
    jumpToken: 0,

    // 8. 数一数
    countMax: 3,
    countItem: null,
    countN: 0,
    countTapped: [],
    countDone: false,
    countStars: 0,
    countLastKey: '',

    // 9. 找影子
    shadowChoices: 2,
    shadowTarget: null,
    shadowOptions: [],
    shadowLastId: '',
    shadowMsg: '',
    shadowSolved: false,
    shadowStars: 0,
    shadowWrongIds: {},

    // 10. 找一样（配对）
    sameChoices: 2,
    sameTarget: null,
    sameOptions: [],
    sameLastId: '',
    sameMsg: '',
    sameSolved: false,
    sameStars: 0,
    sameWrongIds: {},

    // 11. 什么不见了（记忆）
    memItems: [],
    memMissingIdx: 0,
    memOptions: [],
    memPhase: 'show',
    memSolved: false,
    memMsg: '',
    memStars: 0,
    memWrongIds: {},

    // 12. 比一比（大小 / 多少）
    cmpMode: 'size',
    cmpData: null,
    cmpSolved: false,
    cmpMsg: '',
    cmpStars: 0,

    // 13. 找规律
    patSeq: [],
    patOptions: [],
    patAnswerId: '',
    patAnswerObj: null,
    patSolved: false,
    patMsg: '',
    patStars: 0,
    patWrongIds: {},

    // 14. 动物住哪里
    habTarget: null,
    habOptions: [],
    habSolved: false,
    habMsg: '',
    habStars: 0,
    habWrongIds: {},

    // 15. 启蒙卡册（单屏单图）
    deckId: 'emotion',
    deckIdx: 0,

    // 16. 喂一喂（谁饿了）
    feedTarget: null,
    feedOptions: [],
    feedSolved: false,
    feedMsg: '',
    feedStars: 0,
    feedWrongIds: {},

    // 17. 点点看（因果两帧）
    causeId: '',
    causeStage: 0,
    causeMsg: '',
    causeStars: 0,
    causeBusy: false,

    // 18. 绘本小故事
    storyId: 'bear_day',
    storyIdx: 0,

    // 19. 哪个不是一伙的
    oddItems: [],
    oddAnswerId: '',
    oddCatName: '',
    oddSolved: false,
    oddMsg: '',
    oddStars: 0,
    oddWrongIds: {},

    // 20. 它在哪里（方位）
    whereTarget: null,
    whereSolved: false,
    whereMsg: '',
    whereStars: 0,
    whereWrongIds: {},

    // 21. 先做什么（生活步骤）
    stepsId: '',
    stepsIdx: 0,
    stepsOptions: [],
    stepsWrongIds: {},
    stepsSolvedIdx: -1,
    stepsMsg: '',
    stepsStars: 0,

    // 22. 跟着做（动作模仿）
    moveIdx: 0,

    // 23. 绘本对话式共读 + 故事演一演
    storyQuizOpen: false,
    storyQuizState: 'idle',
    storyActIdx: 0,
    storyActDone: false,
    storyActOrder: [],
    storyActData: null,
    storyActMsg: '',
    storyActSolved: false,

    // 24. 两步小指令
    twoStepData: null,
    twoStepStep: 0,
    twoStepMsg: '',
    twoStepDone: false,

    // 25. 情绪小帮手
    feelIdx: 0,
    feelMsg: '',
    feelDone: false,

    // 26. 小熊请客·过家家
    pretendData: null,
    pretendStep: 0,
    pretendMsg: ''
  };

  function addGlobalStar() {
    state.totalStars += 1;
    storeSet('stars', state.totalStars);
  }

  /* ---------------- 模块初始化 ---------------- */
  function initEggs() {
    var picked = shuffleCopy(DATA.ANIMALS).slice(0, 4);
    state.eggs = [];
    for (var i = 0; i < picked.length; i++) {
      state.eggs.push({ animal: picked[i], stage: 0 });
    }
    state.eggMsg = '敲一敲大蛋蛋，谁在里面呀？';
  }

  function getFilteredTasks(filter) {
    var out = [];
    for (var i = 0; i < DATA.TASKS.length; i++) {
      var t = DATA.TASKS[i];
      if (filter === 'all' || t.kind === filter) {
        out.push(t);
      }
    }
    return out;
  }

  function initTasks(resetStars) {
    var list = getFilteredTasks(state.taskFilter);
    // 如果是“学说话”，保持前 9 张定制核心词优先展示，也可随机打乱；全部模式则随机混排
    state.taskOrder = (state.taskFilter === 'speech') ? list.slice(0) : shuffleCopy(list);
    state.taskIdx = 0;
    if (resetStars) {
      state.taskStars = 0;
      state.taskDoneRound = false;
    }
  }

  function getFlashItemsByCat(catId) {
    if (catId && catId !== 'all' && DATA.FLASHCARDS[catId]) {
      return DATA.FLASHCARDS[catId].slice(0);
    }
    var all = [];
    var cats = DATA.CARD_CATS;
    for (var i = 0; i < cats.length; i++) {
      var list = DATA.FLASHCARDS[cats[i].id];
      for (var j = 0; j < list.length; j++) {
        all.push(list[j]);
      }
    }
    return all;
  }

  function nextFindRound(resetStars) {
    if (resetStars) state.findStars = 0;
    var pool = shuffleCopy(getFlashItemsByCat(state.findCat));
    var count = state.findChoices;
    var opts = pool.slice(0, count);
    var target = opts[Math.floor(Math.random() * opts.length)];
    // 尽量避免连续两题抽到同一个目标
    if (target && target.id === state.findLastId && opts.length > 1) {
      for (var k = 0; k < opts.length; k++) {
        if (opts[k].id !== state.findLastId) {
          target = opts[k];
          break;
        }
      }
    }
    state.findOptions = opts;
    state.findTarget = target;
    state.findLastId = target ? target.id : '';
    state.findSolved = false;
    state.findWrongIds = {};
    state.findMsg = '大人问：宝宝，哪一个是【' + target.name + '】呀？';
  }

  function nextCountRound(resetStars) {
    if (resetStars) state.countStars = 0;
    var items = DATA.COUNT_ITEMS;
    var item = items[0];
    var n = 1;
    var key = '';
    var tries = 0;
    do {
      item = items[Math.floor(Math.random() * items.length)];
      n = 1 + Math.floor(Math.random() * state.countMax);
      key = item.id + '_' + n;
      tries++;
    } while (key === state.countLastKey && tries < 30);
    state.countLastKey = key;
    state.countItem = item;
    state.countN = n;
    state.countTapped = [];
    for (var i = 0; i < n; i++) {
      state.countTapped.push(0);
    }
    state.countDone = false;
  }

  function nextShadowRound(resetStars) {
    if (resetStars) state.shadowStars = 0;
    var pool = shuffleCopy(DATA.SHADOWS);
    var count = state.shadowChoices;
    var opts = pool.slice(0, count);
    var target = opts[Math.floor(Math.random() * opts.length)];
    if (target && target.id === state.shadowLastId && opts.length > 1) {
      for (var k = 0; k < opts.length; k++) {
        if (opts[k].id !== state.shadowLastId) {
          target = opts[k];
          break;
        }
      }
    }
    state.shadowOptions = opts;
    state.shadowTarget = target;
    state.shadowLastId = target ? target.id : '';
    state.shadowSolved = false;
    state.shadowWrongIds = {};
    state.shadowMsg = '上面是【' + target.name + '】，下面哪一个是它的影子呀？';
  }

  /* ---------------- V1.2 新模块：出题初始化 ---------------- */
  function pickPair(pool) {
    var a = pool[0];
    var b = null;
    for (var i = 1; i < pool.length; i++) {
      if (pool[i].id !== a.id && pool[i].name !== a.name) { b = pool[i]; break; }
    }
    if (!b) b = pool[1] || a;
    return [a, b];
  }

  function nextSameRound(resetStars) {
    if (resetStars) state.sameStars = 0;
    var pool = shuffleCopy(getFlashItemsByCat('all'));
    var count = state.sameChoices;
    var target = null;
    for (var i = 0; i < pool.length; i++) {
      if (pool[i].id !== state.sameLastId) { target = pool[i]; break; }
    }
    if (!target) target = pool[0];
    state.sameLastId = target.id;
    var opts = [target];
    for (var j = 0; j < pool.length && opts.length < count; j++) {
      if (pool[j].id !== target.id) opts.push(pool[j]);
    }
    state.sameOptions = shuffleCopy(opts);
    state.sameTarget = target;
    state.sameSolved = false;
    state.sameWrongIds = {};
    state.sameMsg = '找一找，哪一张和上面一模一样？';
  }

  function nextMemoryRound(resetStars) {
    if (resetStars) state.memStars = 0;
    var pool = shuffleCopy(getFlashItemsByCat('all'));
    var items = pool.slice(0, 3);
    var missing = items[Math.floor(Math.random() * items.length)];
    var opts = [missing];
    for (var j = 0; j < pool.length && opts.length < 3; j++) {
      var it = pool[j];
      if (it.id === missing.id) continue;
      var dup = false;
      for (var m = 0; m < opts.length; m++) if (opts[m].id === it.id) dup = true;
      if (!dup) opts.push(it);
    }
    state.memItems = items;
    state.memMissingIdx = 0;
    for (var k = 0; k < items.length; k++) {
      if (items[k].id === missing.id) state.memMissingIdx = k;
    }
    state.memOptions = shuffleCopy(opts);
    state.memPhase = 'show';
    state.memSolved = false;
    state.memWrongIds = {};
    state.memMsg = '记住这三样东西，等会儿有一个要藏起来哦！';
  }

  function nextCompareRound(resetStars) {
    if (resetStars) state.cmpStars = 0;
    var data;
    if (state.cmpMode === 'many') {
      var pool2 = shuffleCopy(DATA.COUNT_ITEMS);
      var item = pool2[0];
      var lo = 2 + Math.floor(Math.random() * 2);           // 2 或 3
      var hi = lo + 1 + Math.floor(Math.random() * 2);      // 多 1~2 个，最多 5
      if (hi > 5) hi = 5;
      if (hi === lo) hi = lo + 1;
      var askMore = Math.random() < 0.6;
      var leftMore = Math.random() < 0.5;
      var leftCount = leftMore ? hi : lo;
      var rightCount = leftMore ? lo : hi;
      data = {
        mode: 'many',
        item: item,
        leftCount: leftCount,
        rightCount: rightCount,
        ask: askMore ? '哪边多？' : '哪边少？',
        correct: (askMore ? (leftCount > rightCount) : (leftCount < rightCount)) ? 'left' : 'right'
      };
    } else {
      var pool = shuffleCopy(getFlashItemsByCat('all'));
      var pair = pickPair(pool);
      var bigLeft = Math.random() < 0.5;
      var askBig = Math.random() < 0.6;
      data = {
        mode: 'size',
        left: bigLeft ? pair[0] : pair[1],
        right: bigLeft ? pair[1] : pair[0],
        ask: askBig ? '哪个大？' : '哪个小？',
        correct: (askBig === bigLeft) ? 'left' : 'right'
      };
    }
    state.cmpData = data;
    state.cmpSolved = false;
    state.cmpMsg = '大人读一读题目，宝宝用小手指一点';
  }

  function nextPatternRound(resetStars) {
    if (resetStars) state.patStars = 0;
    var pool = shuffleCopy(getFlashItemsByCat('all'));
    var pair = pickPair(pool);
    var a = pair[0];
    var b = pair[1];
    var opts = [a];
    for (var j = 0; j < pool.length && opts.length < 3; j++) {
      if (pool[j].id !== a.id && pool[j].id !== b.id) opts.push(pool[j]);
    }
    state.patSeq = [a, b, a, b];
    state.patAnswerId = a.id;
    state.patAnswerObj = a;
    state.patOptions = shuffleCopy(opts);
    state.patSolved = false;
    state.patWrongIds = {};
    state.patMsg = '看一看，排排队，接下来该谁啦？';
  }

  function nextHabitatRound(resetStars) {
    if (resetStars) state.habStars = 0;
    var list = shuffleCopy(DATA.HABITAT_ANIMALS);
    var t = list[0];
    if (state.habTarget && t.id === state.habTarget.id) t = list[1] || t;
    state.habTarget = t;
    state.habOptions = shuffleCopy(DATA.HABITATS);
    state.habSolved = false;
    state.habWrongIds = {};
    state.habMsg = '【' + t.name + '】住在哪里呀？';
  }

  function getDeck(id) {
    for (var i = 0; i < DATA.DECKS.length; i++) {
      if (DATA.DECKS[i].id === id) return DATA.DECKS[i];
    }
    return DATA.DECKS[0];
  }

  function deckStep(dir) {
    var deck = getDeck(state.deckId);
    var n = deck.items.length;
    state.deckIdx = (state.deckIdx + dir + n) % n;
    render();
  }

  /* ---------------- 新增模块的初始化 ---------------- */
  function nextFeedRound(resetStars) {
    if (resetStars) state.feedStars = 0;
    var list = shuffleCopy(DATA.FEED);
    var t = list[0];
    if (state.feedTarget && t.id === state.feedTarget.id) t = list[1] || t;
    state.feedTarget = t;
    var opts = [{ id: t.food, name: t.foodName }];
    for (var i = 0; i < t.wrong.length; i++) {
      var wid = t.wrong[i];
      opts.push({ id: wid, name: DATA.FEED_NAMES[wid] || wid });
    }
    state.feedOptions = shuffleCopy(opts);
    state.feedSolved = false;
    state.feedWrongIds = {};
    state.feedMsg = t.ask;
  }

  function getCause(id) {
    for (var i = 0; i < DATA.CAUSE.length; i++) {
      if (DATA.CAUSE[i].id === id) return DATA.CAUSE[i];
    }
    return DATA.CAUSE[0];
  }

  function setCause(id, resetStars) {
    if (resetStars) state.causeStars = 0;
    var sc = getCause(id);
    state.causeId = sc.id;
    state.causeStage = 0;
    state.causeMsg = sc.stages[0].tip;
    state.causeBusy = false;
  }

  function getStory(id) {
    for (var i = 0; i < DATA.STORIES.length; i++) {
      if (DATA.STORIES[i].id === id) return DATA.STORIES[i];
    }
    return DATA.STORIES[0];
  }

  function storyStep(dir) {
    var st = getStory(state.storyId);
    var n = st.items.length;
    state.storyIdx = (state.storyIdx + dir + n) % n;
    state.storyQuizOpen = false;
    state.storyQuizState = 'idle';
    render();
  }

  function nextOddRound(resetStars) {
    if (resetStars) state.oddStars = 0;
    var cats = DATA.CARD_CATS;
    var ci = Math.floor(Math.random() * cats.length);
    var cat = cats[ci];
    var pool = shuffleCopy(DATA.FLASHCARDS[cat.id] || []);
    if (pool.length < 2) { cat = cats[0]; pool = shuffleCopy(DATA.FLASHCARDS[cat.id]); }
    var a = pool[0];
    var b = pool[1];
    var oci = (ci + 1 + Math.floor(Math.random() * (cats.length - 1))) % cats.length;
    var other = shuffleCopy(DATA.FLASHCARDS[cats[oci].id] || []);
    var out = other[0];
    var items = [a, b, out];
    state.oddItems = shuffleCopy(items);
    state.oddAnswerId = out.id;
    state.oddCatName = cat.label;
    state.oddSolved = false;
    state.oddWrongIds = {};
    state.oddMsg = '哪一个不是一伙的呀？';
  }

  /* ---------------- 20/21/22 新增模块初始化（它在哪里 / 先做什么 / 跟着做） ---------------- */
  function nextWhereRound(resetStars) {
    if (resetStars) state.whereStars = 0;
    var list = shuffleCopy(DATA.WHERE);
    var t = list[0];
    if (state.whereTarget && t.id === state.whereTarget.id) t = list[1] || t;
    state.whereTarget = t;
    state.whereSolved = false;
    state.whereWrongIds = {};
    state.whereMsg = '看一看：' + t.who + '在哪里呀？';
  }

  function posName(id) {
    for (var i = 0; i < DATA.WHERE_POS.length; i++) {
      if (DATA.WHERE_POS[i].id === id) return DATA.WHERE_POS[i].name;
    }
    return '';
  }

  function getStepsSeq(id) {
    for (var i = 0; i < DATA.STEPS.length; i++) {
      if (DATA.STEPS[i].id === id) return DATA.STEPS[i];
    }
    return DATA.STEPS[0];
  }

  function buildStepsOptions(seq, curIdx) {
    var rest = [];
    for (var i = 0; i < seq.items.length; i++) {
      if (i !== curIdx) rest.push({ idx: i, img: seq.items[i].img, label: seq.items[i].label });
    }
    return shuffleCopy(rest).slice(0, 3);
  }

  function nextStepsRound() {
    var prev = state.stepsId || '';
    var next = DATA.STEPS[0];
    for (var i = 0; i < DATA.STEPS.length; i++) {
      if (DATA.STEPS[i].id !== prev) { next = DATA.STEPS[i]; break; }
    }
    state.stepsId = next.id;
    state.stepsIdx = 0;
    state.stepsOptions = buildStepsOptions(next, 0);
    state.stepsWrongIds = {};
    state.stepsSolvedIdx = -1;
    state.stepsMsg = '';
  }

  function moveStep(dir) {
    var n = DATA.MOVES.length;
    state.moveIdx = (state.moveIdx + dir + n) % n;
    render();
  }

  /* ---------------- 各页面渲染 ---------------- */
  function lobbyCard(arg, img, title, desc) {
    return '<td class="lobby-card" data-act="go" data-arg="' + arg + '">' +
      '<img src="img/' + img + '.png" alt="' + esc(title) + '">' +
      '<div class="card-title">' + esc(title) + '</div>' +
      '<div class="card-desc">' + esc(desc) + '</div>' +
    '</td>';
  }

  function renderHome() {
    var totalCards = getFlashItemsByCat('all').length;
    var html = renderTopBar('宝宝墨纸乐园', '18个月以上 · 离线护眼版', true);
    html += '<div class="lobby-banner">今日已集齐 ★ ' + state.totalStars + ' 颗小星星 · ' + LOBBY_COUNT + ' 个乐园随便点</div>';

    html += '<div class="lobby-sec lobby-sec-top">点一点 · 玩一玩</div>';
    html += '<table class="lobby-grid lobby-grid-4">' +
      '<tr>' +
        lobbyCard('jump', 'bear', '小熊跳跳', '点一下 · 蹦蹦跳') +
        lobbyCard('count', 'apple', '数一数', '点一个 · 数一个') +
        lobbyCard('shadow', 'shadow_cat', '找影子', '看轮廓 · 找一样') +
        lobbyCard('eggs', 'egg_whole', '孵动物蛋', '点两下 · 藏猫猫') +
      '</tr>' +
      '<tr>' +
        lobbyCard('cards', 'pressure_cooker', '认一认', totalCards + '种身边物') +
        lobbyCard('find', 'dog', '找谁呀', '听口令 · 指认') +
        lobbyCard('vehicles', 'crane', '嘀嘀出发', '工程车 · 往前开') +
        lobbyCard('stamps', 'flower', '点点变魔法', '戳一戳 · 随机 50 种图案') +
      '</tr>' +
    '</table>';

    html += '<div class="lobby-sec">动动小脑筋 · 单屏慢慢看</div>';
    html += '<table class="lobby-grid lobby-grid-4">' +
      '<tr>' +
        lobbyCard('same', 'cat', '找一样', '看仔细 · 配对子') +
        lobbyCard('memory', 'monkey', '什么不见了', '记一记 · 谁藏了') +
        lobbyCard('compare', 'elephant', '比一比', '比大小 · 比多少') +
        lobbyCard('pattern', 'banana', '找规律', '看一看 · 接下去') +
      '</tr>' +
      '<tr>' +
        lobbyCard('habitat', 'scene_farm', '动物住哪里', '找一找 · 它的家') +
        lobbyCard('odd', 'carrot', '哪个不是一伙的', '分一分 · 找不同') +
        lobbyCard('deck', 'shape_star', '启蒙卡册', DATA.DECKS.length + ' 主题 · 慢慢看') +
        lobbyCard('feed', 'honey', '喂一喂', '谁饿了 · 喂它吃') +
      '</tr>' +
    '</table>';

    html += '<div class="lobby-sec">生活小剧场 · 新玩法</div>';
    html += '<table class="lobby-grid lobby-grid-4">' +
      '<tr>' +
        lobbyCard('cause', 'watering_can', '点点看', '点一点 · 看变化') +
        lobbyCard('story', 'story_bear_wake', '绘本小故事', DATA.STORIES.length + ' 本绘本慢慢读') +
        lobbyCard('where', 'where_bear_in', '它在哪里', '上下 · 里外') +
        lobbyCard('steps', 'steps_wash_1', '先做什么', '生活步骤 · 排序') +
      '</tr>' +
      '<tr>' +
        lobbyCard('move', 'move_clap', '跟着做', '拍拍手 · 做动作') +
        lobbyCard('tasks', 'monkey', '亲子任务卡', '学说话 · 做动作') +
        '<td></td><td></td>' +
      '</tr>' +
    '</table>';

    html += '<div class="lobby-sec">2–3 岁进阶 · 说话与动脑</div>';
    html += '<table class="lobby-grid lobby-grid-4">' +
      '<tr>' +
        lobbyCard('two_step', 'apple', '两步小指令', '先点这个 · 再点那个') +
        lobbyCard('feel', 'face_sad', '情绪小帮手', '看表情 · 帮帮它') +
        lobbyCard('pretend', 'bear', '小熊请客', '过家家 · 说两句') +
        '<td></td>' +
      '</tr>' +
    '</table>';
    return html;
  }

  /* ---------------- 7. 小熊跳跳 ---------------- */
  function renderJump() {
    var j = DATA.JUMPERS[state.jumpIdx] || DATA.JUMPERS[0];
    var html = renderTopBar('小熊跳跳', '点一点小动物，它就跳起来', false);
    html += '<table class="jump-tabs">';
    for (var t = 0; t < DATA.JUMPERS.length; t++) {
      if (t % 7 === 0) html += '<tr>';
      var on = t === state.jumpIdx ? ' veh-tab-on' : '';
      html += '<td><div class="veh-tab' + on + '" data-act="jump-pick" data-arg="' + t + '">' + esc(DATA.JUMPERS[t].name) + '</div></td>';
      if (t % 7 === 6) html += '</tr>';
    }
    if (DATA.JUMPERS.length % 7 !== 0) html += '</tr>';
    html += '</table>';

    var jumpBottom = state.jumpAir ? Math.round(baseFontPx * JUMP_RISE) : baseFontPx;
    html += '<div class="jump-stage" data-act="jump-go">' +
      '<div class="jump-word" id="jump-word">' + esc(state.jumpWord || ('点' + j.name + '，跳起来！')) + '</div>' +
      '<div class="jump-shadow' + (state.jumpAir ? ' jump-shadow-air' : '') + '" id="jump-shadow"></div>' +
      '<div class="jump-ground"></div>' +
      '<img id="jump-img" class="jump-img" style="bottom:' + jumpBottom + 'px" src="img/' + j.id + '.png" alt="">' +
    '</div>';
    html += '<div class="bubble" id="jump-count">' + (state.jumpCount > 0 ? ('已经跳了 ' + state.jumpCount + ' 下啦！再点一下试试') : '小手指点点大图，看看它会怎么样？') + '</div>';
    html += '<div class="parent-tip">亲子玩法：' + esc(j.tip) + '</div>';
    return html;
  }

  /* 只更新跳跳页会变的几处（图的位置、影子、提示语、计数），不重建整页 DOM；
     这样墨水屏上只有这一小块区域发生局部刷新，不会整屏闪。 */
  function paintJump() {
    var j = DATA.JUMPERS[state.jumpIdx] || DATA.JUMPERS[0];
    var img = d.getElementById('jump-img');
    if (!img) { render(); return; }
    var jumpBottom = state.jumpAir ? Math.round(baseFontPx * JUMP_RISE) : baseFontPx;
    img.style.bottom = jumpBottom + 'px';
    var shEl = d.getElementById('jump-shadow');
    if (shEl) shEl.className = state.jumpAir ? 'jump-shadow jump-shadow-air' : 'jump-shadow';
    var wordEl = d.getElementById('jump-word');
    if (wordEl) wordEl.innerHTML = esc(state.jumpWord || ('点' + j.name + '，跳起来！'));
    var countEl = d.getElementById('jump-count');
    if (countEl) countEl.innerHTML = state.jumpCount > 0 ? ('已经跳了 ' + state.jumpCount + ' 下啦！再点一下试试') : '小手指点点大图，看看它会怎么样？';
  }

  var JUMP_RISE = 4.2;   /* 腾空时底部抬高到 4.2rem（离地约 3.2rem） */
  var JUMP_AIR_MS = 5000; /* 腾空停留时间：在半空停 5 秒再落下 */

  function playJump() {
    if (state.jumpAnimating) return;
    var img = d.getElementById('jump-img');
    var wordEl = d.getElementById('jump-word');
    var countEl = d.getElementById('jump-count');
    if (!img) return;
    var j = DATA.JUMPERS[state.jumpIdx] || DATA.JUMPERS[0];
    state.jumpSeq += 1;
    var seq = state.jumpSeq;
    state.jumpAnimating = true;
    state.jumpCount += 1;

    var base = baseFontPx;
    var size = 19.2 * baseFontPx;

    if (isKindle) {
      /* 墨水屏：不再用黑幕，也不走逐帧。
         直接切两帧：先腾空（位置和字一起换一次），在半空停 5 秒后落回地面（再换一次）。
         两次都是整块区域的普通局部刷新，由 WAF 自己完成，没有整屏刷黑。 */
      state.jumpAir = true;
      state.jumpWord = j.word + ' 飞起来啦！';
      paintJump();
      w.setTimeout(function () {
        if (seq !== state.jumpSeq) return;
        state.jumpAir = false;
        state.jumpWord = '咚！落地啦，再来点我呀！';
        state.jumpAnimating = false;
        paintJump();
      }, JUMP_AIR_MS);
      return;
    }

    /* PC 浏览器：保留 7 帧平滑跳跃 */
    var frames = [0, 0.7, 1.6, 2.5, 1.6, 0.7, 0];
    var scales = [1, 0.99, 0.97, 0.95, 0.97, 0.99, 1];
    var stepMs = 95;
    var k = 0;

    if (wordEl) wordEl.innerHTML = esc(j.word);
    var shEl = d.getElementById('jump-shadow');

    function step() {
      if (seq !== state.jumpSeq) return;
      var f = frames[k];
      var wpx = Math.round(size * scales[k]);
      img.style.width = wpx + 'px';
      img.style.height = wpx + 'px';
      img.style.marginLeft = (-wpx / 2) + 'px';
      img.style.bottom = Math.round(base + f * base) + 'px';
      if (shEl) shEl.className = k >= 1 && k <= 5 ? 'jump-shadow jump-shadow-air' : 'jump-shadow';
      k++;
      if (k < frames.length) {
        w.setTimeout(step, stepMs);
      } else {
        state.jumpAnimating = false;
        state.jumpWord = '再来点我呀！';
        if (wordEl) wordEl.innerHTML = '再来点我呀！';
        if (countEl) countEl.innerHTML = '已经跳了 ' + state.jumpCount + ' 下啦！再点一下试试';
      }
    }
    step();
  }

  /* ---------------- 8. 数一数 ---------------- */
  function renderCount() {
    var item = state.countItem || DATA.COUNT_ITEMS[0];
    var n = state.countN || 1;
    var html = renderTopBar('数一数', '点一个，数一个', false);
    html += '<table class="count-tabs"><tr>' +
      '<td><div class="tab-btn' + (state.countMax === 3 ? ' tab-btn-on' : '') + '" data-act="count-range" data-arg="3">1 ~ 3 个</div></td>' +
      '<td><div class="tab-btn' + (state.countMax === 5 ? ' tab-btn-on' : '') + '" data-act="count-range" data-arg="5">1 ~ 5 个</div></td>' +
    '</tr></table>';

    if (state.countDone) {
      html += '<div class="bubble bubble-dark">一共 ' + n + ' 个' + esc(item.name) + '！宝宝真棒！★</div>';
    } else {
      html += '<div class="bubble">数一数，一共有几个' + esc(item.name) + '？点一个，数一下！</div>';
    }
    html += renderStars(state.countStars > 5 ? 5 : state.countStars, 5);

    /* 图片大小跟着个数走：尽量撑满屏宽，同时保证一行放得下 */
    var sizeRem = n === 1 ? 22 : (n === 2 ? 19 : (n === 3 ? 11.8 : (n === 4 ? 8.6 : 6.9)));
    var sizePx = Math.round(sizeRem * baseFontPx);
    var sizeCls = 'count-img';
    if (n === 1) sizeCls = 'count-img count-img-huge';
    else if (n <= 3) sizeCls = 'count-img count-img-big';

    html += '<table class="count-grid"><tr>';
    for (var i = 0; i < n; i++) {
      var num = state.countTapped[i];
      html += '<td class="count-cell" data-act="count-tap" data-arg="' + i + '">' +
        '<div class="count-badge' + (num ? ' count-badge-on' : '') + '">' + (num ? num : '?') + '</div>' +
        '<img class="' + sizeCls + '" style="width:' + sizePx + 'px;height:' + sizePx + 'px" src="img/' + item.id + '.png" alt="">' +
      '</td>';
    }
    html += '</tr></table>';

    html += '<div class="parent-tip">引导宝宝用小手指，从左往右一个一个点，嘴里跟着数：1、2、3……</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="count-next">' + (state.countDone ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 9. 找影子 ---------------- */
  function renderShadow() {
    var html = renderTopBar('找影子', '看上面的图，下面哪个是它的影子？', false);
    html += renderStars(state.shadowStars, 5);
    var t = state.shadowTarget;
    html += '<div class="shadow-top">' +
      '<img class="shadow-target" src="img/' + t.id + '.png" alt="">' +
      '<div class="shadow-ask">' + esc(state.shadowMsg) + '</div>' +
    '</div>';

    var clsCard = state.shadowChoices === 3 ? 'shadow-card shadow-card-3' : 'shadow-card';
    html += '<table class="shadow-grid"><tr>';
    for (var i = 0; i < state.shadowOptions.length; i++) {
      var opt = state.shadowOptions[i];
      var extra = '';
      var nameHtml = '？';
      if (state.shadowSolved && opt.id === t.id) {
        extra = ' shadow-card-win';
        nameHtml = '★ ' + esc(opt.name);
      } else if (state.shadowWrongIds[opt.id]) {
        extra = ' shadow-card-dim';
      }
      html += '<td class="' + clsCard + extra + '" data-act="shadow-pick" data-arg="' + esc(opt.id) + '">' +
        '<img src="img/shadow_' + opt.id + '.png" alt="">' +
        '<div class="shadow-name">' + nameHtml + '</div>' +
      '</td>';
    }
    html += '</tr></table>';

    html += '<table class="action-row"><tr>' +
      '<td style="width:38%;"><div class="btn-big" data-act="shadow-mode">当前:' + state.shadowChoices + '选1</div></td>' +
      '<td style="width:62%;"><div class="btn-big btn-big-dark" data-act="shadow-next">' + (state.shadowSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  function renderEggs() {
    var html = renderTopBar('孵动物蛋', '点两下，听声音猜动物', false);
    html += '<div class="bubble">' + esc(state.eggMsg) + '</div>';
    html += '<table class="egg-grid">';
    for (var r = 0; r < 2; r++) {
      html += '<tr>';
      for (var c = 0; c < 2; c++) {
        var idx = r * 2 + c;
        var item = state.eggs[idx];
        var imgSrc = 'img/egg_whole.png';
        var label = '点我敲一敲';
        var sub = '谁在里面？';
        var cls = 'egg-cell';
        if (item.stage === 1) {
          imgSrc = 'img/egg_crack.png';
          label = '咔嚓！裂开啦';
          sub = '再点一下看看！';
        } else if (item.stage === 2) {
          imgSrc = 'img/' + item.animal.id + '.png';
          label = item.animal.name + ' · ' + item.animal.en;
          sub = '点我再叫一声！';
          cls += ' egg-cell-open';
        }
        html += '<td class="' + cls + '" data-act="tap-egg" data-arg="' + idx + '">' +
          '<img src="' + imgSrc + '" alt="">' +
          '<div class="egg-label">' + esc(label) + '</div>' +
          '<div class="egg-sub">' + esc(sub) + '</div>' +
        '</td>';
      }
      html += '</tr>';
    }
    html += '</table>';
    html += '<table class="action-row"><tr><td><div class="btn-big btn-big-dark" data-act="reset-eggs">换一窝新蛋蛋</div></td></tr></table>';
    return html;
  }

  function renderTasks() {
    var html = renderTopBar('亲子任务卡', '', false);
    var modes = [
      { id: 'all', label: '全部卡片' },
      { id: 'speech', label: '学说话(叠词)' },
      { id: 'action', label: '做动作' }
    ];
    html += '<table class="tab-bar"><tr>';
    for (var i = 0; i < modes.length; i++) {
      var on = modes[i].id === state.taskFilter ? ' tab-btn-on' : '';
      html += '<td><div class="tab-btn' + on + '" data-act="task-filter" data-arg="' + modes[i].id + '">' + modes[i].label + '</div></td>';
    }
    html += '</tr></table>';

    var task = state.taskOrder[state.taskIdx] || DATA.TASKS[0];

    html += '<div class="stage-card">';
    html += renderStars(state.taskStars, 6);

    if (state.taskDoneRound) {
      html += '<img class="task-img" src="img/heart.png" alt="棒棒哒">';
      html += '<div class="divider"></div>';
      html += '<div class="task-en">Great Job! ★</div>';
      html += '<div class="task-zh">宝贝真棒！集满 6 颗星星啦！</div>';
      html += '</div>';
      html += '<div class="parent-tip">给宝宝一个大大的鼓励抱抱吧！</div>';
      html += '<table class="action-row"><tr>' +
        '<td><div class="btn-big btn-big-dark" data-act="task-restart">再来一轮！</div></td>' +
      '</tr></table>';
      return html;
    }

    html += '<img class="task-img" src="img/' + task.img + '.png" alt="">';
    html += '<div class="divider"></div>';
    if (task.kind === 'speech' && task.word) {
      html += '<div class="task-word">' + esc(task.word) + '</div>';
      html += '<div class="task-zh">' + esc(task.zh) + '</div>';
    } else {
      html += '<div class="task-en">' + esc(task.en) + '</div>';
      html += '<div class="task-zh">' + esc(task.zh) + '</div>';
    }
    html += '</div>';
    html += '<div class="parent-tip">' + (task.kind === 'speech' ? '学说话引导：' : '大人读一读，宝贝做一做：') + esc(task.tip) + '</div>';
    html += '<table class="action-row"><tr>' +
      '<td style="width:38%;"><div class="btn-big" data-act="task-skip">换一张</div></td>' +
      '<td style="width:62%;"><div class="btn-big btn-big-dark" data-act="task-done">' + (task.kind === 'speech' ? '说出来啦！ 下一张' : '做到了！ 下一张') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  function renderCards() {
    var html = renderTopBar('认一认 · 身边物', '', false);
    var cats = DATA.CARD_CATS;
    /* 2行 x 3列 大按钮，适合 Kindle 600px 竖屏 */
    html += '<table class="tab-bar">';
    for (var r = 0; r < 2; r++) {
      html += '<tr>';
      for (var c = 0; c < 3; c++) {
        var cat = cats[r * 3 + c];
        var cnt = DATA.FLASHCARDS[cat.id].length;
        var on = cat.id === state.cardCat ? ' tab-btn-on' : '';
        html += '<td><div class="tab-btn' + on + '" data-act="card-cat" data-arg="' + cat.id + '">' + esc(cat.label) + ' (' + cnt + ')</div></td>';
      }
      html += '</tr>';
    }
    html += '</table>';

    var list = DATA.FLASHCARDS[state.cardCat];
    var card = list[state.cardIdx % list.length];
    html += '<div class="stage-card">';
    html += '<div style="font-size:0.95rem;color:#333;">第 ' + (state.cardIdx + 1) + ' / ' + list.length + ' 张 · 点图片看声音词（家长读）</div>';
    html += '<img class="flash-img" src="img/' + card.id + '.png" alt="" data-act="card-tap">';
    html += '<div class="flash-zh">' + esc(card.name) + '</div>';
    html += '<div class="flash-en">' + esc(card.en) + '</div>';
    if (state.cardShowSound) {
      html += '<div class="flash-sound">' + esc(card.sound) + '</div>';
    } else {
      html += '<div class="flash-sound" data-act="card-tap">点一点大图，变出声音词！</div>';
    }
    html += '</div>';
    html += '<div class="parent-tip">亲子小引导：' + esc(card.tip) + '</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big" data-act="card-prev">← 上一张</div></td>' +
      '<td><div class="btn-big btn-big-dark" data-act="card-next">下一张 →</div></td>' +
    '</tr></table>';
    return html;
  }

  function renderFind() {
    var html = renderTopBar('点一点 · 找谁呀', '', false);
    /* 分类范围筛选：全部随机 + 6大类（2行，第1行4个，第2行3个+空位或紧凑布局） */
    var filters = [
      { id: 'all', label: '全部随机' },
      { id: 'animal', label: '动物' },
      { id: 'fruit', label: '水果' },
      { id: 'veggie', label: '蔬菜' },
      { id: 'food', label: '肉与主食' },
      { id: 'vehicle', label: '交通' },
      { id: 'daily', label: '厨房日常' }
    ];
    html += '<table class="find-filter"><tr>';
    for (var f = 0; f < 4; f++) {
      var on1 = filters[f].id === state.findCat ? ' find-fbtn-on' : '';
      html += '<td><div class="find-fbtn' + on1 + '" data-act="find-cat" data-arg="' + filters[f].id + '">' + filters[f].label + '</div></td>';
    }
    html += '</tr><tr>';
    for (var f2 = 4; f2 < 7; f2++) {
      var on2 = filters[f2].id === state.findCat ? ' find-fbtn-on' : '';
      html += '<td><div class="find-fbtn' + on2 + '" data-act="find-cat" data-arg="' + filters[f2].id + '">' + filters[f2].label + '</div></td>';
    }
    var modeShort = state.findChoices === 2 ? '当前:2选1' : '当前:3选1';
    html += '<td><div class="find-fbtn" data-act="find-mode">' + modeShort + '</div></td>';
    html += '</tr></table>';

    html += renderStars(state.findStars, 5);
    html += '<div class="find-prompt">' + esc(state.findMsg) + '</div>';

    var clsCard = state.findChoices === 3 ? 'find-card find-card-3' : 'find-card';
    html += '<table class="find-grid"><tr>';
    for (var i = 0; i < state.findOptions.length; i++) {
      var opt = state.findOptions[i];
      var extra = '';
      var badge = '';
      if (state.findSolved && opt.id === state.findTarget.id) {
        extra = ' find-card-win';
        badge = ' ★ 找到啦！';
      } else if (state.findWrongIds[opt.id]) {
        extra = ' find-card-dim';
      }
      html += '<td class="' + clsCard + extra + '" data-act="find-pick" data-arg="' + esc(opt.id) + '">' +
        '<img src="img/' + opt.id + '.png" alt="">' +
        '<div class="find-name">' + esc(opt.name) + badge + '</div>' +
      '</td>';
    }
    html += '</tr></table>';

    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="find-next">' + (state.findSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  function renderVehicles() {
    var html = renderTopBar('嘀嘀出发', '点车车或按钮往前开', false);
    /* 2行 x 6列 车型切换栏 */
    html += '<table class="veh-tabs">';
    for (var r = 0; r < 2; r++) {
      html += '<tr>';
      for (var c = 0; c < 6; c++) {
        var idx = r * 6 + c;
        var v = DATA.VEHICLES[idx];
        var on = idx === state.vehIdx ? ' veh-tab-on' : '';
        html += '<td><div class="veh-tab' + on + '" data-act="veh-pick" data-arg="' + idx + '">' + esc(v.name) + '</div></td>';
      }
      html += '</tr>';
    }
    html += '</table>';

    var cur = DATA.VEHICLES[state.vehIdx];
    html += '<div class="track-box">';
    html += '<div class="horn-banner">' + esc(state.vehBanner) + '</div>';
    html += '<table class="track-scene"><tr>';
    var slotCls = cur.track === 'sky' ? 'track-slot track-slot-sky' : 'track-slot';
    for (var s = 0; s < 4; s++) {
      var inner = '';
      if (s === state.vehPos) {
        inner = '<img src="img/' + cur.id + '.png" alt="">';
      } else if (s === 3) {
        inner = '<div class="track-flag">⚑</div>';
      }
      html += '<td class="' + slotCls + '" data-act="veh-go">' + inner + '</td>';
    }
    html += '</tr></table>';
    var dots = '';
    for (var k = 0; k < 4; k++) {
      dots += (k <= state.vehPos ? '●' : '○');
    }
    html += '<div class="track-dots">' + dots + '</div>';
    html += '</div>';

    html += '<div class="parent-tip">提示：直接点画面里的' + esc(cur.name) + '也会一步步往前开哦！</div>';
    html += '<table class="action-row"><tr>' +
      '<td style="width:45%;"><div class="btn-big" data-act="veh-horn">按喇叭</div></td>' +
      '<td style="width:55%;"><div class="btn-big btn-big-dark" data-act="veh-go">' + (state.vehPos >= 3 ? '重新出发！' : '往前开 →') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  function renderStamps() {
    var html = renderTopBar('点点变魔法', '戳一戳画板 · 随机里藏着 50 种图案', false);
    var tools = [
      { id: 'star', label: '星星' },
      { id: 'heart', label: '爱心' },
      { id: 'flower', label: '小花' },
      { id: 'paw', label: '爪印' },
      { id: 'moon', label: '月亮' },
      { id: 'cloud', label: '云朵' },
      { id: 'sun', label: '太阳' },
      { id: 'fish', label: '小鱼' },
      { id: 'balloon', label: '气球' },
      { id: 'smile', label: '笑脸' },
      { id: 'house', label: '房子' },
      { id: 'leaf', label: '叶子' },
      { id: 'rand', label: '随机' }
    ];
    html += '<table class="stamp-bar">';
    for (var i = 0; i < tools.length; i++) {
      if (i % 7 === 0) html += '<tr>';
      var on = tools[i].id === state.stampType ? ' tab-btn-on' : '';
      html += '<td><div class="tab-btn' + on + '" data-act="stamp-tool" data-arg="' + tools[i].id + '">' + tools[i].label + '</div></td>';
      if (i % 7 === 6) html += '</tr>';
    }
    if (tools.length % 7 !== 0) html += '</tr>';
    html += '</table>';

    html += '<div class="canvas-wrap"><canvas id="magic-canvas" width="540" height="400"></canvas></div>';
    html += '<div class="parent-tip" id="stamp-count">已经变出 ' + state.stamps.length + ' 个小魔法！（随便戳屏幕哪里都可以）</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="stamp-clear">全部擦干净（并清屏）</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 10. 找一样 ---------------- */
  function renderSame() {
    var t = state.sameTarget || getFlashItemsByCat('all')[0];
    var html = renderTopBar('找一样', '看仔细，找出和上面一模一样的那张', false);
    html += renderStars(state.sameStars, 5);
    html += '<div class="shadow-top">' +
      '<img class="shadow-target" src="img/' + t.id + '.png" alt="">' +
      '<div class="shadow-ask">' + esc(state.sameMsg) + '</div>' +
    '</div>';

    var clsCard = state.sameChoices === 3 ? 'shadow-card shadow-card-3' : 'shadow-card';
    html += '<table class="shadow-grid"><tr>';
    for (var i = 0; i < state.sameOptions.length; i++) {
      var opt = state.sameOptions[i];
      var extra = '';
      var nameHtml = '？';
      if (state.sameSolved && opt.id === t.id) {
        extra = ' shadow-card-win';
        nameHtml = '★ ' + esc(opt.name);
      } else if (state.sameWrongIds[opt.id]) {
        extra = ' shadow-card-dim';
      }
      html += '<td class="' + clsCard + extra + '" data-act="same-pick" data-arg="' + esc(opt.id) + '">' +
        '<img src="img/' + opt.id + '.png" alt="">' +
        '<div class="shadow-name">' + nameHtml + '</div>' +
      '</td>';
    }
    html += '</tr></table>';

    html += '<table class="action-row"><tr>' +
      '<td style="width:38%;"><div class="btn-big" data-act="same-mode">当前:' + state.sameChoices + '选1</div></td>' +
      '<td style="width:62%;"><div class="btn-big btn-big-dark" data-act="same-next">' + (state.sameSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 11. 什么不见了 ---------------- */
  function renderMemory() {
    var html = renderTopBar('什么不见了', '先记住，再看谁藏起来了', false);
    html += renderStars(state.memStars, 5);
    html += '<div class="bubble">' + esc(state.memMsg) + '</div>';

    if (state.memPhase === 'show') {
      html += '<table class="mem-row"><tr>';
      for (var i = 0; i < state.memItems.length; i++) {
        var it = state.memItems[i];
        html += '<td class="mem-slot">' +
          '<img class="mem-img" src="img/' + it.id + '.png" alt="">' +
          '<div class="mem-name">' + esc(it.name) + '</div>' +
        '</td>';
      }
      html += '</tr></table>';
      html += '<table class="action-row"><tr>' +
        '<td><div class="btn-big btn-big-dark" data-act="mem-hide">我记住啦，藏起来！</div></td>' +
      '</tr></table>';
      return html;
    }

    html += '<table class="mem-row"><tr>';
    for (var s = 0; s < state.memItems.length; s++) {
      var mit = state.memItems[s];
      if (s === state.memMissingIdx) {
        if (state.memSolved) {
          html += '<td class="mem-slot mem-slot-hidden">' +
            '<img class="mem-img" src="img/' + mit.id + '.png" alt="">' +
            '<div class="mem-name">★ ' + esc(mit.name) + '</div>' +
          '</td>';
        } else {
          html += '<td class="mem-slot mem-slot-hidden">' +
            '<div class="mem-q">？</div>' +
            '<div class="mem-name">不见了</div>' +
          '</td>';
        }
      } else {
        html += '<td class="mem-slot">' +
          '<img class="mem-img" src="img/' + mit.id + '.png" alt="">' +
          '<div class="mem-name">' + esc(mit.name) + '</div>' +
        '</td>';
      }
    }
    html += '</tr></table>';

    var missing = state.memItems[state.memMissingIdx];
    html += '<div class="mem-ask-sm">点一点藏起来的那一样：</div>';
    html += '<table class="shadow-grid mem-opts"><tr>';
    for (var k = 0; k < state.memOptions.length; k++) {
      var opt = state.memOptions[k];
      var extra = '';
      var nameHtml = '？';
      if (state.memSolved && opt.id === missing.id) {
        extra = ' shadow-card-win';
        nameHtml = '★ ' + esc(opt.name);
      } else if (state.memWrongIds[opt.id]) {
        extra = ' shadow-card-dim';
      }
      html += '<td class="shadow-card shadow-card-3' + extra + '" data-act="mem-pick" data-arg="' + esc(opt.id) + '">' +
        '<img src="img/' + opt.id + '.png" alt="">' +
        '<div class="shadow-name">' + nameHtml + '</div>' +
      '</td>';
    }
    html += '</tr></table>';

    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="mem-next">' + (state.memSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 12. 比一比 ---------------- */
  function renderCompare() {
    var d = state.cmpData;
    if (!d) return '';
    var html = renderTopBar('比一比', '比大小，比多少', false);
    html += '<table class="count-tabs"><tr>' +
      '<td><div class="tab-btn' + (state.cmpMode === 'size' ? ' tab-btn-on' : '') + '" data-act="cmp-mode" data-arg="size">比大小</div></td>' +
      '<td><div class="tab-btn' + (state.cmpMode === 'many' ? ' tab-btn-on' : '') + '" data-act="cmp-mode" data-arg="many">比多少</div></td>' +
    '</tr></table>';
    html += renderStars(state.cmpStars, 5);
    html += '<div class="bubble"><div class="cmp-ask">' + esc(d.ask) + '</div>' +
      '<div class="cmp-sub">' + esc(state.cmpMsg) + '</div></div>';

    var bigSide = '';
    if (d.mode === 'size') {
      bigSide = d.ask === '哪个大？' ? d.correct : (d.correct === 'left' ? 'right' : 'left');
    }

    function sideHtml(side) {
      var cls = 'cmp-card';
      var inner = '';
      var isWin = state.cmpSolved && d.correct === side;
      if (isWin) cls += ' cmp-card-win';
      if (state.cmpSolved && d.correct !== side) cls += ' cmp-card-dim';
      if (d.mode === 'many') {
        var cnt = side === 'left' ? d.leftCount : d.rightCount;
        inner = '<div class="cmp-group">';
        for (var i = 0; i < cnt; i++) {
          inner += '<img class="cmp-mini" src="img/' + d.item.id + '.png" alt="">';
        }
        inner += '</div>';
      } else {
        var it = side === 'left' ? d.left : d.right;
        var imgCls = side === bigSide ? 'cmp-img-big' : 'cmp-img-small';
        inner = '<img class="' + imgCls + '" src="img/' + it.id + '.png" alt="">';
      }
      if (isWin) inner += '<div class="cmp-tag">★ 答对啦</div>';
      return '<td class="' + cls + '" data-act="cmp-pick" data-arg="' + side + '">' + inner + '</td>';
    }

    html += '<table class="cmp-grid"><tr>' + sideHtml('left') + sideHtml('right') + '</tr></table>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="cmp-next">' + (state.cmpSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 13. 找规律 ---------------- */
  function renderPattern() {
    var html = renderTopBar('找规律', '看一看，排排队，接下来是谁？', false);
    html += renderStars(state.patStars, 5);
    html += '<div class="bubble">' + esc(state.patMsg) + '</div>';
    html += '<table class="pat-row"><tr>';
    for (var i = 0; i < state.patSeq.length; i++) {
      html += '<td class="pat-cell"><img src="img/' + state.patSeq[i].id + '.png" alt=""></td>';
    }
    html += '<td class="pat-cell pat-q">？</td>';
    html += '</tr></table>';

    html += '<table class="find-grid pat-options"><tr>';
    for (var k = 0; k < state.patOptions.length; k++) {
      var opt = state.patOptions[k];
      var extra = '';
      var badge = '';
      if (state.patSolved && opt.id === state.patAnswerId) {
        extra = ' find-card-win';
        badge = ' ★';
      } else if (state.patWrongIds[opt.id]) {
        extra = ' find-card-dim';
      }
      html += '<td class="find-card find-card-3' + extra + '" data-act="pat-pick" data-arg="' + esc(opt.id) + '">' +
        '<img src="img/' + opt.id + '.png" alt="">' +
        '<div class="find-name">' + esc(opt.name) + badge + '</div>' +
      '</td>';
    }
    html += '</tr></table>';

    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="pat-next">' + (state.patSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 14. 动物住哪里 ---------------- */
  function renderHabitat() {
    var t = state.habTarget;
    if (!t) return '';
    var html = renderTopBar('动物住哪里', '它住在哪里呀？点一点', false);
    html += renderStars(state.habStars, 5);
    html += '<div class="shadow-top">' +
      '<img class="shadow-target" src="img/' + t.id + '.png" alt="">' +
      '<div class="shadow-ask">' + esc(state.habMsg) + '</div>' +
    '</div>';

    html += '<table class="hab-grid">';
    for (var i = 0; i < state.habOptions.length; i++) {
      if (i % 2 === 0) html += '<tr>';
      var h = state.habOptions[i];
      var cls = 'hab-card';
      var star = '';
      if (state.habSolved && h.id === t.home) {
        cls += ' hab-card-win';
        star = ' ★';
      } else if (state.habWrongIds[h.id]) {
        cls += ' hab-card-dim';
      }
      html += '<td class="' + cls + '" data-act="hab-pick" data-arg="' + h.id + '">' +
        '<img src="img/' + h.img + '.png" alt="">' +
        '<div class="hab-name">' + esc(h.name) + star + '</div>' +
      '</td>';
      if (i % 2 === 1) html += '</tr>';
    }
    if (state.habOptions.length % 2 === 1) html += '<td></td></tr>';
    html += '</table>';

    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="hab-next">' + (state.habSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 15. 启蒙卡册（单屏单图） ---------------- */
  function renderDeck() {
    var deck = getDeck(state.deckId);
    var total = deck.items.length;
    state.deckIdx = ((state.deckIdx % total) + total) % total;
    var item = deck.items[state.deckIdx];
    var html = renderTopBar('启蒙卡册', '一张一张慢慢看 · 左右滑动也可以', false);

    html += '<table class="deck-tabs">';
    for (var r = 0; r < 3; r++) {
      html += '<tr>';
      for (var c = 0; c < 4; c++) {
        var dk = DATA.DECKS[r * 4 + c];
        if (!dk) { html += '<td></td>'; continue; }
        var on = dk.id === deck.id ? ' tab-btn-on' : '';
        html += '<td><div class="deck-tab' + on + '" data-act="deck-theme" data-arg="' + dk.id + '">' + esc(dk.name) + '</div></td>';
      }
      html += '</tr>';
    }
    html += '</table>';

    html += '<div class="deck-card">' +
      '<div class="deck-count">' + esc(deck.name) + ' · 第 ' + (state.deckIdx + 1) + ' / ' + total + ' 张</div>';

    if (item.steps) {
      html += '<table class="deck-steps"><tr>';
      for (var s = 0; s < item.steps.length; s++) {
        if (s > 0) html += '<td class="deck-arrow">→</td>';
        html += '<td class="deck-step">' +
          '<img src="img/' + item.steps[s] + '.png" alt="">' +
          '<div class="deck-step-label">' + esc(item.labels[s]) + '</div>' +
        '</td>';
      }
      html += '</tr></table>';
      html += '<div class="deck-name deck-name-sm">' + esc(item.name) + '</div>';
    } else if (item.left && item.right) {
      html += '<table class="deck-pair"><tr>' +
        '<td class="deck-pair-cell">' +
          '<img class="deck-pair-img" src="img/' + item.left.img + '.png" alt="">' +
          '<div class="deck-pair-word">' + esc(item.left.label) + '</div>' +
        '</td>' +
        '<td class="deck-pair-mid">和</td>' +
        '<td class="deck-pair-cell">' +
          '<img class="deck-pair-img" src="img/' + item.right.img + '.png" alt="">' +
          '<div class="deck-pair-word">' + esc(item.right.label) + '</div>' +
        '</td>' +
      '</tr></table>';
    } else {
      html += '<img class="deck-img" src="img/' + item.img + '.png" alt="">';
      html += '</div>';
      /* 单图卡：外框里只留图片，名字等文字放到框外下方，画面更大 */
      html += '<div class="deck-name">' + esc(item.name) + '</div>' +
        (item.sub ? '<div class="deck-sub">' + esc(item.sub) + '</div>' : '');
    }
    if (item.steps || (item.left && item.right)) {
      html += '</div>';
    }
    if (item.tip) html += '<div class="parent-tip">' + esc(item.tip) + '</div>';

    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big" data-act="deck-prev">← 上一张</div></td>' +
      '<td><div class="btn-big btn-big-dark" data-act="deck-next">下一张 →</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 16. 喂一喂（分类：谁饿了） ---------------- */
  function renderFeed() {
    var t = state.feedTarget;
    if (!t) return '';
    var html = renderTopBar('喂一喂', '谁饿了，就从下面选出它爱吃的', false);
    html += renderStars(state.feedStars, 5);
    html += '<div class="shadow-top feed-top">' +
      '<img class="shadow-target feed-target" src="img/' + t.id + '.png" alt="">' +
      '<div class="shadow-ask">' + esc(state.feedMsg) + '</div>' +
    '</div>';

    html += '<table class="feed-grid"><tr>';
    for (var i = 0; i < state.feedOptions.length; i++) {
      var o = state.feedOptions[i];
      var cls = 'feed-opt';
      var star = '';
      if (state.feedSolved && o.id === t.food) {
        cls += ' shadow-card-win';
        star = ' ★';
      } else if (state.feedWrongIds[o.id]) {
        cls += ' shadow-card-dim';
      }
      html += '<td class="' + cls + '" data-act="feed-pick" data-arg="' + esc(o.id) + '">' +
        '<img src="img/' + esc(o.id) + '.png" alt="">' +
        '<div class="shadow-name">' + esc(o.name) + star + '</div>' +
      '</td>';
    }
    html += '</tr></table>';

    html += '<div class="parent-tip">' + (state.feedSolved ? esc(t.tip) : '亲子提示：先问宝宝“谁饿了呀”，再让他指一指该喂什么') + '</div>';

    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="feed-next">' + (state.feedSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 17. 点点看（因果：两帧清屏切换） ---------------- */
  function renderCause() {
    var sc = getCause(state.causeId || 'garden');
    var stages = sc.stages;
    var last = stages.length - 1;
    var st = stages[Math.min(state.causeStage, last)];
    var html = renderTopBar('点点看', '点一点，看它变成什么啦？', false);
    html += renderStars(state.causeStars, 5);

    html += '<table class="cause-tabs">';
    for (var i = 0; i < DATA.CAUSE.length; i++) {
      var on = DATA.CAUSE[i].id === sc.id ? ' tab-btn-on' : '';
      html += '<td><div class="deck-tab' + on + '" data-act="cause-tab" data-arg="' + DATA.CAUSE[i].id + '">' + esc(DATA.CAUSE[i].name) + '</div></td>';
    }
    html += '</table>';

    html += '<div class="cause-stage" data-act="cause-tap">' +
      '<img class="cause-img" src="img/' + st.img + '.png" alt="">' +
      '<div class="cause-word">' + esc(st.word) + '</div>' +
    '</div>';
    html += '<div class="bubble cause-msg">' + esc(state.causeMsg) + '</div>';

    html += '<table class="action-row"><tr>';
    if (sc.kind === 'garden') {
      html += '<td><div class="btn-big" data-act="cause-water">小水壶 浇浇水</div></td>' +
        '<td><div class="btn-big btn-big-dark" data-act="cause-sun">大太阳 晒一晒</div></td>';
    } else {
      html += '<td><div class="btn-big btn-big-dark" data-act="cause-reset">' + (state.causeStage >= last ? '再看一次 →' : '点大图继续') + '</div></td>';
    }
    html += '</tr></table>';
    return html;
  }

  function advanceCause(nextStage) {
    var sc = getCause(state.causeId || 'garden');
    var stages = sc.stages;
    var last = stages.length - 1;
    if (nextStage > last) nextStage = last;
    var apply = function () {
      state.causeStage = nextStage;
      if (nextStage === last) {
        state.causeMsg = '哇！' + stages[last].word + ' ★ 想再看一次，点“再看一次”或点点大图';
        addGlobalStar();
        state.causeStars += 1;
        if (state.causeStars > 5) state.causeStars = 1;
      } else {
        state.causeMsg = stages[nextStage].tip;
      }
      state.causeBusy = false;
      render();
    };
    state.causeBusy = true;
    /* 不再用黑幕切场景：和翻书一样直接换画面，由 WAF 做局部刷新 */
    apply();
  }

  function resetCause(msg) {
    var sc = getCause(state.causeId || 'garden');
    var apply = function () {
      state.causeStage = 0;
      state.causeMsg = msg || sc.stages[0].tip;
      state.causeBusy = false;
      render();
    };
    if (isKindle) {
      state.causeBusy = true;
      flashScreen(260, apply);
    } else {
      apply();
    }
  }

  /* ---------------- 18. 绘本对话式共读（单屏一页） ---------------- */
  function renderStoryQuiz(item) {
    var html = '<div class="story-quiz">';
    if (!state.storyQuizOpen) {
      html += '<div class="story-quiz-bar"><div class="btn-quiz" data-act="story-quiz">🎯 这一页玩一玩</div></div>';
    } else {
      html += '<table class="story-quiz-head"><tr>' +
        '<td class="story-quiz-ask">' + esc(item.ask) + '</td>' +
        '<td class="story-quiz-close"><span class="quiz-close" data-act="story-quiz-close">收起</span></td>' +
      '</tr></table>';
      html += '<table class="story-quiz-opts"><tr>';
      for (var i = 0; i < 2; i++) {
        var o = item.opts[i];
        var cls = 'story-quiz-opt';
        if (state.storyQuizState === 'right' && i === item.answer) cls += ' story-quiz-win';
        else if (state.storyQuizState === 'wrong' && i !== item.answer) cls += ' story-quiz-dim';
        html += '<td class="' + cls + '" data-act="story-quiz-pick" data-arg="' + i + '">' +
          '<img src="img/' + esc(o.img) + '.png" alt="">' +
          '<div class="story-quiz-label">' + esc(o.label) + '</div>' +
        '</td>';
      }
      html += '</tr></table>';
      var msg = '点一个答案，和爸爸妈妈说说～';
      if (state.storyQuizState === 'right') msg = item.praise;
      else if (state.storyQuizState === 'wrong') msg = '再看看图，试一次～';
      html += '<div class="story-quiz-msg">' + esc(msg) + '</div>';
    }
    html += '</div>';
    return html;
  }

  function renderStory() {
    var st = getStory(state.storyId);
    var total = st.items.length;
    state.storyIdx = ((state.storyIdx % total) + total) % total;
    var item = st.items[state.storyIdx];
    var html = renderTopBar('绘本小故事', '一页一页翻，爸爸妈妈读给宝宝听', false);

    if (DATA.STORIES.length > 1) {
      html += '<table class="cause-tabs story-tabs">';
      for (var si = 0; si < DATA.STORIES.length; si++) {
        if (si % 4 === 0) html += '<tr>';
        var son = DATA.STORIES[si].id === st.id ? ' tab-btn-on' : '';
        html += '<td><div class="deck-tab' + son + '" data-act="story-tab" data-arg="' + DATA.STORIES[si].id + '">' + esc(DATA.STORIES[si].name) + '</div></td>';
        if (si % 4 === 3 || si === DATA.STORIES.length - 1) {
          for (var sp = (si % 4) + 1; sp < 4; sp++) html += '<td></td>';
          html += '</tr>';
        }
      }
      html += '</table>';
    }

    /* 一屏就一张大图：外框里只留图片本身，页码/标题/短句都挪到框外（不占画面） */
    html += '<div class="story-meta">' + esc(st.name) + ' · 第 ' + (state.storyIdx + 1) + ' / ' + total + ' 页</div>';
    html += '<div class="deck-card story-card">' +
      '<img class="story-img" src="img/' + item.img + '.png" alt="">' +
    '</div>';
    html += '<div class="story-name">' + esc(item.name) + '</div>';
    html += '<div class="story-sub">' + esc(item.sub) + '</div>';
    html += '<div class="parent-tip">共读台词：' + esc(item.peer) + '</div>';
    html += renderStoryQuiz(item);

    var nextBtn = state.storyIdx === total - 1
      ? '<div class="btn-big btn-big-dark" data-act="go" data-arg="story_act">演一演 →</div>'
      : '<div class="btn-big btn-big-dark" data-act="story-next">下一页 →</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big" data-act="story-prev">← 上一页</div></td>' +
      '<td>' + nextBtn + '</td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 18b. 故事演一演（读完 3 题回顾） ---------------- */
  function buildStoryActQuestion(st, order, idx) {
    var a = st.items[order[0]];
    var b = st.items[order[1]];
    var c = st.items[order[2]];
    var who = st.id.indexOf('bear') === 0 ? '小熊' : '小猫';
    if (idx === 0) {
      var right = Math.random() < 0.5 ? 0 : 1;
      var first = right === 0 ? a : b;
      var second = right === 0 ? b : a;
      return {
        tag: '① 学一学 · 动作词',
        ask: '「' + first.name + '」这一页，' + who + '做了哪个动作呀？',
        opts: [
          { label: first.act, img: first.opts[first.answer].img },
          { label: second.act, img: second.opts[second.answer].img }
        ],
        answer: right,
        praise: '对啦！' + who + first.act + '，宝宝也来演一演～'
      };
    }
    if (idx === 1) {
      return {
        tag: '② 说一说 · 两词句',
        ask: c.ask,
        opts: [
          { label: c.opts[0].label, img: c.opts[0].img },
          { label: c.opts[1].label, img: c.opts[1].img }
        ],
        answer: c.answer,
        praise: c.praise
      };
    }
    var life = DATA.LIFE_ASK[st.id] || '宝宝在家里也这样做吗？和妈妈说说';
    return {
      tag: '③ 联系生活',
      ask: life,
      opts: [
        { label: '我自己来', img: 'habit_tidy' },
        { label: '和妈妈一起', img: 'move_hug' }
      ],
      answer: -1,
      open: true,
      praise: '说得真好！和妈妈一起试试看，做完再讲给爸爸听～'
    };
  }

  function initStoryAct() {
    var st = getStory(state.storyId);
    var idxs = [];
    for (var i = 0; i < st.items.length; i++) idxs.push(i);
    var shuffled = shuffleCopy(idxs);
    state.storyActOrder = shuffled.slice(0, 3);
    state.storyActIdx = 0;
    state.storyActDone = false;
    state.storyActSolved = false;
    state.storyActMsg = '';
    state.storyActData = buildStoryActQuestion(st, state.storyActOrder, 0);
  }

  function renderStoryAct() {
    if (!state.storyActData) initStoryAct();
    var q = state.storyActData;
    var html = renderTopBar('故事演一演', '读完啦 · 和爸爸妈妈说一说、演一演', false);
    html += renderStars(state.storyActIdx + (state.storyActDone ? 1 : 0), 3);
    if (state.storyActDone) {
      html += '<div class="act-finish">讲得真好！再读一遍吧</div>';
      html += '<div class="act-finish-sub">还可以把书里的动作演给家人看哦～</div>';
      html += '<table class="action-row"><tr>' +
        '<td><div class="btn-big btn-big-dark" data-act="story-act-replay">回到绘本</div></td>' +
      '</tr></table>';
      return html;
    }
    html += '<div class="act-tag">' + esc(q.tag) + '（第 ' + (state.storyActIdx + 1) + ' / 3 题）</div>';
    html += '<div class="act-ask">' + esc(q.ask) + '</div>';
    html += '<table class="act-opts"><tr>';
    for (var i = 0; i < 2; i++) {
      var o = q.opts[i];
      var cls = 'act-opt';
      if (state.storyActSolved && (q.open || i === q.answer)) cls += ' act-opt-win';
      html += '<td class="' + cls + '" data-act="story-act-pick" data-arg="' + i + '">' +
        '<img src="img/' + esc(o.img) + '.png" alt="">' +
        '<div class="act-opt-label">' + esc(o.label) + '</div>' +
      '</td>';
    }
    html += '</tr></table>';
    html += '<div class="act-msg">' + esc(state.storyActMsg || '点一个答案，和爸爸妈妈一起说～') + '</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="story-act-next">' +
        (state.storyActIdx >= 2 ? '完成啦 →' : '下一题 →') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 18c. 两步小指令（CDC 30 月龄） ---------------- */
  function nextTwoStepRound() {
    var cats = shuffleCopy(DATA.CARD_CATS);
    var c0 = DATA.FLASHCARDS[cats[0].id];
    var c1 = DATA.FLASHCARDS[cats[1].id];
    var a = c0[Math.floor(Math.random() * c0.length)];
    var b = c1[Math.floor(Math.random() * c1.length)];
    var all = getFlashItemsByCat('all');
    var pool = shuffleCopy(all);
    var distractor = pool[0];
    for (var i = 0; i < pool.length; i++) {
      if (pool[i].id !== a.id && pool[i].id !== b.id) { distractor = pool[i]; break; }
    }
    var cards = shuffleCopy([a, b, distractor]);
    state.twoStepData = { a: a, b: b, cards: cards };
    state.twoStepStep = 0;
    state.twoStepDone = false;
    state.twoStepMsg = '按顺序点两下，宝宝来试试～';
  }

  function renderTwoStep() {
    if (!state.twoStepData) nextTwoStepRound();
    var td = state.twoStepData;
    var html = renderTopBar('两步小指令', '听爸爸妈妈念，按顺序点两下', false);
    html += '<div class="two-step-prompt"><b>爸爸妈妈念：</b>先点【' + esc(td.a.name) + '】，再点【' + esc(td.b.name) + '】</div>';
    html += '<div class="two-step-msg">' + esc(state.twoStepMsg) + '</div>';
    html += '<table class="two-step-grid"><tr>';
    for (var i = 0; i < td.cards.length; i++) {
      var card = td.cards[i];
      var cls = 'two-step-card';
      if (state.twoStepStep === 1 && !state.twoStepDone && card.id === td.a.id) cls += ' two-step-card-win';
      if (state.twoStepDone && (card.id === td.a.id || card.id === td.b.id)) cls += ' two-step-card-win';
      html += '<td class="' + cls + '" data-act="two-step-pick" data-arg="' + i + '">' +
        '<img src="img/' + esc(card.id) + '.png" alt="">' +
        '<div class="two-step-name">' + esc(card.name) + '</div>' +
      '</td>';
    }
    html += '</tr></table>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="two-step-next">换一题 →</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 18d. 情绪小帮手（共情与自我调节） ---------------- */
  function renderFeel() {
    var f = DATA.FEEL[state.feelIdx];
    var html = renderTopBar('情绪小帮手', '看看心情，想办法帮帮它', false);
    html += '<div class="feel-ask">' + esc(f.ask) + '</div>';
    html += '<div class="feel-face">' +
      '<img src="img/' + esc(f.face) + '.png" alt="">' +
      '<div class="feel-mood">' + esc(f.scene) + ' · ' + esc(f.mood) + '</div>' +
    '</div>';
    html += '<div class="feel-msg">' + esc(state.feelMsg || '点一个办法，帮帮小熊～') + '</div>';
    html += '<table class="feel-opts"><tr>';
    for (var i = 0; i < 2; i++) {
      var o = f.opts[i];
      var cls = 'feel-opt';
      if (state.feelDone && i === f.answer) cls += ' feel-opt-win';
      html += '<td class="' + cls + '" data-act="feel-pick" data-arg="' + i + '">' +
        '<img src="img/' + esc(o.img) + '.png" alt="">' +
        '<div class="feel-opt-label">' + esc(o.label) + '</div>' +
      '</td>';
    }
    html += '</tr></table>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="feel-next">换一题 →</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 18e. 小熊请客·过家家（假装游戏 + 两词句） ---------------- */
  function getPretendFoods(n, avoid) {
    var pool = [];
    var cats = ['fruit', 'food', 'veggie'];
    for (var c = 0; c < cats.length; c++) {
      var list = DATA.FLASHCARDS[cats[c]];
      for (var i = 0; i < list.length; i++) {
        if (!avoid || avoid.indexOf(list[i].id) === -1) pool.push(list[i]);
      }
    }
    return shuffleCopy(pool).slice(0, n);
  }

  function nextPretendRound() {
    var hosts = shuffleCopy(DATA.FEED).slice(0, 2);
    var host = hosts[0];
    var foods0 = [{ id: host.food, name: host.foodName }];
    var extra = getPretendFoods(2, [host.food]);
    for (var i = 0; i < extra.length; i++) foods0.push(extra[i]);
    var foods1 = getPretendFoods(3, [host.food]);
    state.pretendData = {
      host: host,
      foods0: shuffleCopy(foods0),
      foods1: foods1,
      foodX: null,
      foodY: null
    };
    state.pretendStep = 0;
    state.pretendMsg = '';
  }

  function renderPretend() {
    if (!state.pretendData) nextPretendRound();
    var pd = state.pretendData;
    var host = pd.host;
    var ask = '';
    var opts = [];
    if (state.pretendStep === 0) {
      ask = host.name + '饿了，给它吃什么呀？';
      opts = pd.foods0;
    } else if (state.pretendStep === 1) {
      ask = '轮到宝宝啦，宝宝自己想吃什么呀？';
      opts = pd.foods1;
    } else {
      ask = host.name + '吃【' + (pd.foodX ? pd.foodX.name : '') + '】，宝宝吃【' + (pd.foodY ? pd.foodY.name : '') + '】，接下来谁先啊呜一口呀？';
      opts = [
        { id: 'host', name: host.name + '先吃', img: host.id },
        { id: 'baby', name: '宝宝先吃', img: 'body_face' },
        { id: 'both', name: '一起吃', img: 'heart' }
      ];
    }
    var html = renderTopBar('小熊请客', '过家家 · 轮流吃 · 学说两词句', false);
    html += '<div class="pretend-stage"><img class="pretend-host" src="img/' + esc(host.id) + '.png" alt="">' +
      '<div class="pretend-stage-txt">' + esc(host.name) + '来啦，我们一起吃饭饭～</div></div>';
    html += '<div class="pretend-ask">' + esc(ask) + '</div>';
    html += '<table class="pretend-opts"><tr>';
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      html += '<td class="pretend-opt" data-act="pretend-pick" data-arg="' + i + '">' +
        '<img src="img/' + esc(o.img || o.id) + '.png" alt="">' +
        '<div class="pretend-opt-label">' + esc(o.name) + '</div>' +
      '</td>';
    }
    html += '</tr></table>';
    html += '<div class="pretend-msg">' + esc(state.pretendMsg || '点一张图，和爸爸妈妈一起说～') + '</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="pretend-next">换一轮 →</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 19. 哪个不是一伙的 ---------------- */
  function renderOdd() {
    if (!state.oddItems.length) return '';
    var html = renderTopBar('哪个不是一伙的', '两个是一伙的，找出不一样的那个', false);
    html += renderStars(state.oddStars, 5);
    html += '<div class="shadow-top odd-top">' +
      '<div class="shadow-ask">' + esc(state.oddMsg) + '</div>' +
    '</div>';

    html += '<table class="odd-grid"><tr>';
    for (var i = 0; i < state.oddItems.length; i++) {
      var it = state.oddItems[i];
      var cls = 'odd-card';
      var star = '';
      var nm = '？';
      if (state.oddSolved) {
        nm = esc(it.name);
        if (it.id === state.oddAnswerId) {
          cls += ' shadow-card-win';
          star = ' ★';
        }
      } else if (state.oddWrongIds[it.id]) {
        cls += ' shadow-card-dim';
      }
      html += '<td class="' + cls + '" data-act="odd-pick" data-arg="' + esc(it.id) + '">' +
        '<img src="img/' + esc(it.id) + '.png" alt="">' +
        '<div class="shadow-name">' + nm + star + '</div>' +
      '</td>';
    }
    html += '</tr></table>';

    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="odd-next">' + (state.oddSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  function renderParents() {
    var totalCards = getFlashItemsByCat('all').length;
    var html = renderTopBar('爸爸妈妈看这里', '18个月以上 · V1.9.1 ' + LOBBY_COUNT + ' 个乐园开源版', false);
    html += '<div class="guide-box">' +
      '<div class="guide-h">1. 陪玩建议</div>' +
      '<div class="guide-p">• 每次陪玩 5～10 分钟即可，核心是“大人出声互动 + 宝宝动手点按”。</div>' +
      '<div class="guide-p">• <b>小熊跳跳 / 数一数 / 找影子</b>：小熊跳跳有 ' + DATA.JUMPERS.length + ' 种小动物，点一下蹦起来（墨水屏用无黑幕两帧，腾空停 5 秒再落地，不拖影）；数一数从 1~3 个开始，再试着数到 5 个；找影子先 2 选 1，熟了切 3 选 1。</div>' +
      '<div class="guide-p">• <b>找一样 / 什么不见了 / 比一比 / 找规律 / 动物住哪里</b>：配对、记忆、大小多少、接龙规律、动物住哪里，全部小步快跑，答对有星星。</div>' +
      '<div class="guide-p">• <b>启蒙卡册（单屏单图）</b>：情绪脸谱、好习惯、安全小卫士、礼貌用语、认识形状、反义词、成长顺序、生活小本领、天气、我的身体，共 ' + DATA.DECKS.length + ' 个主题。一屏只放一张大图，点“上一张 / 下一张”或左右滑动翻看，更适合小屏幕。</div>' +
      '<div class="guide-p">• <b>亲子任务卡 → 学说话(叠词)</b>：专练 嘎嘎、盖盖、肉肉、面面、抱抱、馍馍、拿拿、不要不要、蛋蛋 等高频发音词。</div>' +
      '<div class="guide-p">• <b>认一认 & 找谁呀</b>：内置 6 大类共 ' + totalCards + ' 种常见动物、果蔬、肉类主食、工程车与厨房日用品，全都可随机或按类查找。</div>' +
      '<div class="guide-p">• <b>可爱绘本</b>：自带「小熊的一天」与「小猫的一天 / 小猫逛超市 / 雨天在家玩」共 ' + DATA.STORIES.length + ' 本 ' + (DATA.STORIES[0].items.length + DATA.STORIES[1].items.length + DATA.STORIES[2].items.length + DATA.STORIES[3].items.length) + ' 页；每页有「共读台词」和「玩一玩」2 选 1，读完最后一页点「演一演」。</div>' +
      '<div class="guide-p">• <b>2–3 岁发展对照（CDC 30 月龄）</b>：两步小指令（先点 A 再点 B）、情绪共情（别人难过怎么帮）、假装游戏（小熊请客）、说出画面动作词（绘本「玩一玩」与「故事演一演」）。<b>月龄推荐</b>：18–24m 主推认一认 / 找谁呀 / 孵动物蛋 / 跟着做 / 绘本「找一找·学一学」；24–30m 主推两步小指令 / 情绪小帮手 / 小熊请客 / 先做什么 / 绘本「说一说」；30–36m 主推故事演一演 / 比一比 / 找规律 / 哪个不是一伙的。</div>' +
      '<div class="guide-p">• <b>对话式共读口诀「问一下 · 等 3 秒 · 加一句」</b>：照「共读台词」念完，等宝宝回应 3 秒，再肯定并扩一句、邀请宝宝重复；答错不扣星，慢慢再来一次。</div>' +
      '<div class="guide-p">• <b>屏幕守则</b>：每天 5–10 分钟大人陪玩；2–5 岁屏幕 ≤1 小时/天且要共看；屏幕外每天 ≥3 小时身体活动；不用屏幕安抚情绪，难过时先抱抱、说说话。</div>' +
      '<div class="guide-p">• <b>素材来源</b>：部分认知图标基于 OpenMoji 改编（CC BY-SA 4.0，详见仓库说明）；小熊绘本为原创 AI 插画，小猫绘本为程序绘制原创插画（生成脚本已开源）。</div>' +
    '</div>';
    html += '<div class="guide-box">' +
      '<div class="guide-h">2. Kindle 墨水屏实用技巧</div>' +
      '<div class="guide-p">• <b>自动锁屏 / 防休眠</b>：默认保留系统自动锁屏，电源键可正常锁屏；如需连续陪玩不熄屏，在 KUAL → 宝宝乐园 · 设置 →「开启防休眠」，或点「恢复自动锁屏」关闭。</div>' +
      '<div class="guide-p">• <b>消除残影</b>：画面发灰时点右上角「刷新清屏」强制全刷一次。</div>' +
      '<div class="guide-p">• <b>纯离线运行</b>：本程序不联网、无广告、无任何付费墙，开飞行模式最省电。</div>' +
    '</div>';
    html += '<div class="guide-box">' +
      '<div class="guide-h">3. 当前设备信息</div>' +
      '<div class="diag-code">' +
        '分辨率: ' + (w.innerWidth || 0) + ' x ' + (w.innerHeight || 0) + '<br>' +
        '存储方式: ' + storageMode + ' | 基准字号: ' + baseFontPx + 'px<br>' +
        'Kindle识别: ' + (isKindle ? '是' : '否') + ' | 样式: ' + (pxMode ? 'px' : 'rem') + '<br>' +
        'WAF外壳: ' + (w.kindle ? '是' : '否') + ' | 设备接口: ' + (w.kindle && w.kindle.device ? '是' : '否') + '<br>' +
        'UA: ' + esc(navigator.userAgent || '') +
      '</div>' +
    '</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big" data-act="reset-stars">清空今日星星（当前 ' + state.totalStars + ' 颗）</div></td>' +
    '</tr></table>';
    return html;
  }

  /* 随机魔法图案池：50 种（上面 12 个固定按钮的图案 + 38 种随机专属图案，固定按钮不受影响） */
  var STAMP_RAND_TYPES = [
    'star', 'heart', 'flower', 'paw', 'moon', 'cloud', 'sun', 'fish', 'balloon', 'smile', 'house', 'leaf',
    'strawberry', 'apple', 'cherry', 'watermelon', 'banana', 'carrot', 'mushroom', 'icecream',
    'lollipop', 'cake', 'donut', 'candy', 'tree', 'rainbow', 'snowflake', 'snowman',
    'butterfly', 'bee', 'ladybug', 'snail', 'turtle', 'rabbit', 'bear', 'cat', 'chick', 'bird', 'penguin',
    'crown', 'diamond', 'bell', 'gift', 'umbrella', 'rocket', 'plane', 'car', 'boat', 'note', 'kite'
  ];

  /* ---------------- 魔法画板 Canvas 绘制 ---------------- */
  function drawStampShape(ctx, type, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#ffffff';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (type === 'star') {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var ang = (-90 + i * 36) * Math.PI / 180;
        var rad = (i % 2 === 0) ? r : r * 0.45;
        var px = Math.cos(ang) * rad;
        var py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.72);
      ctx.bezierCurveTo(-r * 1.15, r * 0.05, -r * 0.95, -r * 0.95, 0, -r * 0.25);
      ctx.bezierCurveTo(r * 0.95, -r * 0.95, r * 1.15, r * 0.05, 0, r * 0.72);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'flower') {
      for (var p = 0; p < 5; p++) {
        var pa = (p * 72 - 90) * Math.PI / 180;
        ctx.beginPath();
        ctx.arc(Math.cos(pa) * r * 0.55, Math.sin(pa) * r * 0.55, r * 0.36, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else if (type === 'moon') {
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI * 0.35, Math.PI * 1.65, false);
      ctx.arc(r * 0.5, 0, r * 0.82, Math.PI * 1.5, Math.PI * 0.5, true);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'cloud') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, r * 0.38);
      ctx.bezierCurveTo(-r * 1.12, -r * 0.08, -r * 0.58, -r * 0.4, -r * 0.34, -r * 0.18);
      ctx.bezierCurveTo(-r * 0.28, -r * 0.7, r * 0.4, -r * 0.7, r * 0.42, -r * 0.16);
      ctx.bezierCurveTo(r * 0.92, -r * 0.3, r * 1.1, r * 0.28, r * 0.72, r * 0.4);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'sun') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      for (var s = 0; s < 8; s++) {
        var sa = s * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * r * 0.74, Math.sin(sa) * r * 0.74);
        ctx.lineTo(Math.cos(sa) * r * 1.06, Math.sin(sa) * r * 1.06);
        ctx.stroke();
      }
    } else if (type === 'fish') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, 0);
      ctx.bezierCurveTo(-r * 0.45, -r * 0.72, r * 0.35, -r * 0.72, r * 0.6, 0);
      ctx.bezierCurveTo(r * 0.35, r * 0.72, -r * 0.45, r * 0.72, -r * 0.95, 0);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.56, 0);
      ctx.lineTo(r * 1.02, -r * 0.42);
      ctx.lineTo(r * 0.88, 0);
      ctx.lineTo(r * 1.02, r * 0.42);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.55, -r * 0.1, r * 0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-r * 0.45, r * 0.12, r * 0.22, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else if (type === 'balloon') {
      ctx.save();
      ctx.scale(0.86, 1.08);
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.74, 0, Math.PI * 2);
      ctx.restore();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.12, r * 0.66);
      ctx.lineTo(r * 0.12, r * 0.66);
      ctx.lineTo(0, r * 0.84);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, r * 0.84);
      ctx.quadraticCurveTo(r * 0.26, r * 1.06, 0, r * 1.22);
      ctx.quadraticCurveTo(-r * 0.22, r * 1.34, r * 0.04, r * 1.5);
      ctx.stroke();
    } else if (type === 'smile') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.18, r * 0.11, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.32, -r * 0.18, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, r * 0.05, r * 0.5, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
    } else if (type === 'house') {
      ctx.beginPath();
      ctx.rect(-r * 0.68, -r * 0.05, r * 1.36, r * 0.95);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.02);
      ctx.lineTo(0, -r * 0.9);
      ctx.lineTo(r * 0.95, -r * 0.02);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-r * 0.17, r * 0.32, r * 0.34, r * 0.58);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(r * 0.26, r * 0.18, r * 0.24, r * 0.24);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, r * 0.66);
      ctx.bezierCurveTo(-r * 0.92, -r * 0.28, -r * 0.12, -r * 0.9, r * 0.9, -r * 0.8);
      ctx.bezierCurveTo(r * 0.9, r * 0.1, r * 0.16, r * 0.82, -r * 0.85, r * 0.66);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.55);
      ctx.quadraticCurveTo(0, r * 0.06, r * 0.7, -r * 0.62);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, r * 0.15);
      ctx.lineTo(-r * 0.05, -r * 0.32);
      ctx.moveTo(r * 0.18, -r * 0.12);
      ctx.lineTo(r * 0.5, -r * 0.2);
      ctx.stroke();
    } else if (type === 'strawberry') {
      ctx.beginPath();
      ctx.moveTo(0, r * 1.0);
      ctx.bezierCurveTo(-r * 0.98, r * 0.45, -r * 0.95, -r * 0.55, -r * 0.25, -r * 0.6);
      ctx.bezierCurveTo(-r * 0.05, -r * 0.68, r * 0.05, -r * 0.68, r * 0.25, -r * 0.6);
      ctx.bezierCurveTo(r * 0.95, -r * 0.55, r * 0.98, r * 0.45, 0, r * 1.0);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.5);
      ctx.lineTo(-r * 0.24, -r * 0.96);
      ctx.lineTo(0, -r * 0.56);
      ctx.lineTo(r * 0.24, -r * 0.96);
      ctx.lineTo(r * 0.55, -r * 0.5);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      var sdots = [[-0.3, 0.0], [0.3, 0.0], [0, 0.22], [-0.3, 0.42], [0.3, 0.42], [0, 0.66]];
      for (var si = 0; si < sdots.length; si++) {
        ctx.beginPath();
        ctx.arc(sdots[si][0] * r, sdots[si][1] * r, r * 0.055, 0, Math.PI * 2);
        ctx.fillStyle = '#000000';
        ctx.fill();
      }
    } else if (type === 'apple') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.42);
      ctx.bezierCurveTo(r * 0.28, -r * 0.78, r * 0.98, -r * 0.55, r * 0.88, r * 0.08);
      ctx.bezierCurveTo(r * 0.8, r * 0.66, r * 0.42, r * 0.96, r * 0.12, r * 0.8);
      ctx.bezierCurveTo(r * 0.04, r * 0.75, -r * 0.04, r * 0.75, -r * 0.12, r * 0.8);
      ctx.bezierCurveTo(-r * 0.42, r * 0.96, -r * 0.8, r * 0.66, -r * 0.88, r * 0.08);
      ctx.bezierCurveTo(-r * 0.98, -r * 0.55, -r * 0.28, -r * 0.78, 0, -r * 0.42);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.42);
      ctx.quadraticCurveTo(r * 0.04, -r * 0.78, r * 0.2, -r * 0.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.14, -r * 0.7);
      ctx.bezierCurveTo(r * 0.34, -r * 0.98, r * 0.62, -r * 0.96, r * 0.72, -r * 0.82);
      ctx.bezierCurveTo(r * 0.56, -r * 0.58, r * 0.32, -r * 0.56, r * 0.14, -r * 0.7);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'cherry') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, r * 0.02);
      ctx.quadraticCurveTo(-r * 0.3, -r * 0.58, r * 0.05, -r * 0.86);
      ctx.moveTo(r * 0.42, r * 0.02);
      ctx.quadraticCurveTo(r * 0.36, -r * 0.5, r * 0.05, -r * 0.86);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.05, -r * 0.86);
      ctx.quadraticCurveTo(r * 0.36, -r * 1.08, r * 0.62, -r * 0.84);
      ctx.quadraticCurveTo(r * 0.34, -r * 0.66, r * 0.05, -r * 0.86);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.42, r * 0.42, r * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.42, r * 0.42, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (type === 'watermelon') {
      ctx.beginPath();
      ctx.arc(0, -r * 0.32, r * 0.95, 0, Math.PI, false);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.32, r * 0.78, 0, Math.PI, false);
      ctx.stroke();
      var wmSeeds = [[-0.42, 0.14], [-0.15, 0.32], [0.15, 0.32], [0.42, 0.14]];
      for (var wi = 0; wi < wmSeeds.length; wi++) {
        ctx.beginPath();
        ctx.arc(wmSeeds[wi][0] * r, wmSeeds[wi][1] * r, r * 0.06, 0, Math.PI * 2);
        ctx.fillStyle = '#000000';
        ctx.fill();
      }
    } else if (type === 'banana') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.35);
      ctx.quadraticCurveTo(-r * 0.5, r * 0.8, r * 0.78, r * 0.62);
      ctx.quadraticCurveTo(r * 0.98, r * 0.5, r * 0.86, r * 0.3);
      ctx.quadraticCurveTo(-r * 0.2, r * 0.5, -r * 0.7, -r * 0.5);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.35);
      ctx.lineTo(-r * 0.98, -r * 0.52);
      ctx.moveTo(r * 0.78, r * 0.62);
      ctx.lineTo(r * 0.94, r * 0.7);
      ctx.stroke();
    } else if (type === 'carrot') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.5);
      ctx.lineTo(r * 0.5, -r * 0.5);
      ctx.quadraticCurveTo(r * 0.28, r * 0.28, 0, r * 1.0);
      ctx.quadraticCurveTo(-r * 0.28, r * 0.28, -r * 0.5, -r * 0.5);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, -r * 0.2);
      ctx.lineTo(r * 0.02, -r * 0.12);
      ctx.moveTo(-r * 0.2, r * 0.1);
      ctx.lineTo(r * 0.1, r * 0.18);
      ctx.moveTo(-r * 0.1, r * 0.42);
      ctx.lineTo(r * 0.12, r * 0.48);
      ctx.moveTo(-r * 0.22, -r * 0.52);
      ctx.quadraticCurveTo(-r * 0.34, -r * 0.8, -r * 0.5, -r * 0.98);
      ctx.moveTo(0, -r * 0.52);
      ctx.lineTo(0, -r * 0.98);
      ctx.moveTo(r * 0.22, -r * 0.52);
      ctx.quadraticCurveTo(r * 0.34, -r * 0.8, r * 0.5, -r * 0.98);
      ctx.stroke();
    } else if (type === 'mushroom') {
      ctx.beginPath();
      ctx.rect(-r * 0.28, -r * 0.05, r * 0.56, r * 0.88);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.05, r * 0.9, Math.PI, 0, false);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.42, -r * 0.22, r * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.3, -r * 0.38, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.48, -r * 0.06, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'icecream') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, r * 0.02);
      ctx.lineTo(r * 0.42, r * 0.02);
      ctx.lineTo(0, r * 0.98);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, r * 0.18);
      ctx.lineTo(r * 0.04, r * 0.42);
      ctx.moveTo(r * 0.22, r * 0.18);
      ctx.lineTo(-r * 0.04, r * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.3, r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.92, r * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else if (type === 'lollipop') {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.2);
      ctx.lineTo(0, r * 1.05);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.2, r * 0.66, 0, Math.PI * 2);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.2, r * 0.42, 0.4, Math.PI * 1.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.2, r * 0.2, Math.PI * 0.8, Math.PI * 2.1);
      ctx.stroke();
    } else if (type === 'cake') {
      ctx.beginPath();
      ctx.rect(-r * 0.78, r * 0.12, r * 1.56, r * 0.72);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      for (var ki = -1; ki <= 1; ki++) {
        ctx.arc(ki * r * 0.52, r * 0.12, r * 0.26, Math.PI, 0, false);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-r * 0.07, -r * 0.52, r * 0.14, r * 0.4);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.96);
      ctx.quadraticCurveTo(r * 0.17, -r * 0.68, 0, -r * 0.58);
      ctx.quadraticCurveTo(-r * 0.17, -r * 0.68, 0, -r * 0.96);
      ctx.closePath();
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else if (type === 'donut') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      var dSpr = [[0.0, -0.6, 0.0], [0.55, -0.3, 1.55], [0.6, 0.22, 0.3], [0.0, 0.6, 1.55], [-0.55, 0.3, 0.3], [-0.6, -0.25, 1.0]];
      for (var di = 0; di < dSpr.length; di++) {
        var dxs = dSpr[di][0] * r, dys = dSpr[di][1] * r, dda = dSpr[di][2];
        ctx.beginPath();
        ctx.moveTo(dxs - Math.cos(dda) * r * 0.11, dys - Math.sin(dda) * r * 0.11);
        ctx.lineTo(dxs + Math.cos(dda) * r * 0.11, dys + Math.sin(dda) * r * 0.11);
        ctx.stroke();
      }
    } else if (type === 'candy') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, r * 0.02);
      ctx.lineTo(-r * 1.0, -r * 0.42);
      ctx.lineTo(-r * 0.9, r * 0.02);
      ctx.lineTo(-r * 1.0, r * 0.46);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.5, r * 0.02);
      ctx.lineTo(r * 1.0, -r * 0.42);
      ctx.lineTo(r * 0.9, r * 0.02);
      ctx.lineTo(r * 1.0, r * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.02, r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, r * 0.02);
      ctx.lineTo(r * 0.2, r * 0.02);
      ctx.stroke();
    } else if (type === 'tree') {
      ctx.beginPath();
      ctx.rect(-r * 0.15, r * 0.2, r * 0.3, r * 0.78);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.52, r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.42, -r * 0.14, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.42, -r * 0.14, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (type === 'rainbow') {
      var rbR = [0.95, 0.74, 0.53, 0.32];
      for (var rbi = 0; rbi < rbR.length; rbi++) {
        ctx.beginPath();
        ctx.arc(0, r * 0.55, r * rbR[rbi], Math.PI, 0, false);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(-r * 0.9, r * 0.55, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.9, r * 0.55, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (type === 'snowflake') {
      for (var fi = 0; fi < 6; fi++) {
        var fa = fi * Math.PI / 3;
        var fax = Math.cos(fa), fay = Math.sin(fa);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(fax * r * 0.95, fay * r * 0.95);
        ctx.moveTo(fax * r * 0.66, fay * r * 0.66);
        ctx.lineTo(Math.cos(fa + 0.6) * r * 0.86, Math.sin(fa + 0.6) * r * 0.86);
        ctx.moveTo(fax * r * 0.66, fay * r * 0.66);
        ctx.lineTo(Math.cos(fa - 0.6) * r * 0.86, Math.sin(fa - 0.6) * r * 0.86);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else if (type === 'snowman') {
      ctx.beginPath();
      ctx.arc(0, r * 0.42, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.32, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-r * 0.42, -r * 0.78, r * 0.84, r * 0.1);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.rect(-r * 0.27, -r * 1.02, r * 0.54, r * 0.26);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-r * 0.14, -r * 0.4, r * 0.07, 0, Math.PI * 2);
      ctx.moveTo(r * 0.14 + r * 0.07, -r * 0.4);
      ctx.arc(r * 0.14, -r * 0.4, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.36);
      ctx.lineTo(r * 0.3, -r * 0.3);
      ctx.lineTo(0, -r * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, r * 0.15, r * 0.07, 0, Math.PI * 2);
      ctx.moveTo(r * 0.07, r * 0.42);
      ctx.arc(0, r * 0.42, r * 0.07, 0, Math.PI * 2);
      ctx.moveTo(r * 0.07, r * 0.68);
      ctx.arc(0, r * 0.68, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'butterfly') {
      for (var bw = 0; bw < 2; bw++) {
        ctx.save();
        if (bw === 1) ctx.scale(-1, 1);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-r * 0.2, -r * 0.95, -r * 1.05, -r * 0.85, -r * 0.92, -r * 0.22);
        ctx.bezierCurveTo(-r * 0.86, r * 0.12, -r * 0.3, r * 0.1, 0, 0);
        ctx.closePath();
        ctx.fillStyle = '#e6e6e6';
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, r * 0.04);
        ctx.bezierCurveTo(-r * 0.62, r * 0.12, -r * 0.85, r * 0.5, -r * 0.58, r * 0.78);
        ctx.bezierCurveTo(-r * 0.3, r * 0.95, -r * 0.08, r * 0.5, 0, r * 0.04);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.5);
      ctx.lineTo(0, r * 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.5);
      ctx.quadraticCurveTo(-r * 0.12, -r * 0.8, -r * 0.32, -r * 0.92);
      ctx.moveTo(0, -r * 0.5);
      ctx.quadraticCurveTo(r * 0.12, -r * 0.8, r * 0.32, -r * 0.92);
      ctx.stroke();
    } else if (type === 'bee') {
      ctx.beginPath();
      ctx.arc(-r * 0.36, -r * 0.62, r * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.3, -r * 0.68, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(0, r * 0.14);
      ctx.scale(1.12, 0.82);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.restore();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.26, -r * 0.3);
      ctx.lineTo(-r * 0.26, r * 0.56);
      ctx.moveTo(r * 0.1, -r * 0.34);
      ctx.lineTo(r * 0.1, r * 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, -r * 0.36);
      ctx.quadraticCurveTo(-r * 0.46, -r * 0.74, -r * 0.62, -r * 0.8);
      ctx.moveTo(-r * 0.06, -r * 0.38);
      ctx.quadraticCurveTo(-r * 0.1, -r * 0.84, -r * 0.24, -r * 0.94);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.46, r * 0.06, r * 0.075, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else if (type === 'ladybug') {
      ctx.beginPath();
      ctx.arc(0, r * 0.08, r * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.56, r * 0.3, Math.PI, 0, false);
      ctx.closePath();
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.56);
      ctx.lineTo(0, r * 0.8);
      ctx.stroke();
      var lbSpots = [[-0.3, 0.02], [0.3, 0.02], [-0.27, 0.42], [0.27, 0.42], [-0.14, -0.3], [0.14, -0.3]];
      for (var li = 0; li < lbSpots.length; li++) {
        ctx.beginPath();
        ctx.arc(lbSpots[li][0] * r, lbSpots[li][1] * r, r * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'snail') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, r * 0.58);
      ctx.bezierCurveTo(-r * 0.98, r * 0.88, -r * 0.6, r * 0.88, -r * 0.4, r * 0.84);
      ctx.lineTo(r * 0.56, r * 0.84);
      ctx.bezierCurveTo(r * 0.86, r * 0.84, r * 0.9, r * 0.52, r * 0.72, r * 0.46);
      ctx.bezierCurveTo(r * 0.3, r * 0.56, -r * 0.1, r * 0.66, -r * 0.44, r * 0.5);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, r * 0.46);
      ctx.quadraticCurveTo(-r * 0.9, r * 0.2, -r * 0.86, r * 0.02);
      ctx.moveTo(-r * 0.6, r * 0.46);
      ctx.quadraticCurveTo(-r * 0.64, r * 0.16, -r * 0.6, r * 0.02);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.86, -r * 0.02, r * 0.07, 0, Math.PI * 2);
      ctx.moveTo(-r * 0.6 + r * 0.07, r * 0.02);
      ctx.arc(-r * 0.6, r * 0.02, r * 0.07, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.12, r * 0.04, r * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.12, r * 0.04, r * 0.36, 0.4, Math.PI * 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.12, r * 0.04, r * 0.15, Math.PI * 1.2, Math.PI * 2.6);
      ctx.stroke();
    } else if (type === 'turtle') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, r * 0.2);
      ctx.lineTo(-r * 1.05, r * 0.32);
      ctx.lineTo(-r * 0.76, r * 0.42);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.48, r * 0.3, r * 0.2, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.38, r * 0.3, r * 0.2, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.88, r * 0.08, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.94, r * 0.02, r * 0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, r * 0.14, r * 0.78, Math.PI, 0, false);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.14, r * 0.5, Math.PI, 0, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, r * 0.14);
      ctx.lineTo(-r * 0.35, -r * 0.21);
      ctx.moveTo(0, r * 0.14);
      ctx.lineTo(r * 0.35, -r * 0.21);
      ctx.stroke();
    } else if (type === 'rabbit') {
      for (var er = 0; er < 2; er++) {
        ctx.save();
        if (er === 1) ctx.scale(-1, 1);
        ctx.beginPath();
        ctx.moveTo(-r * 0.56, -r * 0.22);
        ctx.bezierCurveTo(-r * 0.9, -r * 1.28, -r * 0.24, -r * 1.3, -r * 0.18, -r * 0.34);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, r * 0.22, r * 0.62, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.24, r * 0.1, r * 0.075, 0, Math.PI * 2);
      ctx.moveTo(r * 0.24 + r * 0.075, r * 0.1);
      ctx.arc(r * 0.24, r * 0.1, r * 0.075, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, r * 0.3, r * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, r * 0.42);
      ctx.quadraticCurveTo(-r * 0.16, r * 0.52, -r * 0.26, r * 0.46);
      ctx.moveTo(r * 0.1, r * 0.42);
      ctx.quadraticCurveTo(r * 0.16, r * 0.52, r * 0.26, r * 0.46);
      ctx.stroke();
    } else if (type === 'bear') {
      ctx.beginPath();
      ctx.arc(-r * 0.56, -r * 0.5, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.56, -r * 0.5, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.08, r * 0.76, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.32, r * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.08, r * 0.08, 0, Math.PI * 2);
      ctx.moveTo(r * 0.3 + r * 0.08, -r * 0.08);
      ctx.arc(r * 0.3, -r * 0.08, r * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, r * 0.22, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'cat') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.18);
      ctx.lineTo(-r * 0.66, -r * 0.98);
      ctx.lineTo(-r * 0.18, -r * 0.58);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.72, -r * 0.18);
      ctx.lineTo(r * 0.66, -r * 0.98);
      ctx.lineTo(r * 0.18, -r * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.76, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.3, r * 0.0, r * 0.08, 0, Math.PI * 2);
      ctx.moveTo(r * 0.3 + r * 0.08, 0);
      ctx.arc(r * 0.3, 0, r * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.09, r * 0.2);
      ctx.lineTo(r * 0.09, r * 0.2);
      ctx.lineTo(0, r * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.38, r * 0.34);
      ctx.lineTo(-r * 0.9, r * 0.24);
      ctx.moveTo(-r * 0.38, r * 0.42);
      ctx.lineTo(-r * 0.88, r * 0.5);
      ctx.moveTo(r * 0.38, r * 0.34);
      ctx.lineTo(r * 0.9, r * 0.24);
      ctx.moveTo(r * 0.38, r * 0.42);
      ctx.lineTo(r * 0.88, r * 0.5);
      ctx.stroke();
    } else if (type === 'chick') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, r * 0.6);
      ctx.lineTo(-r * 0.22, r * 0.96);
      ctx.lineTo(-r * 0.36, r * 1.0);
      ctx.moveTo(-r * 0.22, r * 0.96);
      ctx.lineTo(-r * 0.08, r * 1.0);
      ctx.moveTo(r * 0.22, r * 0.6);
      ctx.lineTo(r * 0.22, r * 0.96);
      ctx.lineTo(r * 0.08, r * 1.0);
      ctx.moveTo(r * 0.22, r * 0.96);
      ctx.lineTo(r * 0.36, r * 1.0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.68, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.06, -r * 0.56);
      ctx.quadraticCurveTo(-r * 0.16, -r * 0.84, -r * 0.28, -r * 0.92);
      ctx.moveTo(r * 0.06, -r * 0.56);
      ctx.quadraticCurveTo(r * 0.16, -r * 0.84, r * 0.28, -r * 0.92);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.02, r * 0.075, 0, Math.PI * 2);
      ctx.moveTo(r * 0.24 + r * 0.075, -r * 0.02);
      ctx.arc(r * 0.24, -r * 0.02, r * 0.075, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.13, r * 0.16);
      ctx.lineTo(r * 0.13, r * 0.16);
      ctx.lineTo(0, r * 0.36);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'bird') {
      ctx.beginPath();
      ctx.moveTo(r * 0.36, r * 0.12);
      ctx.lineTo(r * 0.98, -r * 0.18);
      ctx.lineTo(r * 0.86, r * 0.3);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 0.54, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.32, r * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, -r * 0.44);
      ctx.lineTo(-r * 0.99, -r * 0.3);
      ctx.lineTo(-r * 0.58, -r * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.42, -r * 0.38, r * 0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0.02 * r, r * 0.16, r * 0.26, Math.PI * 0.75, Math.PI * 1.85);
      ctx.stroke();
    } else if (type === 'penguin') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, r * 0.92);
      ctx.lineTo(-r * 0.62, r * 1.02);
      ctx.lineTo(-r * 0.16, r * 1.0);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.42, r * 0.92);
      ctx.lineTo(r * 0.62, r * 1.02);
      ctx.lineTo(r * 0.16, r * 1.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.scale(0.68, 0.88);
      ctx.beginPath();
      ctx.arc(0, 0.06, r, 0, Math.PI * 2);
      ctx.restore();
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.save();
      ctx.scale(0.44, 0.6);
      ctx.beginPath();
      ctx.arc(0, 0.3, r, 0, Math.PI * 2);
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.36, r * 0.12, 0, Math.PI * 2);
      ctx.moveTo(r * 0.24 + r * 0.12, -r * 0.36);
      ctx.arc(r * 0.24, -r * 0.36, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.34, r * 0.05, 0, Math.PI * 2);
      ctx.moveTo(r * 0.22 + r * 0.05, -r * 0.34);
      ctx.arc(r * 0.22, -r * 0.34, r * 0.05, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.11, -r * 0.22);
      ctx.lineTo(r * 0.11, -r * 0.22);
      ctx.lineTo(0, -r * 0.02);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'crown') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, r * 0.48);
      ctx.lineTo(-r * 0.95, -r * 0.42);
      ctx.lineTo(-r * 0.42, r * 0.04);
      ctx.lineTo(0, -r * 0.68);
      ctx.lineTo(r * 0.42, r * 0.04);
      ctx.lineTo(r * 0.95, -r * 0.42);
      ctx.lineTo(r * 0.82, r * 0.48);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, r * 0.26);
      ctx.lineTo(r * 0.78, r * 0.26);
      ctx.stroke();
      var cj = [[-0.42, 0.37], [0, 0.37], [0.42, 0.37]];
      ctx.fillStyle = '#000000';
      for (var cji = 0; cji < cj.length; cji++) {
        ctx.beginPath();
        ctx.arc(cj[cji][0] * r, cj[cji][1] * r, r * 0.075, 0, Math.PI * 2);
        ctx.fill();
      }
      var ctips = [[0, -0.72], [-0.95, -0.48], [0.95, -0.48]];
      for (var cti = 0; cti < ctips.length; cti++) {
        ctx.beginPath();
        ctx.arc(ctips[cti][0] * r, ctips[cti][1] * r, r * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.9);
      ctx.lineTo(-r * 0.86, -r * 0.16);
      ctx.lineTo(-r * 0.5, -r * 0.66);
      ctx.lineTo(r * 0.5, -r * 0.66);
      ctx.lineTo(r * 0.86, -r * 0.16);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.86, -r * 0.16);
      ctx.lineTo(r * 0.86, -r * 0.16);
      ctx.moveTo(-r * 0.5, -r * 0.66);
      ctx.lineTo(-r * 0.26, -r * 0.16);
      ctx.lineTo(0, r * 0.9);
      ctx.moveTo(r * 0.5, -r * 0.66);
      ctx.lineTo(r * 0.26, -r * 0.16);
      ctx.lineTo(0, r * 0.9);
      ctx.stroke();
    } else if (type === 'bell') {
      ctx.beginPath();
      ctx.arc(0, -r * 0.84, r * 0.13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.48);
      ctx.quadraticCurveTo(-r * 0.72, r * 0.02, -r * 0.52, -r * 0.22);
      ctx.quadraticCurveTo(-r * 0.44, -r * 0.72, 0, -r * 0.72);
      ctx.quadraticCurveTo(r * 0.44, -r * 0.72, r * 0.52, -r * 0.22);
      ctx.quadraticCurveTo(r * 0.72, r * 0.02, r * 0.72, r * 0.48);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.86, r * 0.48);
      ctx.lineTo(r * 0.86, r * 0.48);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.69, r * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else if (type === 'gift') {
      ctx.beginPath();
      ctx.rect(-r * 0.78, -r * 0.08, r * 1.56, r * 0.92);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-r * 0.9, -r * 0.44, r * 1.8, r * 0.36);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.44);
      ctx.lineTo(0, r * 0.84);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.27, -r * 0.64, r * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.27, -r * 0.64, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (type === 'umbrella') {
      ctx.beginPath();
      ctx.arc(0, r * 0.02, r * 0.88, Math.PI, 0, false);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.86);
      ctx.lineTo(0, r * 0.02);
      ctx.moveTo(0, -r * 0.86);
      ctx.quadraticCurveTo(-r * 0.3, -r * 0.42, -r * 0.56, r * 0.02);
      ctx.moveTo(0, -r * 0.86);
      ctx.quadraticCurveTo(r * 0.3, -r * 0.42, r * 0.56, r * 0.02);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, r * 0.02);
      ctx.lineTo(0, r * 0.8);
      ctx.quadraticCurveTo(0, r * 1.02, r * 0.2, r * 1.02);
      ctx.quadraticCurveTo(r * 0.4, r * 1.02, r * 0.4, r * 0.8);
      ctx.stroke();
    } else if (type === 'rocket') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, r * 0.55);
      ctx.quadraticCurveTo(0, r * 1.12, r * 0.22, r * 0.55);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.28, r * 0.12);
      ctx.lineTo(-r * 0.7, r * 0.62);
      ctx.lineTo(-r * 0.28, r * 0.54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.28, r * 0.12);
      ctx.lineTo(r * 0.7, r * 0.62);
      ctx.lineTo(r * 0.28, r * 0.54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.95);
      ctx.bezierCurveTo(r * 0.42, -r * 0.62, r * 0.42, r * 0.18, r * 0.3, r * 0.55);
      ctx.lineTo(-r * 0.3, r * 0.55);
      ctx.bezierCurveTo(-r * 0.42, r * 0.18, -r * 0.42, -r * 0.62, 0, -r * 0.95);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.12, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'plane') {
      ctx.beginPath();
      ctx.moveTo(r * 0.95, 0);
      ctx.lineTo(-r * 0.95, -r * 0.62);
      ctx.lineTo(-r * 0.4, 0);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.95, 0);
      ctx.lineTo(-r * 0.4, 0);
      ctx.lineTo(-r * 0.95, r * 0.62);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'car') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, r * 0.36);
      ctx.lineTo(-r * 0.9, r * 0.02);
      ctx.quadraticCurveTo(-r * 0.86, -r * 0.12, -r * 0.6, -r * 0.15);
      ctx.lineTo(-r * 0.42, -r * 0.5);
      ctx.quadraticCurveTo(-r * 0.36, -r * 0.58, -r * 0.2, -r * 0.58);
      ctx.lineTo(r * 0.25, -r * 0.58);
      ctx.quadraticCurveTo(r * 0.4, -r * 0.56, r * 0.5, -r * 0.42);
      ctx.lineTo(r * 0.68, -r * 0.15);
      ctx.quadraticCurveTo(r * 0.9, -r * 0.12, r * 0.9, r * 0.05);
      ctx.lineTo(r * 0.9, r * 0.36);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-r * 0.32, -r * 0.44, r * 0.28, r * 0.24);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(r * 0.04, -r * 0.44, r * 0.3, r * 0.24);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.52, r * 0.4, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.52, r * 0.4, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.52, r * 0.4, r * 0.07, 0, Math.PI * 2);
      ctx.moveTo(r * 0.52 + r * 0.07, r * 0.4);
      ctx.arc(r * 0.52, r * 0.4, r * 0.07, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else if (type === 'boat') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.86);
      ctx.lineTo(0, r * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.06, -r * 0.8);
      ctx.lineTo(r * 0.64, -r * 0.02);
      ctx.lineTo(r * 0.06, -r * 0.02);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.06, -r * 0.58);
      ctx.lineTo(-r * 0.06, -r * 0.02);
      ctx.lineTo(-r * 0.56, -r * 0.02);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, r * 0.1);
      ctx.lineTo(r * 0.95, r * 0.1);
      ctx.lineTo(r * 0.64, r * 0.56);
      ctx.lineTo(-r * 0.64, r * 0.56);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
    } else if (type === 'note') {
      ctx.beginPath();
      ctx.arc(-r * 0.42, r * 0.5, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.34, r * 0.36, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.24, r * 0.46);
      ctx.lineTo(-r * 0.24, -r * 0.42);
      ctx.moveTo(r * 0.52, r * 0.32);
      ctx.lineTo(r * 0.52, -r * 0.56);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.24, -r * 0.5);
      ctx.lineTo(r * 0.52, -r * 0.64);
      ctx.lineTo(r * 0.52, -r * 0.42);
      ctx.lineTo(-r * 0.24, -r * 0.28);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'kite') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.lineTo(r * 0.62, 0);
      ctx.lineTo(0, r * 0.68);
      ctx.lineTo(-r * 0.62, 0);
      ctx.closePath();
      ctx.fillStyle = '#e6e6e6';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.lineTo(0, r * 0.68);
      ctx.moveTo(-r * 0.62, 0);
      ctx.lineTo(r * 0.62, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, r * 0.68);
      ctx.quadraticCurveTo(r * 0.3, r * 0.88, r * 0.06, r * 1.04);
      ctx.quadraticCurveTo(-r * 0.12, r * 1.18, r * 0.12, r * 1.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.03, r * 0.99);
      ctx.lineTo(r * 0.22, r * 1.05);
      ctx.lineTo(r * 0.04, r * 1.13);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(0, r * 0.22, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      var toes = [[-0.55, -0.25], [-0.2, -0.55], [0.2, -0.55], [0.55, -0.25]];
      for (var t = 0; t < toes.length; t++) {
        ctx.beginPath();
        ctx.arc(toes[t][0] * r, toes[t][1] * r, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function redrawMagicCanvas() {
    var cv = d.getElementById('magic-canvas');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cv.width, cv.height);

    if (state.stamps.length === 0) {
      ctx.fillStyle = '#666666';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('小手点一点这里，变出魔法图案！', cv.width / 2, cv.height / 2);
      return;
    }

    for (var i = 0; i < state.stamps.length; i++) {
      var st = state.stamps[i];
      drawStampShape(ctx, st.type, st.x, st.y, st.r);
    }
  }

  function bindMagicCanvas() {
    var cv = d.getElementById('magic-canvas');
    if (!cv) return;
    redrawMagicCanvas();

    var lastStampAt = 0;
    function onPoint(clientX, clientY) {
      var now = (new Date()).getTime();
      if (now - lastStampAt < 180) return;
      lastStampAt = now;

      var rect = cv.getBoundingClientRect();
      var sx = cv.width / (rect.width || 1);
      var sy = cv.height / (rect.height || 1);
      var x = (clientX - rect.left) * sx;
      var y = (clientY - rect.top) * sy;

      var t;
      if (state.stampType === 'rand') {
        var ri = Math.floor(Math.random() * STAMP_RAND_TYPES.length);
        t = STAMP_RAND_TYPES[ri];
        if (t === state.lastRandStamp && STAMP_RAND_TYPES.length > 1) {
          /* 连点两次不出现同一个，每次都有新鲜感 */
          t = STAMP_RAND_TYPES[(ri + 1 + Math.floor(Math.random() * (STAMP_RAND_TYPES.length - 1))) % STAMP_RAND_TYPES.length];
        }
        state.lastRandStamp = t;
      } else {
        t = state.stampType;
      }
      var r = 28 + Math.floor(Math.random() * 14);

      var wasEmpty = state.stamps.length === 0;
      state.stamps.push({ type: t, x: x, y: y, r: r });

      if (wasEmpty) {
        redrawMagicCanvas();
      } else if (cv.getContext) {
        drawStampShape(cv.getContext('2d'), t, x, y, r);
      }

      var cntEl = d.getElementById('stamp-count');
      if (cntEl) {
        cntEl.innerHTML = '已经变出 ' + state.stamps.length + ' 个小魔法！（随便戳屏幕哪里都可以）';
      }
    }

    cv.ontouchstart = function (e) {
      if (e && e.touches && e.touches.length) {
        e.preventDefault();
        onPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    cv.onclick = function (e) {
      e = e || w.event;
      onPoint(e.clientX, e.clientY);
    };
  }

  /* ---------------- 20. 它在哪里（方位） ---------------- */
  function renderWhere() {
    var t = state.whereTarget;
    if (!t) return '';
    var html = renderTopBar('它在哪里', '仔细看看，它在上面、下面、里面还是外面？', false);
    html += renderStars(state.whereStars, 5);
    html += '<div class="where-card">' +
      '<img class="where-img" src="img/' + t.img + '.png" alt="">' +
    '</div>';
    html += '<div class="bubble where-ask">' + esc(state.whereMsg || ('看一看：' + t.who + '在哪里呀？')) + '</div>';
    html += '<table class="where-grid">';
    for (var i = 0; i < DATA.WHERE_POS.length; i++) {
      if (i % 2 === 0) html += '<tr>';
      var p = DATA.WHERE_POS[i];
      var cls = 'where-opt';
      var star = '';
      if (state.whereSolved && p.id === t.pos) { cls += ' where-opt-win'; star = ' ★'; }
      else if (state.whereWrongIds[p.id]) { cls += ' where-opt-dim'; }
      html += '<td class="' + cls + '" data-act="where-pick" data-arg="' + p.id + '">' + esc(p.name) + star + '</td>';
      if (i % 2 === 1) html += '</tr>';
    }
    html += '</table>';
    html += '<div class="parent-tip">亲子玩法：' + esc(t.tip) + '</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="where-next">' + (state.whereSolved ? '下一题 →' : '换一题') + '</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 21. 先做什么（生活步骤） ---------------- */
  function renderSteps() {
    var seq = getStepsSeq(state.stepsId);
    var items = seq.items;
    var idx = state.stepsIdx;
    if (idx < 0) idx = 0;
    if (idx > items.length - 1) idx = items.length - 1;
    var cur = items[idx];
    var done = idx === items.length - 1;
    var html = renderTopBar('先做什么', '按顺序想一想：接下来该做什么呀？', false);
    html += renderStars(state.stepsStars, 5);

    html += '<div class="steps-card">' +
      '<div class="steps-count">' + esc(seq.name) + ' · 第 ' + (idx + 1) + ' / ' + items.length + ' 步</div>' +
      '<img class="steps-img" src="img/' + cur.img + '.png" alt="">' +
      '<div class="steps-label">' + esc(cur.label) + '</div>' +
    '</div>';

    if (done) {
      html += '<div class="bubble bubble-dark">' + esc(seq.finish) + '</div>';
      html += '<div class="parent-tip">亲子玩法：' + esc(cur.tip) + '</div>';
      html += '<table class="action-row"><tr>' +
        '<td><div class="btn-big btn-big-dark" data-act="steps-next">换一组 →</div></td>' +
      '</tr></table>';
      return html;
    }

    html += '<div class="bubble">' + esc(state.stepsMsg || ('这一步是【' + cur.label + '】，接下来该做什么呀？')) + '</div>';
    html += '<table class="steps-opts"><tr>';
    for (var i = 0; i < state.stepsOptions.length; i++) {
      var op = state.stepsOptions[i];
      var cls = 'steps-opt';
      if (state.stepsWrongIds[op.idx]) cls += ' steps-opt-dim';
      if (state.stepsSolvedIdx === op.idx) cls += ' steps-opt-win';
      html += '<td class="' + cls + '" data-act="steps-pick" data-arg="' + op.idx + '">' +
        '<img src="img/' + op.img + '.png" alt="">' +
        '<div class="steps-opt-label">' + esc(op.label) + '</div>' +
      '</td>';
    }
    html += '</tr></table>';
    html += '<div class="parent-tip">亲子玩法：' + esc(cur.tip) + '</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big btn-big-dark" data-act="steps-next">换一组</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 22. 跟着做（动作模仿） ---------------- */
  function renderMove() {
    var total = DATA.MOVES.length;
    state.moveIdx = ((state.moveIdx % total) + total) % total;
    var m = DATA.MOVES[state.moveIdx];
    var html = renderTopBar('跟着做', '爸爸妈妈带着宝宝一起做动作', false);
    html += '<div class="move-meta">动作模仿 · 第 ' + (state.moveIdx + 1) + ' / ' + total + ' 个</div>';
    html += '<div class="move-card">' +
      '<img class="move-img" src="img/' + m.img + '.png" alt="">' +
    '</div>';
    html += '<div class="move-name">' + esc(m.name) + '</div>';
    html += '<div class="move-sub">' + esc(m.sub) + '</div>';
    html += '<div class="parent-tip">亲子玩法：' + esc(m.tip) + '</div>';
    html += '<table class="action-row"><tr>' +
      '<td><div class="btn-big" data-act="move-prev">← 上一个</div></td>' +
      '<td><div class="btn-big btn-big-dark" data-act="move-next">下一个 →</div></td>' +
    '</tr></table>';
    return html;
  }

  /* ---------------- 主渲染入口 ---------------- */
  function render() {
    if (state.page !== 'jump') {
      state.jumpSeq += 1;
      state.jumpToken += 1;
      state.jumpAnimating = false;
      state.jumpAir = false;
      if (jumpBoost) setJumpBoost(false);
    }
    var html = '';
    if (state.page === 'home') html = renderHome();
    else if (state.page === 'eggs') html = renderEggs();
    else if (state.page === 'tasks') html = renderTasks();
    else if (state.page === 'cards') html = renderCards();
    else if (state.page === 'find') html = renderFind();
    else if (state.page === 'vehicles') html = renderVehicles();
    else if (state.page === 'stamps') html = renderStamps();
    else if (state.page === 'parents') html = renderParents();
    else if (state.page === 'jump') html = renderJump();
    else if (state.page === 'count') html = renderCount();
    else if (state.page === 'shadow') html = renderShadow();
    else if (state.page === 'same') html = renderSame();
    else if (state.page === 'memory') html = renderMemory();
    else if (state.page === 'compare') html = renderCompare();
    else if (state.page === 'pattern') html = renderPattern();
    else if (state.page === 'habitat') html = renderHabitat();
    else if (state.page === 'deck') html = renderDeck();
    else if (state.page === 'feed') html = renderFeed();
    else if (state.page === 'cause') html = renderCause();
    else if (state.page === 'story') html = renderStory();
    else if (state.page === 'story_act') html = renderStoryAct();
    else if (state.page === 'two_step') html = renderTwoStep();
    else if (state.page === 'feel') html = renderFeel();
    else if (state.page === 'pretend') html = renderPretend();
    else if (state.page === 'odd') html = renderOdd();
    else if (state.page === 'where') html = renderWhere();
    else if (state.page === 'steps') html = renderSteps();
    else if (state.page === 'move') html = renderMove();

    appEl.innerHTML = html;
    if (state.page === 'stamps') {
      bindMagicCanvas();
    }
    /* 单屏页面：把“上一张/下一张、换一题”等操作栏固定到屏幕底部，主图可以放得更大 */
    var fixedPages = {
      eggs: 1, tasks: 1, cards: 1, find: 1, vehicles: 1, stamps: 1, count: 1, shadow: 1,
      same: 1, memory: 1, compare: 1, pattern: 1, habitat: 1, deck: 1,
      feed: 1, cause: 1, story: 1, story_act: 1, two_step: 1, feel: 1, pretend: 1,
      odd: 1, where: 1, steps: 1, move: 1
    };
    if (appEl.setAttribute) {
      var clsName = fixedPages[state.page] ? 'has-bottom-bar' : '';
      if (state.page === 'story' && state.storyQuizOpen) clsName += ' story-quiz-open';
      appEl.className = clsName;
    }
  }

  /* ---------------- 动作处理 ---------------- */
  function handleAction(act, arg) {
    if (act === 'flash') {
      flashScreen();
      return;
    }

    if (act === 'go') {
      state.page = arg;
      if (arg === 'eggs' && state.eggs.length === 0) initEggs();
      if (arg === 'tasks' && state.taskOrder.length === 0) initTasks(true);
      if (arg === 'find' && !state.findTarget) nextFindRound(true);
      if (arg === 'jump') {
        state.jumpWord = '';
        state.jumpAir = false;
        state.jumpAnimating = false;
        state.jumpToken += 1;
        state.jumpSeq += 1;
      }
      if (arg === 'count' && !state.countItem) nextCountRound(true);
      if (arg === 'shadow' && !state.shadowTarget) nextShadowRound(true);
      if (arg === 'same' && !state.sameTarget) nextSameRound(true);
      if (arg === 'memory' && state.memItems.length === 0) nextMemoryRound(true);
      if (arg === 'compare' && !state.cmpData) nextCompareRound(true);
      if (arg === 'pattern' && state.patSeq.length === 0) nextPatternRound(true);
      if (arg === 'habitat' && !state.habTarget) nextHabitatRound(true);
      if (arg === 'feed' && !state.feedTarget) nextFeedRound(true);
      if (arg === 'cause' && !state.causeId) setCause('garden', true);
      if (arg === 'story' && state.storyIdx >= getStory(state.storyId).items.length) state.storyIdx = 0;
      if (arg === 'odd' && state.oddItems.length === 0) nextOddRound(true);
      if (arg === 'where' && !state.whereTarget) nextWhereRound(true);
      if (arg === 'steps' && !state.stepsId) nextStepsRound();
      if (arg === 'move') state.moveIdx = 0;
      if (arg === 'story') {
        state.storyQuizOpen = false;
        state.storyQuizState = 'idle';
      }
      if (arg === 'story_act') initStoryAct();
      if (arg === 'two_step' && !state.twoStepData) nextTwoStepRound();
      if (arg === 'feel') state.feelMsg = '';
      if (arg === 'pretend' && !state.pretendData) nextPretendRound();
      render();
      try { w.scrollTo(0, 0); } catch (e) {}
      return;
    }

    /* 1. 孵动物蛋 */
    if (act === 'tap-egg') {
      var idx = parseInt(arg, 10);
      var cell = state.eggs[idx];
      if (!cell) return;
      if (cell.stage === 0) {
        cell.stage = 1;
        state.eggMsg = cell.animal.clue;
      } else if (cell.stage === 1) {
        cell.stage = 2;
        addGlobalStar();
        state.eggMsg = cell.animal.name + '出来啦！' + cell.animal.cry + '（' + cell.animal.tip + '）';
      } else {
        state.eggMsg = cell.animal.cry + '（' + cell.animal.tip + '）';
      }
      render();
      return;
    }
    if (act === 'reset-eggs') {
      initEggs();
      render();
      return;
    }

    /* 2. 亲子任务卡 */
    if (act === 'task-filter') {
      state.taskFilter = arg;
      initTasks(false);
      state.taskDoneRound = false;
      render();
      return;
    }
    if (act === 'task-skip') {
      state.taskIdx = (state.taskIdx + 1) % state.taskOrder.length;
      render();
      return;
    }
    if (act === 'task-done') {
      addGlobalStar();
      state.taskStars += 1;
      if (state.taskStars >= 6) {
        state.taskDoneRound = true;
      } else {
        state.taskIdx = (state.taskIdx + 1) % state.taskOrder.length;
      }
      render();
      return;
    }
    if (act === 'task-restart') {
      initTasks(true);
      render();
      return;
    }

    /* 3. 认一认 */
    if (act === 'card-cat') {
      state.cardCat = arg;
      state.cardIdx = 0;
      state.cardShowSound = false;
      render();
      return;
    }
    if (act === 'card-tap') {
      state.cardShowSound = !state.cardShowSound;
      render();
      return;
    }
    if (act === 'card-prev') {
      var listP = DATA.FLASHCARDS[state.cardCat];
      state.cardIdx = (state.cardIdx - 1 + listP.length) % listP.length;
      state.cardShowSound = false;
      render();
      return;
    }
    if (act === 'card-next') {
      var listN = DATA.FLASHCARDS[state.cardCat];
      state.cardIdx = (state.cardIdx + 1) % listN.length;
      state.cardShowSound = false;
      render();
      return;
    }

    /* 4. 找谁呀 */
    if (act === 'find-cat') {
      state.findCat = arg;
      nextFindRound(false);
      render();
      return;
    }
    if (act === 'find-pick') {
      if (state.findSolved) {
        nextFindRound(false);
        render();
        return;
      }
      if (arg === state.findTarget.id) {
        state.findSolved = true;
        addGlobalStar();
        state.findStars += 1;
        if (state.findStars > 5) state.findStars = 1;
        state.findMsg = '太棒啦！找到【' + state.findTarget.name + '】啦！' + state.findTarget.sound;
      } else {
        var wrongObj = null;
        for (var i = 0; i < state.findOptions.length; i++) {
          if (state.findOptions[i].id === arg) wrongObj = state.findOptions[i];
        }
        state.findWrongIds[arg] = true;
        state.findMsg = '这是【' + (wrongObj ? wrongObj.name : '') + '】呀～我们再找找【' + state.findTarget.name + '】！';
      }
      render();
      return;
    }
    if (act === 'find-next') {
      nextFindRound(false);
      render();
      return;
    }
    if (act === 'find-mode') {
      state.findChoices = state.findChoices === 2 ? 3 : 2;
      nextFindRound(false);
      render();
      return;
    }

    /* 5. 嘀嘀出发 */
    if (act === 'veh-pick') {
      state.vehIdx = parseInt(arg, 10) || 0;
      state.vehPos = 0;
      state.vehBanner = DATA.VEHICLES[state.vehIdx].name + '准备好啦！点“往前开”出发！';
      render();
      return;
    }
    if (act === 'veh-horn') {
      state.vehBanner = DATA.VEHICLES[state.vehIdx].horn;
      render();
      return;
    }
    if (act === 'veh-go') {
      var v = DATA.VEHICLES[state.vehIdx];
      if (state.vehPos >= 3) {
        state.vehPos = 0;
        state.vehBanner = v.name + '回到起点，再来一次！';
      } else {
        state.vehPos += 1;
        if (state.vehPos >= 3) {
          addGlobalStar();
          state.vehBanner = '★ ' + v.win;
        } else {
          state.vehBanner = v.move;
        }
      }
      render();
      return;
    }

    /* 6. 变魔法 */
    if (act === 'stamp-tool') {
      state.stampType = arg;
      render();
      return;
    }
    if (act === 'stamp-clear') {
      state.stamps = [];
      render();
      flashScreen();
      return;
    }

    /* 7. 小熊跳跳 */
    if (act === 'jump-pick') {
      state.jumpToken += 1;
      state.jumpSeq += 1;
      state.jumpAnimating = false;
      state.jumpAir = false;
      state.jumpIdx = parseInt(arg, 10) || 0;
      state.jumpWord = '';
      render();
      return;
    }
    if (act === 'jump-go') {
      playJump();
      return;
    }

    /* 8. 数一数 */
    if (act === 'count-range') {
      state.countMax = parseInt(arg, 10) || 3;
      nextCountRound(false);
      render();
      return;
    }
    if (act === 'count-tap') {
      if (state.countDone) return;
      var ci = parseInt(arg, 10);
      if (isNaN(ci) || ci < 0 || ci >= state.countN) return;
      if (state.countTapped[ci]) return;
      var counted = 0;
      for (var ct = 0; ct < state.countTapped.length; ct++) {
        if (state.countTapped[ct]) counted++;
      }
      state.countTapped[ci] = counted + 1;
      if (counted + 1 >= state.countN) {
        state.countDone = true;
        addGlobalStar();
        state.countStars += 1;
        if (state.countStars > 5) state.countStars = 1;
      }
      render();
      return;
    }
    if (act === 'count-next') {
      nextCountRound(false);
      render();
      return;
    }

    /* 9. 找影子 */
    if (act === 'shadow-pick') {
      if (state.shadowSolved) {
        nextShadowRound(false);
        render();
        return;
      }
      if (arg === state.shadowTarget.id) {
        state.shadowSolved = true;
        addGlobalStar();
        state.shadowStars += 1;
        if (state.shadowStars > 5) state.shadowStars = 1;
        state.shadowMsg = '找到啦！这就是【' + state.shadowTarget.name + '】的影子！★';
      } else {
        var swrong = null;
        for (var si = 0; si < state.shadowOptions.length; si++) {
          if (state.shadowOptions[si].id === arg) swrong = state.shadowOptions[si];
        }
        state.shadowWrongIds[arg] = true;
        state.shadowMsg = '这个是【' + (swrong ? swrong.name : '') + '】的影子呀～再找找【' + state.shadowTarget.name + '】！';
      }
      render();
      return;
    }
    if (act === 'shadow-next') {
      nextShadowRound(false);
      render();
      return;
    }
    if (act === 'shadow-mode') {
      state.shadowChoices = state.shadowChoices === 2 ? 3 : 2;
      nextShadowRound(false);
      render();
      return;
    }

    /* 10. 找一样 */
    if (act === 'same-pick') {
      if (state.sameSolved) {
        nextSameRound(false);
        render();
        return;
      }
      if (arg === state.sameTarget.id) {
        state.sameSolved = true;
        addGlobalStar();
        state.sameStars += 1;
        if (state.sameStars > 5) state.sameStars = 1;
        state.sameMsg = '找到啦！这一张和上面一模一样！★';
      } else {
        var sname = '';
        for (var sa = 0; sa < state.sameOptions.length; sa++) {
          if (state.sameOptions[sa].id === arg) sname = state.sameOptions[sa].name;
        }
        state.sameWrongIds[arg] = true;
        state.sameMsg = '这是【' + sname + '】呀～再找找和上面一样的！';
      }
      render();
      return;
    }
    if (act === 'same-next') {
      nextSameRound(false);
      render();
      return;
    }
    if (act === 'same-mode') {
      state.sameChoices = state.sameChoices === 2 ? 3 : 2;
      nextSameRound(false);
      render();
      return;
    }

    /* 11. 什么不见了 */
    if (act === 'mem-hide') {
      state.memPhase = 'ask';
      state.memMsg = '哪一样不见了？点一点它！';
      render();
      return;
    }
    if (act === 'mem-pick') {
      if (state.memSolved) return;
      var missing0 = state.memItems[state.memMissingIdx];
      if (arg === missing0.id) {
        state.memSolved = true;
        addGlobalStar();
        state.memStars += 1;
        if (state.memStars > 5) state.memStars = 1;
        state.memMsg = '想起来啦！不见的是【' + missing0.name + '】★';
      } else {
        var mname = '';
        for (var ma = 0; ma < state.memOptions.length; ma++) {
          if (state.memOptions[ma].id === arg) mname = state.memOptions[ma].name;
        }
        state.memWrongIds[arg] = true;
        state.memMsg = '【' + mname + '】还在呀，再想一想，谁不见了？';
      }
      render();
      return;
    }
    if (act === 'mem-next') {
      nextMemoryRound(false);
      render();
      return;
    }

    /* 12. 比一比 */
    if (act === 'cmp-mode') {
      state.cmpMode = arg === 'many' ? 'many' : 'size';
      nextCompareRound(false);
      render();
      return;
    }
    if (act === 'cmp-pick') {
      if (!state.cmpData) return;
      if (state.cmpSolved) {
        nextCompareRound(false);
        render();
        return;
      }
      if (arg === state.cmpData.correct) {
        state.cmpSolved = true;
        addGlobalStar();
        state.cmpStars += 1;
        if (state.cmpStars > 5) state.cmpStars = 1;
        if (state.cmpData.mode === 'many') {
          var lc = state.cmpData.leftCount;
          var rc = state.cmpData.rightCount;
          state.cmpMsg = '答对啦！★ 左边 ' + lc + ' 个，右边 ' + rc + ' 个，' + (lc > rc ? '左边多！' : '右边多！');
        } else {
          state.cmpMsg = '答对啦！★ 宝宝的眼力真好！';
        }
      } else {
        var askTxt = state.cmpData.ask || '';
        var wordTxt = askTxt.indexOf('大') >= 0 ? '大' : (askTxt.indexOf('小') >= 0 ? '小' : (askTxt.indexOf('多') >= 0 ? '多' : '少'));
        state.cmpMsg = '再仔细比一比，看看哪边' + wordTxt + '呀？';
      }
      render();
      return;
    }
    if (act === 'cmp-next') {
      nextCompareRound(false);
      render();
      return;
    }

    /* 13. 找规律 */
    if (act === 'pat-pick') {
      if (state.patSolved) {
        nextPatternRound(false);
        render();
        return;
      }
      if (arg === state.patAnswerId) {
        state.patSolved = true;
        addGlobalStar();
        state.patStars += 1;
        if (state.patStars > 5) state.patStars = 1;
        state.patMsg = '答对啦！接下来是【' + state.patAnswerObj.name + '】！★';
      } else {
        var pname = '';
        for (var pa = 0; pa < state.patOptions.length; pa++) {
          if (state.patOptions[pa].id === arg) pname = state.patOptions[pa].name;
        }
        state.patWrongIds[arg] = true;
        state.patMsg = '再顺着念一念，看看【' + pname + '】放这里对不对？';
      }
      render();
      return;
    }
    if (act === 'pat-next') {
      nextPatternRound(false);
      render();
      return;
    }

    /* 14. 动物住哪里 */
    if (act === 'hab-pick') {
      if (state.habSolved) {
        nextHabitatRound(false);
        render();
        return;
      }
      if (arg === state.habTarget.home) {
        state.habSolved = true;
        addGlobalStar();
        state.habStars += 1;
        if (state.habStars > 5) state.habStars = 1;
        var homeName = '';
        for (var ha = 0; ha < DATA.HABITATS.length; ha++) {
          if (DATA.HABITATS[ha].id === arg) homeName = DATA.HABITATS[ha].name;
        }
        state.habMsg = '答对啦！【' + state.habTarget.name + '】住在' + homeName + '！★';
      } else {
        var hname = '';
        for (var hb = 0; hb < DATA.HABITATS.length; hb++) {
          if (DATA.HABITATS[hb].id === arg) hname = DATA.HABITATS[hb].name;
        }
        state.habWrongIds[arg] = true;
        state.habMsg = hname + '里好像没有它哦～再找找【' + state.habTarget.name + '】住在哪里？';
      }
      render();
      return;
    }
    if (act === 'hab-next') {
      nextHabitatRound(false);
      render();
      return;
    }

    /* 15. 启蒙卡册 */
    if (act === 'deck-theme') {
      state.deckId = arg;
      state.deckIdx = 0;
      render();
      try { w.scrollTo(0, 0); } catch (e) {}
      return;
    }
    if (act === 'deck-prev') {
      deckStep(-1);
      return;
    }
    if (act === 'deck-next') {
      deckStep(1);
      return;
    }

    /* 16. 喂一喂 */
    if (act === 'feed-pick') {
      if (state.feedSolved) {
        nextFeedRound(false);
        render();
        return;
      }
      var ft = state.feedTarget;
      if (!ft) return;
      if (arg === ft.food) {
        state.feedSolved = true;
        addGlobalStar();
        state.feedStars += 1;
        if (state.feedStars > 5) state.feedStars = 1;
        state.feedMsg = '答对啦！【' + ft.name + '】最爱吃【' + ft.foodName + '】！★';
      } else {
        state.feedWrongIds[arg] = true;
        state.feedMsg = '【' + (DATA.FEED_NAMES[arg] || arg) + '】不是它爱吃的哦～再找找【' + ft.name + '】爱吃什么？';
      }
      render();
      return;
    }
    if (act === 'feed-next') {
      nextFeedRound(false);
      render();
      return;
    }

    /* 17. 点点看 */
    if (act === 'cause-tab') {
      setCause(arg, false);
      render();
      return;
    }
    if (act === 'cause-water' || act === 'cause-sun' || act === 'cause-tap') {
      if (state.causeBusy) return;
      var cs = getCause(state.causeId || 'garden');
      var cLast = cs.stages.length - 1;
      if (cs.kind === 'garden') {
        if (act === 'cause-water' || act === 'cause-tap') {
          if (state.causeStage === 0) { advanceCause(1); return; }
          if (state.causeStage === 1) {
            state.causeMsg = cs.waterLate;
            render();
            return;
          }
          resetCause('重新种下一颗小种子，再浇浇水吧！');
          return;
        }
        if (act === 'cause-sun') {
          if (state.causeStage === 0) {
            state.causeMsg = cs.sunEarly;
            render();
            return;
          }
          if (state.causeStage === 1) { advanceCause(2); return; }
          resetCause('花儿已经开啦～重新种一颗小种子吧！');
          return;
        }
        return;
      }
      /* 其它小场景：点大图 / 继续按钮往前一步 */
      if (act === 'cause-tap') {
        if (state.causeStage < cLast) {
          advanceCause(state.causeStage + 1);
        } else {
          resetCause();
        }
      }
      return;
    }
    if (act === 'cause-reset') {
      if (state.causeBusy) return;
      var cr = getCause(state.causeId || 'garden');
      if (state.causeStage < cr.stages.length - 1) {
        advanceCause(state.causeStage + 1);
      } else {
        resetCause();
      }
      return;
    }

    /* 18. 绘本对话式共读 */
    if (act === 'story-tab') {
      state.storyId = arg;
      state.storyIdx = 0;
      state.storyQuizOpen = false;
      state.storyQuizState = 'idle';
      render();
      return;
    }
    if (act === 'story-prev') {
      storyStep(-1);
      return;
    }
    if (act === 'story-next') {
      storyStep(1);
      return;
    }
    if (act === 'story-quiz') {
      state.storyQuizOpen = true;
      state.storyQuizState = 'idle';
      render();
      return;
    }
    if (act === 'story-quiz-close') {
      state.storyQuizOpen = false;
      state.storyQuizState = 'idle';
      render();
      return;
    }
    if (act === 'story-quiz-pick') {
      var stQ = getStory(state.storyId);
      var itemQ = stQ.items[state.storyIdx];
      var pickQ = parseInt(arg, 10);
      if (state.storyQuizState === 'right') return;
      if (pickQ === itemQ.answer) {
        state.storyQuizState = 'right';
        addGlobalStar();
      } else {
        state.storyQuizState = 'wrong';
      }
      render();
      return;
    }

    /* 18b. 故事演一演 */
    if (act === 'story-act-pick') {
      if (state.storyActSolved || !state.storyActData) return;
      var qa = state.storyActData;
      var pa = parseInt(arg, 10);
      if (qa.open || pa === qa.answer) {
        state.storyActSolved = true;
        addGlobalStar();
        state.storyActMsg = qa.praise;
      } else {
        state.storyActMsg = '再看看图，试一次～';
      }
      render();
      return;
    }
    if (act === 'story-act-next') {
      if (state.storyActIdx >= 2) {
        state.storyActDone = true;
        state.storyActMsg = '';
      } else {
        state.storyActIdx += 1;
        state.storyActSolved = false;
        state.storyActMsg = '';
        state.storyActData = buildStoryActQuestion(getStory(state.storyId), state.storyActOrder, state.storyActIdx);
      }
      render();
      return;
    }
    if (act === 'story-act-replay') {
      state.page = 'story';
      state.storyIdx = 0;
      state.storyQuizOpen = false;
      state.storyQuizState = 'idle';
      render();
      try { w.scrollTo(0, 0); } catch (e) {}
      return;
    }

    /* 18c. 两步小指令 */
    if (act === 'two-step-pick') {
      if (!state.twoStepData || state.twoStepDone) return;
      var td = state.twoStepData;
      var idxP = parseInt(arg, 10);
      var chosen = td.cards[idxP];
      if (!chosen) return;
      var want = state.twoStepStep === 0 ? td.a : td.b;
      if (chosen.id === want.id) {
        if (state.twoStepStep === 0) {
          state.twoStepStep = 1;
          state.twoStepMsg = '第一步对啦！再点【' + td.b.name + '】';
        } else {
          state.twoStepDone = true;
          addGlobalStar();
          state.twoStepMsg = '两步都做到啦！先点' + td.a.name + '，再点' + td.b.name + '，记得真清楚';
        }
      } else {
        state.twoStepMsg = '再找找【' + want.name + '】～';
      }
      render();
      return;
    }
    if (act === 'two-step-next') {
      nextTwoStepRound();
      render();
      return;
    }

    /* 18d. 情绪小帮手 */
    if (act === 'feel-pick') {
      var f = DATA.FEEL[state.feelIdx];
      if (state.feelDone) return;
      if (parseInt(arg, 10) === f.answer) {
        state.feelDone = true;
        addGlobalStar();
        state.feelMsg = f.praise + ' 现在和宝宝一起做：' + f.do;
      } else {
        state.feelMsg = '再想想，怎样会让朋友舒服一点？';
      }
      render();
      return;
    }
    if (act === 'feel-next') {
      state.feelIdx = (state.feelIdx + 1) % DATA.FEEL.length;
      state.feelMsg = '';
      state.feelDone = false;
      render();
      return;
    }

    /* 18e. 小熊请客·过家家 */
    if (act === 'pretend-pick') {
      if (!state.pretendData) return;
      var pd = state.pretendData;
      var pi = parseInt(arg, 10);
      if (state.pretendStep === 0) {
        var wantFood = null;
        for (var fi = 0; fi < pd.foods0.length; fi++) {
          if (pd.foods0[fi].id === pd.host.food) wantFood = pd.foods0[fi];
        }
        if (pi >= 0 && pd.foods0[pi] && pd.foods0[pi].id === pd.host.food) {
          pd.foodX = wantFood || pd.foods0[pi];
          state.pretendStep = 1;
          state.pretendMsg = pd.host.name + '吃' + pd.foodX.name + '！啊呜啊呜，轮到宝宝挑啦～';
        } else {
          state.pretendMsg = pd.host.name + '最想吃' + pd.host.foodName + '，再找找看～';
        }
      } else if (state.pretendStep === 1) {
        var picked1 = pd.foods1[pi];
        if (picked1) {
          pd.foodY = picked1;
          state.pretendStep = 2;
          state.pretendMsg = '宝宝吃' + picked1.name + '！现在轮到谁先啊呜一口呀？';
        }
      } else if (state.pretendStep === 2) {
        addGlobalStar();
        state.pretendMsg = pd.host.name + '吃' + (pd.foodX ? pd.foodX.name : '') + '，宝宝吃' + (pd.foodY ? pd.foodY.name : '') +
          '，啊呜啊呜真好吃！跟着说两句：「' + pd.host.name + '吃' + (pd.foodX ? pd.foodX.name : '') + '」「宝宝吃' + (pd.foodY ? pd.foodY.name : '') + '」';
      }
      render();
      return;
    }
    if (act === 'pretend-next') {
      nextPretendRound();
      render();
      return;
    }

    /* 19. 哪个不是一伙的 */
    if (act === 'odd-pick') {
      if (state.oddSolved) {
        nextOddRound(false);
        render();
        return;
      }
      var picked = null;
      for (var oi = 0; oi < state.oddItems.length; oi++) {
        if (state.oddItems[oi].id === arg) picked = state.oddItems[oi];
      }
      if (arg === state.oddAnswerId) {
        state.oddSolved = true;
        addGlobalStar();
        state.oddStars += 1;
        if (state.oddStars > 5) state.oddStars = 1;
        state.oddMsg = '答对啦！【' + (picked ? picked.name : '') + '】和另外两个不是一伙的！★';
      } else {
        state.oddWrongIds[arg] = true;
        state.oddMsg = '再仔细看看，它们三个里有一个和大家不一样哦～';
      }
      render();
      return;
    }
    if (act === 'odd-next') {
      nextOddRound(false);
      render();
      return;
    }

    /* 20. 它在哪里 */
    if (act === 'where-pick') {
      if (state.whereSolved) {
        nextWhereRound(false);
        render();
        return;
      }
      var wt = state.whereTarget;
      if (!wt) return;
      if (arg === wt.pos) {
        state.whereSolved = true;
        addGlobalStar();
        state.whereStars += 1;
        if (state.whereStars > 5) state.whereStars = 1;
        state.whereMsg = '答对啦！' + wt.who + '在' + posName(arg) + '！★ ' + wt.tip;
      } else {
        state.whereWrongIds[arg] = true;
        state.whereMsg = '再仔细看看～' + wt.who + '不在' + posName(arg) + '哦';
      }
      render();
      return;
    }
    if (act === 'where-next') {
      nextWhereRound(false);
      render();
      return;
    }

    /* 21. 先做什么 */
    if (act === 'steps-pick') {
      var seq = getStepsSeq(state.stepsId);
      if (state.stepsIdx >= seq.items.length - 1) {
        nextStepsRound();
        render();
        return;
      }
      var pickIdx = parseInt(arg, 10);
      if (pickIdx === state.stepsIdx + 1) {
        state.stepsIdx = pickIdx;
        state.stepsSolvedIdx = pickIdx;
        state.stepsWrongIds = {};
        state.stepsOptions = buildStepsOptions(seq, state.stepsIdx);
        addGlobalStar();
        state.stepsStars += 1;
        if (state.stepsStars > 5) state.stepsStars = 1;
        state.stepsMsg = state.stepsIdx >= seq.items.length - 1
          ? seq.finish
          : ('答对啦！第 ' + (state.stepsIdx + 1) + ' 步：' + seq.items[state.stepsIdx].label + ' ★');
      } else {
        state.stepsWrongIds[pickIdx] = true;
        var badLabel = seq.items[pickIdx] ? seq.items[pickIdx].label : '';
        state.stepsMsg = '不对哦～【' + badLabel + '】要再等一等，想一想【' + seq.items[state.stepsIdx].label + '】的下一步是什么？';
      }
      render();
      return;
    }
    if (act === 'steps-next') {
      nextStepsRound();
      render();
      return;
    }

    /* 22. 跟着做 */
    if (act === 'move-prev') {
      moveStep(-1);
      return;
    }
    if (act === 'move-next') {
      moveStep(1);
      return;
    }

    /* 家长页 */
    if (act === 'reset-stars') {
      state.totalStars = 0;
      storeSet('stars', '0');
      render();
      return;
    }
  }

  /* ---------------- 统一事件委托（带防幽灵双击保护） ---------------- */
  var lastTapTime = 0;

  function findActionNode(el) {
    while (el && el !== d.body) {
      if (el.getAttribute && el.getAttribute('data-act')) return el;
      el = el.parentNode;
    }
    return null;
  }

  function onInteract(e) {
    var target = findActionNode(e.target || e.srcElement);
    if (!target) return;
    var now = (new Date()).getTime();
    if (now - lastTapTime < 260) return;
    lastTapTime = now;

    if (e.type === 'touchstart' && e.preventDefault) {
      e.preventDefault();
    }
    handleAction(target.getAttribute('data-act'), target.getAttribute('data-arg'));
  }

  /* ---------------- 启动入口 ---------------- */
  initStorage();
  calcScale();
  if (pxMode) {
    /* px 版样式表已由 index.html 的启动脚本同步写入 <head>，这里只要确认它在 */
    if (!d.getElementById('ink-px-css')) fallbackRemToPx();
  } else if (!supportsRem() || (w.location.hash || '').indexOf('px') !== -1) {
    fallbackRemToPx();
  }

  try {
    if (w.kindle && w.kindle.chrome && w.kindle.chrome.setTitleBar) {
      w.kindle.chrome.setTitleBar('', '');
    }
  } catch (e) {}

  if (appEl.addEventListener) {
    appEl.addEventListener('touchstart', onInteract, false);
    appEl.addEventListener('click', onInteract, false);
  } else {
    appEl.onclick = onInteract;
  }

  /* ---------------- 左右滑动翻卡（启蒙卡册 / 认一认，单屏单图） ---------------- */
  var swX = 0, swY = 0, swT = 0, swOk = false;
  if (appEl.addEventListener) {
    appEl.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) { swOk = false; return; }
      swOk = !findActionNode(e.target);
      swX = e.touches[0].clientX;
      swY = e.touches[0].clientY;
      swT = (new Date()).getTime();
    }, false);
    appEl.addEventListener('touchend', function (e) {
      if (!swOk || !e.changedTouches || e.changedTouches.length !== 1) return;
      swOk = false;
      var dx = e.changedTouches[0].clientX - swX;
      var dy = e.changedTouches[0].clientY - swY;
      var dt = (new Date()).getTime() - swT;
      if (dt > 1200) return;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (state.page === 'deck') {
          deckStep(dx < 0 ? 1 : -1);
        } else if (state.page === 'cards') {
          handleAction(dx < 0 ? 'card-next' : 'card-prev');
        } else if (state.page === 'story') {
          storyStep(dx < 0 ? 1 : -1);
        }
      }
    }, false);
  }

  function refit() {
    var prev = baseFontPx;
    calcScale();
    if (!pxMode && baseFontPx !== prev && appEl) {
      /* rem 模式下视口尺寸变了，JS 里按基准字号算出的内联 px（计数图、跳跳位置等）要跟着重算 */
      render();
    }
  }
  w.onresize = refit;
  if (w.addEventListener) {
    w.addEventListener('load', refit, false);
    w.addEventListener('pageshow', refit, false);
    w.addEventListener('unload', function () { if (jumpBoost) setJumpBoost(false); }, false);
    w.addEventListener('pagehide', function () { if (jumpBoost) setJumpBoost(false); }, false);
  }
  /* 有些外壳在页面内容加载后还会调整一次窗口尺寸/缩放：稍后再校一次 */
  w.setTimeout(refit, 300);
  w.setTimeout(refit, 1000);

  render();
})(window, document);
