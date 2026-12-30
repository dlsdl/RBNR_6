// state.js —— 默认游戏状态（第0~3层数值为 Decimal；第4层起为 MetaNum）
import { ZERO, ONE } from './bignum.js'
import { M, MZERO, MONE } from './metanum.js'

export function defaultState() {
  return {
    version: 1,
    meta: {
      playtime: 0,
      lastTick: Date.now(),
      saveCount: 0,
      activeTab: 'U0',
      ntPage: 1,
      news: { enabled: true, idx: 0 },
      settings: {
        notation: 'AD',
        challengeDesc: 'simple', // simple | detailed
        blur: false,
        invert: false,
        autosave: true,
        hide03: false,          // 循环选项卡：隐藏/显示第0~3层选项卡
        autoToggles: Object.create(null)
      }
    },
    res: {
      // 当前货币
      number: ONE,
      ae: ZERO,
      me: ZERO,
      ee: ZERO,
      obs: ZERO,
      comp: ZERO,
      // 本次对应重置内的累计获取量（重置公式只吃 run）
      run: { number: ONE, ae: ZERO, me: ZERO, ee: ZERO, obs: ZERO, comp: ZERO },
      // 终生累计（显示与永久解锁判定）
      total: { number: ONE, ae: ZERO, me: ZERO, ee: ZERO, obs: ZERO, comp: ZERO },
      // 显示用：每秒速率（engine 写入）
      rate: { number: ZERO, ae: ZERO, me: ZERO, ee: ZERO, obs: ZERO, comp: ZERO },
      // 显示用：本次每秒速率触发的软上限重数（0~4，engine 写入）
      softcap: { number: 0, ae: 0, me: 0, ee: 0, obs: 0, comp: 0 }
    },
    // 全部购买计数（升级 / 质因数 / NT / QoL / 棋盘格 / 对数表）
    up: Object.create(null),
    unlock: {
      add: false,       // 加法层（U0-4）
      addUp: false,     // 加法升级（首次加法重置）
      mult: false,      // 乘法层（U1-8）
      multUp: false,    // 乘法升级（首次乘法重置）
      exp: false,       // 指数层（U2-12）
      expUp: false,     // 指数升级（首次指数重置）
      nt1: false,
      nt2: false,
      nt3: false,
      nt4: false,
      nt5: false,
      hydra: false,
      hydraGame: false,
      dilute: false,
      nonrec: false,
      proof: false,
      guobao: false,
      board: false,
      log: false,
      dilation: false,
      singularity: false,
      garden: false,
      cardinal: false,   // 第8层 · 基数（第4次果报后第二次启动奇点生成器解锁）
      refine: false,     // 第5层 · 精炼（到达 Laver 阶层的充能阶层1后解锁）
      firstExpTrophy: false,
      softcapOnce: false
    },
    apples: { cards: [1, 2], done: Object.create(null), active: 0 },
    u21: { choices: [] },           // U2-1 降价选择
    primes: { sec: ZERO, free2: false }, // sec=因数成长计时；free2=U2-4 赠送的免费 p2
    ch: {
    active: null,                 // 0..3
    enteredAt: 0,
    record: [ZERO, ZERO, ZERO, ZERO],   // ch1~3：挑战内最高数值；ch4：最高重置预览乘法能量
    recordAe: [ZERO, ZERO, ZERO, ZERO], // ch2：挑战内最高加法能量
    completed: [false, false, false, false]
  },
    board: { squares: ZERO, buys: 0, ms: Object.create(null) },
    // 天文学家批次 [{n, expireAt(ms 时间戳)}]，table = 对数表等级
    astro: { table: 0, batches: [] },
    laws: [false, false, false, false], // 4 条定律
    dil: {
      active: false,
      snapshot: null,
      asc: Object.create(null), // 'u0-1' … 'u2-12'
      record: ZERO,
      ms: Object.create(null)
    },
    qol: { points: 0 },
    // 数论研究链
    nt1: { x: ONE, y: ONE, z: ONE, ts: ONE }, // τ1 链（初始均 1）
    nt2: { n: ZERO, m: ZERO, y: ONE },       // τ2 链：n、m 从 0 起，y 从 1 起
    ach: Object.create(null),
    // ---- 第4层及以后（序数 / 九头蛇 / 非递归 / 证明论 / 数论研究3~5 / 果报）----
    ord: {
      sing: false,        // 奇点生成器已启动
      singEnergy: 0,      // 奇点能量（打破无限后改用 singOmega / singCount 表示 ω+n）
      singOmega: false,   // 打破无限后奇点能量为 ω（每次果报 +1）
      singCount: null,    // 打破无限后果报为 ω 累加的次数（null 时旧档回退为 gb.count）
      singRestarts: 0,
      inf: 0,             // 到达无限次数（每次 +ω 序数值、+1 可购升级天）
      broken: false,      // 已打破无限
      frozen: false,      // 第0~3层与数论研究1~2冻结
      value: MZERO,       // 序数值（g_α(底数)）
      total: MZERO,       // 序数值累计（显示用）
      // 各层本次重置周期内累计获得的序数值（null = 旧存档未初始化，首次读取时回退到当前 ord.value）
      hydraGain: null,
      neGain: null,
      peGain: null,
      days: Object.create(null) // 升级天 Uqol60~69
    },
    he: {
      energy: MZERO,      // 九头蛇能量（果报1次后为充能九头蛇能量）
      total: MZERO,       // 累计九头蛇能量（U5-2 用）
      charged: false,
      compressed: false,  // 第2次果报：充能 → 压缩
      modeResets: 0,      // Hydra模式特殊重置次数
      trans: MZERO, asc: MZERO, beyond: MZERO, rebirth: MZERO, // 九头蛇引擎四值（MetaNum）
      autoT: false, autoA: false, autoB: false, autoR: false,
      heads: MZERO, chops: MZERO, chopsTotal: MZERO, // 砍蛇游戏
      hydra: 1, mode: 'normal', autoChop: false,
      hydraTree: null, // 第1~3个九头蛇的可游玩树状态 { n, turn, root }
      dil: { active: false, enteredAt: 0, solvents: [0, 0, 0, 0, 0, 0, 0, 0, 0], snap: null, solution: MZERO, best: MZERO, prions: MZERO },
      lastResetAt: Date.now(), // 上次九头蛇重置时间（U5D-1 稀释外朊病毒增长用）
      accel: 0            // 加速器等级（果报1次后解锁，占位）
    },
    ne: {
      energy: MZERO,      // 非递归能量
      compressed: false,  // 第2次果报：压缩非递归能量
      total: MZERO,       // 非递归能量累计（显示用）
      resets: 0,          // 非递归重置次数
      startAt: Date.now(),// 本次非递归重置起点（NRT7-1 用）
      theo: MZERO,        // 非递归理论
      chActive: null,
      ch: [0, 0, 0, 0, 0, 0],
      tree: Object.create(null) // 研究树购买
    },
    pe: {
      energy: MZERO,      // 证明论能量
      total: MZERO,       // 证明论能量累计（显示用）
      parse: [0, 0, 0, 0, 0, 0, 0], // 7 个系统各自成功解析次数
      parseIdx: 0, parseAt: 0,      // 当前系统索引 / 上次切换时间
      crystals: 0, cry: Object.create(null)
    },
    nt3: { x: M(11), x31: MONE, x32: MONE, x33: MONE, t31: MONE, t32: MONE, t33: MONE },
    nt4: { x: MZERO, a: MZERO, b: MONE, c: MONE },
    nt5: { ded: MZERO, page: 1, lem: [false, false, false, false, false], bmsLem: [false, false, false, false, false], iblpLem: [false, false, false, false, false], b1: 0, b2: 0, b3: 0, b4: 0, u: Object.create(null) },
    gb: { count: 0, unlocked: false },
    tf: {
      count: 0,                 // 当前时间碎片数量
      conv: null,               // 已开启的转化器索引 0~3（null=关闭）
      genReady: [0, 0, 0, 0],   // 各生成器冷却结束时间戳（毫秒）
      discount: 0              // 神谕重置愿力折扣（收取碎片累计）
    },
    // ---- 果报1次后内容 ----
    bms: {
      energy: MZERO,
      dims: [0, 0, 0, 0],           // 四个维度购买次数
      made: [MZERO, MZERO, MZERO, MZERO],
      prog: [0, 0, 0, 0]
    },
    hm: {
      p1: [0, 0, 0, 0, 0], p2: [0, 0, 0, 0, 0], p3: [0, 0, 0, 0, 0], pw: 0,
      e1: MZERO, e2: MZERO, e3: MZERO, ew: MZERO
    },
    // ---- 果报2次后内容 ----
    iblp: { level: MZERO, tier: MZERO, triple: MZERO, quad: MZERO, chargeLevel: MZERO, chargeTier: MZERO }, // Laver阶层：级别/阶层/三重/四重 + 充能级别/充能阶层
    refine: {
      level: 0,            // 精炼等级 0~10
      fragments: ZERO,     // 精炼碎片
      draws: 0,            // 已抽取次数（决定下次抽取价格）
      els: Array.from({ length: 6 }, () => [0, 0, 0, 0, 0, 0]) // 6 元素 × 6 稀有度计数
    },
    unocf: {
      started: false,
      count: MZERO,
      cof: [MZERO, MZERO, MZERO, MZERO]
    },
    // ---- 非递归BMS（果报2次后，解锁神谕并到达神谕等级10后解锁）----
    nbm: {
      prog: MZERO,       // 非递归BMS推演进度
      dims: [0, 0, 0, 0],// 4 个维度的升级购买次数
      amt: [MONE, MONE, MONE, MONE], // 4 个维度当前数量（初始各 1，初始推演进度 1/秒）
      up: Object.create(null), // U6N-1 ~ U6N-8 购买标记
      slogT: 0            // U6N-8 序数值 slog 结算计时
    },
    garden: {
      ideas: MZERO, entropy: MZERO, insp: MZERO,
      totalIdeas: MZERO, totalEntropy: MZERO,
      gens: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      gup: Array.from({ length: 10 }, () => [0, 0, 0, 0]),
      level: 1,
      bursts: 0,
      mult: [0, 0, 0, 0]
    },
    oracle: {
      level: 0, prog: 0, bits: 0, wish: 0, resets: 0, spent: 0,
      cells: Array(49).fill(0)
    },
    // ---- 第8层 · 基数（大基数宇宙）----
    card: {
      level: 0,                 // 基数等级 0~199（20 级大基数阶梯 × 10 阶）
      energy: ZERO,             // 基数能量（Decimal）
      used: Object.create(null),// 溶液服用次数（红/橙/蓝/绿，每项上限 50）
      inv: [{ id: 'linkedCrystal', count: 100 }, ...Array(49).fill(null)], // 背包 50 格
      equip: Array(12).fill(null), // 装备栏 12 格
      craft: { id: '', remain: 0, total: 0 }, // 合成队列（同时一项）
      explore: {
        mapId: '', remain: 0, total: 0, mag: 0,
        used: Object.create(null), // 各图今日已探索次数
        last: null                 // 上次探索收获（显示用）
      },
      map: {
        progress: 0,             // 已通关的最高守卫编号
        guardUsed: 0,            // 今日守卫挑战次数
        lordUsed: Object.create(null),   // 今日领主挑战次数（按地图）
        lord: Object.create(null),       // 已成为领主的地图
        lordGot: Object.create(null),    // 领主首杀奖励已领取
        gatherUsed: Object.create(null)  // 今日已开采小时数（按地图）
      },
      shop: {
        purchases: Object.create(null),  // 今日已购买数量（按商品 id）
        discount: Object.create(null)    // 各图今日折扣
      },
      day: '',                  // 每日重置日期
      stats: { explores: 0, battlesWon: 0, crafted: 0 }
    },
    stats: {
      reset: { add: 0, mult: 0, exp: 0, proof: 0 },
      expAt: [],
      expCycleStart: Date.now() / 1000, // 本次指数重置周期起点（U3-4 的 t）
      buyCountInCh3: 0,
      accelTime: ZERO, // 隐藏成就-3/-4 用（本里程碑无获取途径）
      astronomerHired: 0,
      enterDil: 0,
      ntPeek9: false
    }
  }
}
