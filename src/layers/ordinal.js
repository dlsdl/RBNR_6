// ordinal.js —— 第4层 · 序数：奇点生成器 / 循环选项卡 / 打破无限 / 升级天
// 流程：U3-16 → “???”选项卡 → 启动奇点生成器（数值 e1e10000）→ 奇点能量把获取量
// ^tetr(10,能量) → 数值到达 Infinity → 无限事件（重置第0~3层+数论研究1~2，序数+ω，
// 升级天+1，资源获取×2 上限×1024）→ 10 次无限且买完 10 个升级天 → 打破无限 →
// 第0~3层冻结为 Infinity，序数值每秒自动增长（上限记号极限 4↑↑4），prss 子选项卡开启。
import { d, ONE, ZERO, tetr } from '../core/bignum.js'
import { M, MZERO, MONE, mmul, mToNum, fmtM } from '../core/metanum.js'
import { addProducer, addPostTick, addAutoBuyer, getState } from '../core/engine.js'
import { addContributor } from '../core/derived.js'
import { addTab } from '../ui/tabs.js'
import { el } from '../ui/dom.js'
import { emit, EVT } from '../core/events.js'
import { ordinalCNF, baseOf, ordGain, addOrdinal, NOTATION_LIMIT } from '../core/ordinal.js'
import * as reg from '../core/registry.js'
import { buySquares } from './board.js'

// 启动需求：数值 e1e10000
const REQUIRE = d(10).pow(d(10).pow(10000))
// 升级天保留清单（“立即获得并在到达无限时保留”）
const DAY_KEEP = {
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
const DAY_LIST = Object.keys(DAY_KEEP)
const DAY_DESC = {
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
function grantMax(s, id) {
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
function singularityRate(s) { return Math.pow(2, s.ord.inf) } // 2^(循环次数)

function startSingularity(s) {
  if (s.ord.sing || d(s.res.number).lt(REQUIRE)) return
  s.ord.sing = true
  s.ord.singEnergy = 0
  playSingularityAnimation(s, () => reachInfinity(s))
  emit(EVT.TOAST, { text: '奇点生成器启动：末日……终将降临……' })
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
  // 第0~3层与数论研究1~2保持最大已获得状态；四种资源变为 Infinity
  for (const k of ['number', 'ae', 'me', 'ee']) {
    s.res[k] = d(Number.POSITIVE_INFINITY)
    s.res.rate[k] = d(Number.POSITIVE_INFINITY)
  }
  renameTabs()
  emit(EVT.UNLOCK, { name: '序数世界' })
  emit(EVT.TOAST, { text: '无限已被打破。序数值开始自动增长，prss 记号开启。', cls: 'ms' })
}

// 第一次到达无限 / 打破无限后：“???”现名（重新注册同名选项卡即可刷新导航）
let renamed = false
function renameTabs() {
  if (renamed) return
  renamed = true
  addTab({ id: 'g4', title: '序数', order: 5, show: (s) => s.unlock.singularity, mount: () => () => {} })
  addTab({ id: 'cycle', title: '循环', parent: 'g4', order: 1, show: (s) => s.unlock.singularity, mount: cycleMount })
}

// ---------- 果报动画：红色放射线 + 中央果糕脸 ----------
let guobaoAnimating = false
function playGuobaoAnimation(onDone) {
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
  // 第1次果报：证明 prss 的良序性（数论研究5 五个引理）+ 到达记号极限（4↑↑4）
  // 第2次起需证明 BMS 的良序性（尚未开放）
  if (s.gb.count >= 1) return false
  return s.nt5.lem.every(Boolean) && s.ord.value.gte(NOTATION_LIMIT)
}

export function doGuobao(s) {
  if (!canGuobao(s)) return
  s.gb.count++
  resetLayers4to7(s)
  s.he.charged = true // 第1次果报：九头蛇能量 → 充能九头蛇能量
  emit(EVT.UNLOCK, { name: '果报' })
  emit(EVT.TOAST, { text: '第1次果报：九头蛇能量转化为充能九头蛇能量。新的世界隧道已开启。', cls: 'ms' })
}

// 第4~7层重置（果报用；重置包括加粗的升级和数论研究3~5，保留循环与生活质量水晶）
export function resetLayers4to7(s) {
  for (const id of Object.keys(s.up)) {
    if (/^(U[4-7]-|U5H-|NRT|NRC)/.test(id)) s.up[id] = 0
  }
  s.ord.value = MZERO
  s.ord.days = Object.create(null)
  const crystals = s.pe.crystals
  const cry = s.pe.cry
  s.he = {
    energy: MZERO, total: MZERO, charged: s.he.charged, trans: MZERO, asc: MZERO, beyond: MZERO, rebirth: MZERO,
    autoT: false, autoA: false, autoB: false, autoR: false,
    heads: MZERO, chops: MZERO, chopsTotal: MZERO, hydra: 1, mode: 'normal', autoChop: false,
    dil: { active: false, enteredAt: 0, solvents: [0, 0, 0, 0, 0, 0, 0, 0, 0], snap: null, solution: MZERO, best: MZERO, prions: 0 },
    accel: 0
  }
  s.ne = { energy: MZERO, resets: 0, startAt: Date.now(), theo: MZERO, chActive: null, ch: [0, 0, 0, 0, 0, 0], tree: Object.create(null) }
  // 水晶（Uqol71~76）保留：挑战完成次数与数论研究5 解锁
  for (let i = 1; i <= 6; i++) if (cry[`Uqol7${i}`]) s.ne.ch[i - 1] = 5
  s.pe = { energy: MZERO, parse: [0, 0, 0, 0, 0, 0, 0], parseIdx: 0, parseAt: Date.now(), crystals, cry }
  s.nt3 = { x: M(11), x31: MONE, x32: MONE, x33: MONE, t31: MONE, t32: MONE, t33: MONE }
  s.nt4 = { x: MZERO, a: MZERO, b: MONE, c: MONE }
  s.nt5 = { ded: MZERO, page: 1, lem: [false, false, false, false, false], b1: 0, b2: 0, b3: 0, b4: 0, u: Object.create(null) }
  s.unlock.nt3 = false
  s.unlock.nt4 = false
  s.unlock.nt5 = !!(cry['Uqol76'] && s.ne.ch[5] >= 1)
  s.unlock.hydra = false
  s.unlock.nonrec = false
  s.unlock.proof = false
  s.unlock.hydraGame = false
  s.unlock.dilute = false
}

// ---------- 自动化（升级天 66 / 68） ----------
addAutoBuyer((s) => {
  if (s.ord.frozen) return
  if (s.ord.days.Uqol66) buySquares(s, 100000)
  if (s.ord.days.Uqol68) {
    const v = d(s.res.number)
    if (v.gt(10)) {
      const h = v.slog(10).sub(2)
      if (h.gt(0)) {
        const rec = d(10).tetr(Math.max(0, h.toNumber()))
        if (rec.gt(s.dil.record)) s.dil.record = rec
      }
    }
  }
})

// ---------- 选项卡：g4（??? → 序数）与唯一的子选项卡（??? → 循环） ----------
addTab({ id: 'g4', title: '???', order: 5, show: (s) => s.unlock.singularity, mount: () => () => {} })

function cycleMount(root) {
  root.insertAdjacentHTML('beforeend',
    '<h2>循环</h2><div class="tab-quote">没有人可以把我们从这片康托尔创造的乐园中驱逐出去。——大卫·希尔伯特</div>')
   
  // 果报（打破无限后显示）
  const gbBox = el('div', '')
  gbBox.appendChild(el('h3', '', '果报（果糕）'))
  const gbDesc = el('div', 'tab-hint', '¶此间便是尽头之路¶<br />达到记号的极限之后，证明记号的良序性，即可来此获得启示<br />……以期获得更恐怖的力量……')
  const gbBtn = el('button', 'special-btn', '果报：获得启示……')
  gbBtn.addEventListener('click', () => {
    const s = getS()
    if (!canGuobao(s)) return
    playGuobaoAnimation(() => {
      const st = getS()
      if (canGuobao(st)) doGuobao(st)
    })
  })
  gbBox.append(gbDesc, gbBtn)
  root.appendChild(gbBox)
  
  // 奇点启动（未启动时）
  const startBox = el('div', '')
  startBox.innerHTML = `<div class="tab-hint">启动奇点生成器后每秒生产 2^(循环次数) 奇点能量，使数值/加法能量/乘法能量/指数能量获取 ^tetr(10, 奇点能量)。</div>`
  const startBtn = el('button', 'special-btn', '启动奇点生成器')
  startBtn.addEventListener('click', () => startSingularity(getS()))
  startBox.appendChild(startBtn)
  root.appendChild(startBox)

  // 奇点生成器状态（始终显示）
  const singLine = el('div', 'kv', '')
  root.appendChild(singLine)

  // 序数（第一次到达无限后显示）
  const ordBox = el('div', '')
  const ordLine = el('div', 'kv', '')
  ordBox.appendChild(ordLine)
  root.appendChild(ordBox)

  // 无限（第一次到达无限后显示）
  const infBox = el('div', '')
  const infLine = el('div', 'kv', '')
  const breakBtn = el('button', 'special-btn', '打破无限')
  breakBtn.addEventListener('click', () => breakInfinity(getS()))
  infBox.append(infLine, breakBtn)
  root.appendChild(infBox)

  // 升级天（第一次到达无限后显示）
  const daysBox = el('div', '')
  daysBox.appendChild(el('h3', '', '升级天（0~9 重天）'))
  const daysGrid = el('div', 'buy-grid')
  daysGrid.style.setProperty('--cols', '5')
  const dayRefs = DAY_LIST.map((id, i) => {
    const card = el('div', 'buy-card')
    const title = el('div', 'buy-title', `Uqol6${i} · 升级天 ${i}`)
    const desc = el('div', 'buy-desc', DAY_DESC[id])
    const btn = el('button', 'buy-cost', '')
    btn.addEventListener('click', () => buyDay(getS(), id))
    card.append(title, desc, btn)
    daysGrid.appendChild(card)
    return { id, card, btn }
  })
  daysBox.appendChild(daysGrid)
  root.appendChild(daysBox)

  // 显示设置：打破无限后可隐藏第0~3层选项卡与子选项卡
  const hideBox = el('div', '')
  hideBox.appendChild(el('h3', '', '显示设置'))
  const hideBtn = el('button', 'btn', '隐藏 0~3 层选项卡')
  hideBtn.addEventListener('click', () => {
    const s = getS()
    s.meta.settings.hide03 = !s.meta.settings.hide03
  })
  hideBox.appendChild(hideBtn)
  root.appendChild(hideBox)

  return function (s) {
    // 奇点启动盒
    startBox.style.display = s.ord.sing ? 'none' : ''
    startBtn.disabled = d(s.res.number).lt(REQUIRE)
    // 策划案：第一次到达无限前只显示奇点生成器/能量；到达无限后显示序数、无限、升级天；打破无限后显示果报
    const afterInf = s.ord.inf >= 1
    gbBox.style.display = s.ord.broken ? '' : 'none'
    ordBox.style.display = afterInf ? '' : 'none'
    infBox.style.display = afterInf ? '' : 'none'
    daysBox.style.display = afterInf ? '' : 'none'
    hideBox.style.display = s.ord.broken ? '' : 'none'
    hideBtn.textContent = s.meta.settings.hide03 ? '显示 0~3 层选项卡' : '隐藏 0~3 层选项卡'
    // 果报
    const gbOk = canGuobao(s)
    gbBtn.disabled = !gbOk
    gbBtn.textContent = gbOk ? '果报：获得启示……'
      : (!s.gb.unlocked ? '果报：尚未解锁'
        : (s.gb.count >= 1 ? '果报：需要证明 BMS 的良序性（尚未开放）'
          : '果报：条件未满足（需证明 prss 良序性并到达记号极限 4↑↑4）'))
    // 奇点
    startBtn.disabled = s.ord.broken
    startBtn.textContent = s.ord.broken ? '启动奇点生成器(价格：ω2奇点能量)' : '启动奇点生成器(价格：e1e10000数值)'
    singLine.innerHTML = `奇点能量：${s.ord.singOmega ? '<b>ω</b>' : fmtM(M(s.ord.singEnergy))} ｜ `
      + `状态：${s.ord.broken ? '已停止<br/>——在跨越有限与无限的界限之后，奇点生成器停止了。下一次启动会是什么时候？' : (s.ord.sing ? `运行中（+${fmtM(M(singularityRate(s)))}/秒）` : '未启动')}`
    // 序数（康托尔标准型；prss 表示与记号极限在 prss 选项卡）
    ordLine.innerHTML = `你有<b>${ordinalCNF(s)}</b>序数 <br/>`
      + `序数值：<b>${fmtM(s.ord.value)}</b> <br/>`
      + (s.ord.broken ? `每秒获得序数值：<b>${fmtM(ordGain(s))}</b>` : '打破无限后序数值开始每秒自动增长')
    // 无限
    const daysBought = DAY_LIST.filter((id) => s.ord.days[id]).length
    infLine.innerHTML = `已到达 <b>${s.ord.inf}</b> 次无限 <br/> 资源获取倍率：<b>×${fmtM(M(Math.pow(2, Math.min(s.ord.inf, 10))))}</b>（上限 ×1024）<br/>`
      + `升级天：已购 <b>${daysBought}/10</b>，可购买 <b>${Math.max(0, Math.min(s.ord.inf, 10) - daysBought)}</b> 个`
    breakBtn.style.display = s.ord.broken ? 'none' : ''
    breakBtn.disabled = !(s.ord.inf >= 10 && daysBought >= 10)
    breakBtn.textContent = s.ord.broken ? '无限已打破'
      : (s.ord.inf >= 10 && daysBought >= 10 ? '打破无限' : '打破无限（需 10 次无限且买完 10 个升级天）')
    // 升级天
    for (const r of dayRefs) {
      const has = !!s.ord.days[r.id]
      const can = !has && daysBought < Math.min(s.ord.inf, 10)
      r.card.classList.toggle('maxed', has)
      r.btn.disabled = !can
      r.btn.textContent = has ? '已获得' : (can ? '获得' : `第 ${s.ord.inf} 次无限后可购买`)
    }
  }
}
addTab({ id: 'cycle', title: '???', parent: 'g4', order: 1, show: (s) => s.unlock.singularity, mount: cycleMount })

// ---------- 升级天 ----------
function buyDay(s, id) {
  if (s.ord.days[id]) return
  const bought = DAY_LIST.filter((x) => s.ord.days[x]).length
  if (bought >= Math.min(s.ord.inf, 10)) return
  s.ord.days[id] = true
  for (const k of DAY_KEEP[id]) grantMax(s, k)
  emit(EVT.TOAST, { text: `获得升级天：${DAY_DESC[id]}`, cls: 'ms' })
}

import { getState as getS } from '../core/engine.js'
