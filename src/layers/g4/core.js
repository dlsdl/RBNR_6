// ordinal.js —— 第4层 · 序数：奇点生成器 / 循环选项卡 / 打破无限 / 升级天
// 流程：U3-16 → “???”选项卡 → 启动奇点生成器（数值 e1e10000）→ 奇点能量把获取量
// ^tetr(10,能量) → 数值到达 Infinity → 无限事件（重置第0~3层+数论研究1~2，序数+ω，
// 升级天+1，资源获取×2 上限×1024）→ 10 次无限且买完 10 个升级天 → 打破无限 →
// 第0~3层冻结为 Infinity，序数值每秒自动增长（上限记号极限 4↑↑4），prss 子选项卡开启。
import { d, Decimal, ONE, ZERO, tetr } from '../../core/bignum.js'
import { M, MZERO, MONE, madd, mmul, mToNum, fmtM } from '../../core/metanum.js'
import { addProducer, addPostTick, addAutoBuyer, getState } from '../../core/engine.js'
import { addContributor } from '../../core/derived.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'
import { ordinalCNF, baseOf, ordGain, addOrdinal, ordV, NOTATION_LIMIT, BMS_LIMIT } from '../../core/ordinal.js'
import * as reg from '../../core/registry.js'
import { buySquaresMax } from '../g3/board.js'

// g4/core.js —— 第4层 · 序数共享逻辑（奇点 / 无限 / 果报 / 层重置）
// 启动需求：数值 e1e10000
export const REQUIRE = d(10).pow(d(10).pow(10000000000))
// 升级天保留清单（“立即获得并在到达无限时保留”）
export const DAY_KEEP = {
  Uqol60: ['U0-1', 'U0-2', 'U0-3', 'U0-4', 'Uqol11', 'Uqol12', 'Uqol13', 'Uqol14', 'Uqol15'],
  Uqol61: ['U1-1', 'U1-2', 'U1-3', 'U1-4', 'Uqol21', 'Uqol22', 'Uqol23', 'Uqol24', 'Uqol25'],
  Uqol62: ['U1-5', 'U1-6', 'U1-7', 'U1-8', 'Uqol31', 'Uqol32', 'Uqol33', 'Uqol34', 'Uqol35'],
  Uqol63: ['U2-1', 'U2-2', 'U2-3', 'U2-4', 'Uqol41', 'Uqol42', 'Uqol43', 'Uqol44', 'Uqol45'],
  Uqol64: ['U2-5', 'U2-6', 'U2-7', 'U2-8', 'Uqol51', 'Uqol52', 'Uqol53', 'Uqol54', 'Uqol55'],
  Uqol65: ['U2-9', 'U2-10', 'U2-11', 'U2-12', 'NT1-B1', 'NT1-B2', 'NT1-B3', 'NT1-B4', 'NT1-B5', 'NT1-B6', 'NT1-B7', 'NT1-B8', 'NT1-U1', 'NT1-U2', 'NT1-U3', 'NT1-U4'],
  Uqol66: ['U3-1', 'U3-2', 'U3-3', 'U3-4'],
  Uqol67: ['U3-5', 'U3-6', 'U3-7', 'U3-8'],
  Uqol68: ['U3-9', 'U3-10', 'U3-11', 'U3-12'],
  Uqol69: ['U3-13', 'U3-14', 'U3-15', 'U3-16', 'NT2-B1', 'NT2-B2', 'NT2-B3', 'NT2-B4', 'NT2-U1', 'NT2-U2', 'NT2-U3', 'NT2-U4']
}
export const DAY_LIST = Object.keys(DAY_KEEP)
export const DAY_DESC = {
  Uqol60: '立即获得并在到达无限时保留：后继第 1 行升级、Uqol1 系列。',
  Uqol61: '立即获得并在到达无限时保留：加法第 1 行升级、Uqol2 系列。',
  Uqol62: '立即获得并在到达无限时保留：加法第 2 行升级、Uqol3 系列。',
  Uqol63: '立即获得并在到达无限时保留：乘法第 1 行升级、Uqol4 系列。',
  Uqol64: '立即获得并在到达无限时保留：乘法第 2 行升级、Uqol5 系列。',
  Uqol65: '立即获得并在到达无限时保留：乘法第 3 行升级、数论研究1。',
  Uqol66: '立即获得并在到达无限时保留：指数第 1 行升级；自动获取棋盘格。',
  Uqol67: '立即获得并在到达无限时保留：指数第 2 行升级；自动获取天文学家与对数表。',
  Uqol68: '立即获得并在到达无限时保留：指数第 3 行升级；自动获得指数膨胀中数值。',
  Uqol69: '立即获得并在到达无限时保留：指数第 4 行升级、数论研究2。'
}

// 把某升级立即拉到已获得最大
export function grantMax(s, id) {
  const def = reg.get(id)
  if (!def) { s.up[id] = 1; return }
  const m = reg.maxOf(def, s)
  s.up[id] = m === Infinity ? 1000 : m
}

// ---------- 第0~3层全量重置（到达无限时） ----------
export function resetPreOrdinal(s) {
  if (s.dil.active) { s.dil.active = false; s.dil.snapshot = null }
  s.res.number = ONE
  s.res.ae = ZERO
  s.res.me = ZERO
  s.res.ee = ZERO
  s.res.obs = ZERO
  s.res.comp = ZERO
  s.res.run.number = ONE
  s.res.run.ae = ZERO
  s.res.run.me = ZERO
  s.res.run.ee = ZERO
  // 升级：除升级天保留清单外全部清零（含加粗；Uqol60~69 升级天记录在 s.ord.days）
  for (const id of Object.keys(s.up)) {
    if (/^(U[0-3]-|p\d+|apple\d+|NT[12]-|Uqol[1-6])/.test(id)) s.up[id] = 0
  }
  const keep = new Set()
  for (const day of DAY_LIST) if (s.ord.days[day]) for (const id of DAY_KEEP[day]) keep.add(id)
  for (const id of keep) grantMax(s, id)
  //s.apples = { cards: [1, 2], done: Object.create(null) }
  s.primes = { sec: ZERO, free2: false }
  s.ch = { active: null, enteredAt: 0, record: [ZERO, ZERO, ZERO, ZERO], recordAe: [ZERO, ZERO, ZERO, ZERO], completed: [false, false, false, false] }
  s.qol.points = 0
  s.board = { squares: ZERO, buys: 0, ms: Object.create(null) }
  s.laws = Object.create(null)
  s.astro = { table: 0, batches: [] }
  s.dil= {active: false, snapshot: null, asc: Object.create(null), record: ZERO, ms: Object.create(null)}
  s.stats.buyCountInCh3 = 0
  s.stats.expCycleStart = Date.now() / 1000
  // 数论研究1~2 链条重置（购买项已随升级清零）
  s.nt1 = { x: ONE, y: ONE, z: ONE, ts: ONE }
  s.nt2 = { n: ZERO, m: ZERO, y: ONE }
}

// ---------- 奇点生成器 ----------
export function singularityRate(s) { return Math.pow(2, s.ord.inf) } // 2^(循环次数)

export function startSingularity(s) {
  if (s.ord.sing || d(s.res.number).lt(REQUIRE)) return
  s.ord.sing = true
  s.ord.singEnergy = 0
  playSingularityAnimation(s, () => reachInfinity(s))
  emit(EVT.TOAST, { text: '奇点生成器启动：末日……终将降临……' })
}

// 打破无限后奇点能量 = ω（在底数 b 下序数值为 b）；每次果报 +1（ω+n 在底数 b 下数值为 b+n）
export function singEnergyValue(s) {
  if (!s.ord.singOmega) return M(s.ord.singEnergy || 0)
  const n = s.ord.singCount == null ? (s.gb.count || 0) : s.ord.singCount
  return madd(ordV.omega(baseOf(s)), n)
}

// 第二次启动奇点生成器价格：ω2（= ω·2 = prss (0,1,0,1)，在底数 b 下数值为 2b）
export function secondSingPrice(s) {
  return mmul(ordV.omega(baseOf(s)), 2)
}

// 奇点能量文本：ω、ω+1 … ω+3，底数 4 时第 4 次果报后由 ω+4 进位为 ω2
export function singEnergyText(s) {
  if (!s.ord.singOmega) return fmtM(M(s.ord.singEnergy || 0))
  const b = baseOf(s)
  const v = singEnergyValue(s).toNumber()
  const k = Math.max(1, Math.floor((v + 1e-9) / b))
  const r = Math.max(0, Math.round(v - k * b))
  const head = k === 1 ? 'ω' : `ω${k}`
  return r > 0 ? `${head}+${r}` : head
}

// 第二次启动奇点生成器：果报 4 次后且奇点能量达到 ω2（底数 4 下 4 次果报恰好由 ω+4 进位到 ω2），解锁第8层基数
export function canSecondSingularity(s) {
  return !!s.ord.broken && (s.ord.singRestarts || 0) < 1 && s.gb.count >= 4 && singEnergyValue(s).gte(secondSingPrice(s))
}

export function startSecondSingularity(s) {
  if (!canSecondSingularity(s)) return false
  s.ord.singRestarts = (s.ord.singRestarts || 0) + 1
  if (!s.unlock.cardinal) {
    s.unlock.cardinal = true
    emit(EVT.UNLOCK, { name: '基数层' })
  }
  emit(EVT.TOAST, { text: '第二次启动奇点生成器：在一切的毁灭尽头，大基数宇宙展开。', cls: 'ms' })
  return true
}

// 到达无限动画（策划案）：
// 黑色界面以屏幕中心为圆心的圆从直径 0 均匀扩大到覆盖整个屏幕（直径=屏幕对角线），
// 六行文字均匀分布在整个动画时间中；动画结束后到达无限次数 +1，再在 1 秒内淡出。
// 持续时间 1.584^(10-已到达无限次数) 秒。
const ANIM_LINES = [
  '末日……终将降临……',
  '毁灭……即将到来……',
  '你已经不能回头……',
  '奇点破碎了世界……',
  '准备好迎接……了吗……',
  '欢迎来到序数世界！'
]
let animating = false
function playSingularityAnimation(s, onDone) {
  if (animating) return
  animating = true
  const dur = Math.pow(1.584, Math.max(0, 10 - s.ord.inf)) * 1000
  const wrap = document.createElement('div')
  wrap.style.cssText = 'position:fixed;inset:0;background:#000;z-index:9999;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:1;transition:opacity 1s linear;clip-path:circle(0px at 50% 50%)'
  const txt = document.createElement('div')
  txt.style.cssText = 'color:#fff;font-size:24px;text-align:center;font-family:inherit'
  txt.textContent = ANIM_LINES[0]
  wrap.appendChild(txt)
  document.body.appendChild(wrap)

  const diag = Math.hypot(window.innerWidth, window.innerHeight)
  const start = performance.now()
  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    txt.textContent = ANIM_LINES[ANIM_LINES.length - 1]
    // 动画结束：到达无限次数 +1（并执行第 0~3 层重置等）
    onDone()
    animating = false
    wrap.style.clipPath = `circle(${diag / 2}px at 50% 50%)`
    wrap.style.opacity = '0'
    setTimeout(() => wrap.remove(), 1000)
  }
  const frame = (now) => {
    if (finished) return
    const t = Math.min(1, (now - start) / dur)
    wrap.style.clipPath = `circle(${(diag / 2) * t}px at 50% 50%)`
    txt.textContent = ANIM_LINES[Math.min(ANIM_LINES.length - 1, Math.floor(t * ANIM_LINES.length))]
    if (t < 1) requestAnimationFrame(frame)
    else finish()
  }
  // 允许点击跳过（不改变结算结果）
  wrap.addEventListener('click', finish)
  requestAnimationFrame(frame)
}

// ---------- 生产 / 派生 ----------
addProducer((s, _d, dt) => {
  if (s.ord.sing && !s.ord.singOmega) s.ord.singEnergy += singularityRate(s) * dt
  if (s.ord.broken) {
    const g = ordGain(s)
    s.res.rate.ord = g
    if (g.gt(0)) addOrdinal(s, mmul(g, dt))
  }
})

// 奇点能量：获取量的指数乘区 ^tetr(10,能量)；每次无限 ×2（上限×1024）进入全局乘区
addContributor((der, s) => {
  if (s.ord.sing && !s.ord.singOmega && s.ord.singEnergy > 0) {
    const ex = tetr(10, s.ord.singEnergy)
    der.comp.globalPow = der.comp.globalPow.mul(ex)
  }
  const infMult = Math.pow(2, Math.min(s.ord.inf, 10))
  if (infMult > 1) der.comp.globalMult = der.comp.globalMult.mul(infMult)
}, 95)

// ---------- 无限事件 / 打破无限 ----------
addPostTick((s) => {
  // 页面刷新后按存档恢复“???”→实际名称的重命名（正常流程在 reachInfinity/breakInfinity 里触发）
  if (!renamed && s.ord.inf >= 1) renameTabs()
  if (!s.ord.sing || s.ord.broken || animating) return
  // 数值到达 Infinity → 播放到达无限动画；动画结束时才真正结算（次数+1、重置第0~3层）
  if (!d(s.res.number).isFinite()) playSingularityAnimation(s, () => reachInfinity(s))
})

function reachInfinity(s) {
  s.ord.inf++
  resetPreOrdinal(s)
  s.ord.sing = false
  s.ord.singEnergy = 0
  // 序数 +ω（序数值 +10，最多 +100）
  s.ord.value = M(Math.min(100, mToNum(s.ord.value) + 10))
  emit(EVT.TOAST, { text: `你到达了第 ${s.ord.inf} 次无限！序数 +ω，升级天可购买数 +1。`, cls: 'ms' })
  if (s.ord.inf === 1) renameTabs()
}

export function breakInfinity(s) {
  if (s.ord.broken || s.ord.inf < 10) return
  if (DAY_LIST.filter((id) => s.ord.days[id]).length < 10) return
  s.ord.broken = true
  s.ord.frozen = true
  s.ord.singOmega = true
  s.ord.sing = false
  s.ord.singEnergy = 0
  s.ord.singCount = 0 // 奇点能量变为 ω（尚未累积果报 +1）
  // 第0~3层与数论研究1~2保持最大已获得状态；四种资源变为 break_eternity 的 Infinity
  for (const k of ['number', 'ae', 'me', 'ee']) {
    s.res[k] = Decimal.dInf
    s.res.rate[k] = Decimal.dInf
  }
  renameTabs()
  emit(EVT.UNLOCK, { name: '序数世界' })
  emit(EVT.TOAST, { text: '无限已被打破。序数值开始自动增长，prss 记号开启。', cls: 'ms' })
}

// 第一次到达无限 / 打破无限后：“???”现名（重命名逻辑由 cycle.js 注册）
let renamed = false
let renameHandler = null
export function setRenameHandler(fn) { renameHandler = fn }
function renameTabs() {
  if (renamed) return
  renamed = true
  if (renameHandler) renameHandler()
}

// ---------- 果报动画：红色放射线 + 中央果糕脸 ----------
let guobaoAnimating = false
export function playGuobaoAnimation(onDone) {
  if (guobaoAnimating) return
  guobaoAnimating = true
  const wrap = el('div', 'guobao-anim')
  const shade = el('div', 'guobao-shade')
  const rays = el('div', 'guobao-rays')
  // 8 组放射线：每组 2 条红线 + 1 条青绿色线并列；角度与旋转速度均随机
  for (let i = 0; i < 8; i++) {
    const group = el('div', 'guobao-ray-group')
    group.style.transform = `rotate(${Math.random() * 360}deg)`
    const spin = el('div', 'guobao-ray-spin')
    const dur = 3.5 + Math.random() * 9
    spin.style.animationDuration = `${dur}s`
    spin.style.animationDirection = Math.random() < 0.5 ? 'reverse' : 'normal'
    spin.style.animationDelay = `${-Math.random() * dur}s`
    spin.append(
      el('div', 'guobao-ray red1'),
      el('div', 'guobao-ray red2'),
      el('div', 'guobao-ray teal')
    )
    group.appendChild(spin)
    rays.appendChild(group)
  }
  const core = el('div', 'guobao-core')
  const face = el('img', 'guobao-face')
  face.src = '/guobao-face.png'
  face.alt = '果报'
  face.draggable = false
  core.appendChild(face)
  wrap.append(shade, rays, core)
  document.body.appendChild(wrap)
  requestAnimationFrame(() => wrap.classList.add('in'))

  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    onDone()
    wrap.classList.add('out')
    setTimeout(() => { wrap.remove(); guobaoAnimating = false }, 450)
  }
  // 动画固定持续 10 秒，结束后结算果报
  setTimeout(finish, 10000)
}

// ---------- 果报 ----------
export function canGuobao(s) {
  if (!s.gb.unlocked) return false
  // 第1次果报：证明 prss 的良序性（5 引理）+ 到达 prss 记号极限 4↑↑4
  // 第2次果报：证明 BMS 的良序性（5 引理）+ 到达 BMS 记号极限 4{ω^ω}4
  if (s.gb.count === 0) return s.nt5.lem.every(Boolean) && s.ord.value.gte(NOTATION_LIMIT)
  if (s.gb.count === 1) return s.nt5.bmsLem.every(Boolean) && s.ord.value.gte(BMS_LIMIT)
  return false // 第3次果报及后续内容仍在开发中
}

export function doGuobao(s) {
  if (!canGuobao(s)) return
  s.gb.count++
  // 每次果报使奇点能量在 ω 之后增加 1（底数 4 时第 4 次果报由 ω+4 进位到 ω2）
  if (s.ord.broken || s.ord.singOmega) {
    s.ord.singOmega = true
    s.ord.singCount = (s.ord.singCount == null ? s.gb.count - 1 : s.ord.singCount) + 1
  }
  if (s.gb.count === 1) {
    s.he.charged = true // 第1次果报：九头蛇能量 → 充能九头蛇能量
  } else if (s.gb.count === 2) {
    s.he.compressed = true // 第2次果报：充能 → 压缩九头蛇能量
    s.ne.compressed = true // 非递归能量 → 压缩非递归能量
  }
  resetLayers4to7(s)
  emit(EVT.UNLOCK, { name: '果报' })
  if (s.gb.count === 1) {
    emit(EVT.TOAST, { text: '第1次果报：九头蛇能量转化为充能九头蛇能量。BMS、Hydra模式、UNOCF、花园、神谕已开启。', cls: 'ms' })
  } else if (s.gb.count === 2) {
    emit(EVT.TOAST, { text: '第2次果报：充能九头蛇能量转化为压缩九头蛇能量，非递归能量化为压缩形态。Laver 阶层已开启，U4 类升级除 U4-2 外全部失效。', cls: 'ms' })
  } else {
    emit(EVT.TOAST, { text: `第${s.gb.count}次果报：奇点能量 +1（当前 ${singEnergyText(s)}）。`, cls: 'ms' })
  }
}

// 第4~7层重置（果报用；重置包括加粗的升级和数论研究3~5，保留循环与生活质量水晶）
export function resetLayers4to7(s) {
  for (const id of Object.keys(s.up)) {
    if (!/^(U[4-7]-|U5H-|NRT|NRC)/.test(id)) continue
    // 第2次果报起：U4-2（底数）是唯一保留生效的 U4 类升级
    if (id === 'U4-2' && s.gb.count >= 2) continue
    s.up[id] = 0
  }
  s.ord.value = MZERO
  s.ord.hydraGain = MZERO
  s.ord.neGain = MZERO
  s.ord.peGain = MZERO
  s.ord.days = Object.create(null)
  const crystals = s.pe.crystals
  const cry = s.pe.cry
  s.he = {
    energy: MZERO, total: MZERO, charged: s.he.charged, compressed: s.he.compressed, modeResets: 0,
    trans: MZERO, asc: MZERO, beyond: MZERO, rebirth: MZERO,
    autoT: false, autoA: false, autoB: false, autoR: false,
    heads: MZERO, chops: MZERO, chopsTotal: MZERO, hydra: 1, mode: 'normal', autoChop: false, hydraTree: null,
    dil: { active: false, enteredAt: 0, solvents: [0, 0, 0, 0, 0, 0, 0, 0, 0], snap: null, solution: MZERO, best: MZERO, prions: MZERO },
    lastResetAt: Date.now(),
    accel: 0
  }
  s.ne = { energy: MZERO, compressed: s.ne.compressed, resets: 0, startAt: Date.now(), theo: MZERO, chActive: null, ch: [0, 0, 0, 0, 0, 0], tree: Object.create(null) }
  // 水晶（Uqol71~76）保留：挑战完成次数与数论研究5 解锁（拥有记录在 s.up）
  for (let i = 1; i <= 6; i++) if ((s.up[`Uqol7${i}`] || 0) > 0 || cry[`Uqol7${i}`]) s.ne.ch[i - 1] = 5
  s.pe = { energy: MZERO, parse: [0, 0, 0, 0, 0, 0, 0], parseIdx: 0, parseAt: Date.now(), crystals, cry }
  s.nt3 = { x: M(11), x31: MONE, x32: MONE, x33: MONE, t31: MONE, t32: MONE, t33: MONE }
  s.nt4 = { x: MZERO, a: MZERO, b: MONE, c: MONE }
  s.nt5 = { ded: MZERO, page: 1, lem: [false, false, false, false, false], bmsLem: [false, false, false, false, false], iblpLem: [false, false, false, false, false], b1: 0, b2: 0, b3: 0, b4: 0, u: Object.create(null) }
  // 第4~7层果报后系统回到初始态（仅循环保留）
  s.bms = { energy: MZERO, dims: [0, 0, 0, 0], made: [MZERO, MZERO, MZERO, MZERO], prog: [0, 0, 0, 0] }
  s.hm = { p1: [0, 0, 0, 0, 0], p2: [0, 0, 0, 0, 0], p3: [0, 0, 0, 0, 0], pw: 0, e1: MZERO, e2: MZERO, e3: MZERO, ew: MZERO }
  s.iblp = { level: MZERO, tier: MZERO, triple: MZERO, quad: MZERO, chargeLevel: MZERO, chargeTier: MZERO }
  s.refine = { level: 0, fragments: ZERO, draws: 0, els: Array.from({ length: 6 }, () => [0, 0, 0, 0, 0, 0]) }
  s.unlock.refine = false
  s.unocf = { started: false, count: MZERO, cof: [MZERO, MZERO, MZERO, MZERO] }
  s.nbm = { prog: MZERO, dims: [0, 0, 0, 0], amt: [MONE, MONE, MONE, MONE], up: Object.create(null), slogT: 0 }
  // 第7层内容同样随果报重置
  s.garden = {
    ideas: MZERO, entropy: MZERO, insp: MZERO, totalIdeas: MZERO, totalEntropy: MZERO,
    gens: new Array(10).fill(0), gup: Array.from({ length: 10 }, () => [0, 0, 0, 0]), level: 0, bursts: 0, mult: [0, 0, 0, 0]
  }
  s.oracle = { level: 0, prog: 0, bits: 0, wish: 0, resets: 0, spent: 0, cells: new Array(49).fill(0) }
  s.unlock.garden = false
  s.unlock.nt3 = false
  s.unlock.nt4 = false
  s.unlock.nt5 = !!(((s.up['Uqol76'] || 0) > 0 || cry['Uqol76']) && s.ne.ch[5] >= 1)
  s.unlock.hydra = false
  s.unlock.nonrec = false
  s.unlock.proof = false
  s.unlock.hydraGame = false
  s.unlock.dilute = false
}

// ---------- 自动化（升级天 66 / 68） ----------
addAutoBuyer((s) => {
  if (s.ord.days.Uqol66) buySquaresMax(s)
  if (s.ord.days.Uqol68) {
    const v = d(s.res.number)
    if (v.gt(10)) {
      const h = v.slog(10).sub(2)
      if (h.gt(0)) {
        const rec = d(10).tetrate(Math.max(0, h.toNumber()))
        if (rec.gt(s.dil.record)) s.dil.record = rec
      }
    }
  }
}, false)

// 选项卡 UI 在 cycle.js；组选项卡在 index.js

