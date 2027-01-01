// devtest.js —— 选项卡：测试（仅 npm run dev 时出现）
// 跳进度 + 直接改主要资源，便于快速验证第 0~7 层任意阶段
import { el, setText } from './dom.js'
import { addTab } from './tabs.js'
import { getState } from '../core/engine.js'
import { d } from '../core/bignum.js'
import { M, MZERO, mmax, fmtM } from '../core/metanum.js'
import { fmt } from '../core/format.js'
import { breakInfinity, resetLayers4to7, startSecondSingularity, REQUIRE } from '../layers/g4/core.js'
import { NOTATION_LIMIT, BMS_LIMIT, ordV, baseOf } from '../core/ordinal.js'
import { TREE } from '../layers/g6/core.js'
import { activateApples } from '../layers/g1/apples.js'
import { emit, EVT } from '../core/events.js'

const DEV = import.meta.env.DEV

// 第0~3层资源（Decimal）
const DEC_ROWS = [
  { name: '数值', key: 'number' },
  { name: '加法能量', key: 'ae' },
  { name: '乘法能量', key: 'me' },
  { name: '指数能量', key: 'ee' }
]
// 第4~7层资源（MetaNum）
function setOrdStage(s, v) {
  s.ord.value = v
  s.ord.hydraGain = v
  s.ord.neGain = v
  s.ord.peGain = v
}

const M_ROWS = [
  { name: '序数值', get: (s) => s.ord.value, set: (s, v) => { setOrdStage(s, v) } },
  { name: '九头蛇能量', get: (s) => s.he.energy, set: (s, v) => { s.he.energy = v } },
  { name: '非递归能量', get: (s) => s.ne.energy, set: (s, v) => { s.ne.energy = v } },
  { name: '证明论能量', get: (s) => s.pe.energy, set: (s, v) => { s.pe.energy = v } }
]

// ---- 进度切换：各层完成状态 ----
const upMin = (s, id, n = 1) => { s.up[id] = Math.max(s.up[id] || 0, n) }
// 资源只升不降（避免在后期点早期按钮时回退资源）
const dMax = (cur, min) => { const c = d(cur); return c.gt(min) ? c : d(min) }

// 第0层 · 后继：升级买满，解锁加法层
function stageL0(s) {
  upMin(s, 'U0-1'); upMin(s, 'U0-2'); upMin(s, 'U0-3', 20); upMin(s, 'U0-4')
  s.unlock.add = true
  if (!s.ord.frozen) s.res.number = dMax(s.res.number, 1e9)
}

// 第0~1层 · 加法：U1 全买，解锁乘法层
function stageL01(s) {
  stageL0(s)
  s.unlock.addUp = true
  upMin(s, 'U0-3', 50)
  for (const [id, n] of Object.entries({
    'U1-1': 1, 'U1-2': 1, 'U1-3': 10, 'U1-4': 1, 'U1-5': 1, 'U1-6': 1, 'U1-7': 10, 'U1-8': 1
  })) upMin(s, id, n)
  activateApples(s)
  s.unlock.mult = true
  if (!s.ord.frozen) {
    s.res.number = dMax(s.res.number, 1e15)
    s.res.ae = dMax(s.res.ae, 1e15)
  }
}

// 第0~2层 · 乘法：U2 全买，解锁指数层
function stageL02(s) {
  stageL01(s)
  s.unlock.multUp = true
  for (const id of ['U2-1', 'U2-2', 'U2-4', 'U2-5', 'U2-6', 'U2-8', 'U2-9', 'U2-10', 'U2-12']) upMin(s, id)
  upMin(s, 'U2-3', 100); upMin(s, 'U2-7', 100); upMin(s, 'U2-11', 100)
  s.primes.free2 = true
  s.unlock.exp = true
  if (!s.ord.frozen) {
    s.res.number = dMax(s.res.number, 1e100)
    s.res.ae = dMax(s.res.ae, 1e15)
    s.res.me = dMax(s.res.me, 1e100)
  }
}

// 第0~3层 · 指数：U3 全买，奇点生成器就绪（未启动）
function stageL03(s) {
  stageL02(s)
  s.unlock.expUp = true
  for (let i = 1; i <= 16; i++) upMin(s, `U3-${i}`)
  upMin(s, 'U3-3', 100); upMin(s, 'U3-7', 100); upMin(s, 'U3-11', 100); upMin(s, 'U3-15', 100)
  s.unlock.board = true
  s.unlock.log = true
  s.unlock.dilation = true
  s.unlock.singularity = true
  if (!s.ord.frozen) {
    s.res.ee = dMax(s.res.ee, 1e100)
    s.res.number = dMax(s.res.number, REQUIRE)
  }
}

// 打破无限
function stageBreak(s) {
  stageL03(s)
  if (s.ord.broken) return
  s.ord.inf = 10
  for (let i = 60; i <= 69; i++) s.ord.days[`Uqol${i}`] = true
  s.ord.sing = true
  breakInfinity(s)
}

// 第5层 · 九头蛇：U5 全买 + 砍蛇游戏 / 稀释 / 数论研究4 解锁
function maxHydra(s) {
  for (let i = 1; i <= 16; i++) upMin(s, `U5-${i}`)
  for (let i = 1; i <= 10; i++) upMin(s, `U5H-${i}`)
  upMin(s, 'U5H-1', 10)
  s.he.autoChop = true
  s.he.hydra = Math.max(s.he.hydra || 1, 5)
  s.he.chops = MZERO
  s.he.energy = mmax(s.he.energy, M('1e40'))
  s.he.total = mmax(s.he.total, M('1e40'))
  s.he.trans = mmax(s.he.trans, M('1e8'))
  s.he.asc = mmax(s.he.asc, M('1e8'))
  s.he.beyond = mmax(s.he.beyond, M('1e8'))
  s.he.rebirth = mmax(s.he.rebirth, M('1e8'))
  s.he.heads = mmax(s.he.heads, M('1e12'))
  s.he.chopsTotal = mmax(s.he.chopsTotal, M('1e12'))
  s.unlock.hydraGame = true
  s.unlock.nt4 = true
  s.unlock.dilute = true
}

// 第6层 · 非递归：U6 全买、里程碑满、研究树全开、挑战全通
function maxNonrec(s) {
  for (let i = 1; i <= 8; i++) upMin(s, `U6-${i}`)
  s.ne.resets = Math.max(s.ne.resets || 0, 10)
  s.ne.energy = mmax(s.ne.energy, M('1e50'))
  s.ne.total = mmax(s.ne.total, M('1e50'))
  s.ne.theo = mmax(s.ne.theo, M('1e3'))
  for (const node of TREE) s.ne.tree[node.id] = true
  s.ne.ch = [5, 5, 5, 5, 5, 5]
}

// 第4层 · prss（到解锁九头蛇层）
function stageG4(s) {
  stageBreak(s)
  upMin(s, 'U4-1', 9); upMin(s, 'U4-2', 4); upMin(s, 'U4-3', 4); upMin(s, 'U4-4', 9)
  upMin(s, 'U4-5'); upMin(s, 'U4-6')
  upMin(s, 'U4-9', 35); upMin(s, 'U4-10', 35)
  s.unlock.nt3 = true
  s.unlock.hydra = true
  setOrdStage(s, ordV.omegaOmega(baseOf(s)))
  s.ord.total = s.ord.value
}

// 第4~5层 · 解锁非递归层
function stageG45(s) {
  stageG4(s)
  upMin(s, 'U4-7')
  s.unlock.nonrec = true
  maxHydra(s)
  setOrdStage(s, ordV.omegaOmegaOmega(baseOf(s)))
  s.ord.total = s.ord.value
}

// 第4~6层 · 解锁证明论层
function stageG46(s) {
  stageG45(s)
  upMin(s, 'U4-8')
  s.unlock.proof = true
  maxNonrec(s)
  setOrdStage(s, ordV.epsilon0(baseOf(s)))
  s.ord.total = s.ord.value
}

// 第4~7层 · 证明研究5的 prss 良序性并到达记号极限（可进行第1次果报）
function stageG47(s) {
  stageG46(s)
  s.unlock.nt5 = true
  s.nt5.lem = [true, true, true, true, true]
  s.nt5.ded = mmax(s.nt5.ded, M('1e100'))
  s.pe.energy = mmax(s.pe.energy, M('1e10'))
  s.pe.parse = [8, 0, 0, 0, 0, 0, 0]
  s.unlock.garden = true
  s.gb.unlocked = true
  setOrdStage(s, NOTATION_LIMIT)
  s.ord.total = NOTATION_LIMIT
}

// 结算第1次果报（跳过动画）
function firstGuobao(s) {
  stageG47(s)
  if ((s.gb.count || 0) < 1) {
    s.gb.count = 1
    s.he.charged = true
    resetLayers4to7(s)
  }
}

// （第1次果报后）第4层
function stageG4b(s) {
  firstGuobao(s)
  upMin(s, 'U4-1', 9); upMin(s, 'U4-3', 4); upMin(s, 'U4-4', 9)
  upMin(s, 'U4-5'); upMin(s, 'U4-6')
  upMin(s, 'U4-9', 35); upMin(s, 'U4-10', 35)
  s.unlock.nt3 = true
  s.unlock.hydra = true
  setOrdStage(s, ordV.omegaOmega(baseOf(s)))
  s.ord.total = s.ord.value
}

// （第1次果报后）第4~5层
function stageG45b(s) {
  stageG4b(s)
  upMin(s, 'U4-7')
  s.unlock.nonrec = true
  maxHydra(s)
  setOrdStage(s, ordV.omegaOmegaOmega(baseOf(s)))
  s.ord.total = s.ord.value
}

// （第1次果报后）第4~6层
function stageG46b(s) {
  stageG45b(s)
  upMin(s, 'U4-8')
  s.unlock.proof = true
  maxNonrec(s)
  setOrdStage(s, ordV.epsilon0(baseOf(s)))
  s.ord.total = s.ord.value
}

// （第1次果报后）第4~7层 · 证明 BMS 良序性并到达 BMS 记号极限（可进行第2次果报）
function stageG47b(s) {
  stageG46b(s)
  s.unlock.nt5 = true
  s.nt5.lem = [true, true, true, true, true]
  s.nt5.bmsLem = [true, true, true, true, true]
  s.nt5.ded = mmax(s.nt5.ded, M('1e100'))
  s.pe.energy = mmax(s.pe.energy, M('1e10'))
  s.pe.parse = [8, 0, 0, 0, 0, 0, 0]
  s.unlock.garden = true
  s.gb.unlocked = true
  setOrdStage(s, BMS_LIMIT)
  s.ord.total = BMS_LIMIT
}

// 第4次果报后 · 底数4 使奇点能量 ω+4 进位为 ω2 · 第二次启动奇点生成器解锁第8层基数
function stageG8(s) {
  stageG47b(s)
  if ((s.gb.count || 0) < 4) {
    s.gb.count = 4
    s.he.compressed = true
    s.ne.compressed = true
    s.up['U4-2'] = 6
    resetLayers4to7(s)
  }
  s.ord.broken = true
  s.ord.frozen = true
  s.ord.singOmega = true
  s.up['U4-2'] = Math.max(s.up['U4-2'] || 0, 6) // 底数保持 4
  s.ord.singCount = 4 // ω 经 4 次果报 +4，在底数 4 下进位为 ω2
  if (!s.unlock.cardinal) startSecondSingularity(s)
}

// 第2次果报后 · Laver 充能阶层1 · 解锁精炼
function stageRefine(s) {
  stageG8(s)
  s.unlock.hydra = true
  setOrdStage(s, BMS_LIMIT)
  if (!s.iblp) s.iblp = { level: MZERO, tier: MZERO, triple: MZERO, quad: MZERO, chargeLevel: MZERO, chargeTier: MZERO }
  if (s.iblp.chargeLevel == null) s.iblp.chargeLevel = MZERO
  if (s.iblp.chargeTier == null) s.iblp.chargeTier = MZERO
  s.iblp.chargeTier = mmax(s.iblp.chargeTier, M(1))
  s.unlock.refine = true
  if (!s.refine) s.refine = { level: 0, fragments: d(0), draws: 0, els: Array.from({ length: 6 }, () => [0, 0, 0, 0, 0, 0]) }
  if (d(s.refine.fragments || 0).lt(1e6)) s.refine.fragments = d('1e6')
}

// 第2次果报后 · 解锁神谕并到达神谕等级 10 · 解锁非递归BMS
function stageNbm(s) {
  stageRefine(s)
  s.gb.count = 2
  s.unlock.garden = true
  if (!s.garden) s.garden = {}
  s.up['G-START'] = 1
  // 花园等级由总想法重算：10 级需求 1000^(10-4) = 1e18
  s.garden.totalIdeas = mmax(s.garden.totalIdeas || MZERO, M('1e20'))
  s.garden.level = 10
  if (!s.oracle) s.oracle = { level: 0, prog: 0, bits: 0, wish: 0, resets: 0, spent: 0, cells: new Array(49).fill(0) }
  s.oracle.level = Math.max(s.oracle.level || 0, 10)
  s.ne.energy = mmax(s.ne.energy || MZERO, M('1e1000'))
  s.pe.energy = mmax(s.pe.energy || MZERO, M('1e100'))
  s.he.energy = mmax(s.he.energy || MZERO, M('1e100'))
}

export const STAGES = [
  ['完成第0层', stageL0],
  ['完成第0~1层', stageL01],
  ['完成第0~2层', stageL02],
  ['完成第0~3层', stageL03],
  ['打破无限', stageBreak],
  ['完成第4层', stageG4],
  ['完成第4~5层', stageG45],
  ['完成第4~6层', stageG46],
  ['完成第4~7层（能进行第一次果报）', stageG47],
  ['（第一次果报后）完成第4层', stageG4b],
  ['（第一次果报后）完成第4~5层', stageG45b],
  ['（第一次果报后）完成第4~6层', stageG46b],
  ['（第一次果报后）完成第4~7层（能进行第二次果报）', stageG47b],
  ['（第4次果报后）解锁第8层 · 基数（第二次启动奇点生成器）', stageG8],
  ['（第二次果报后）Laver 充能阶层1 · 解锁精炼', stageRefine],
  ['（第二次果报后）神谕等级10 · 解锁非递归BMS', stageNbm]
]

function mount(root) {
  root.insertAdjacentHTML('beforeend',
    '<h2>测试</h2><div class="tab-hint">开发专用（仅 npm run dev 可见）：跳转进度、直接修改主要资源。仅影响内存态，不自动保存之外的额外存档。</div>')

  // ---- 进度切换 ----
  root.appendChild(el('h3', '', '进度'))
  for (const [label, fn] of STAGES) {
    const btn = el('button', 'btn', label)
    btn.addEventListener('click', () => {
      fn(getState())
      emit(EVT.TOAST, { text: `已切换进度：${label}`, cls: 'ms' })
    })
    root.appendChild(btn)
  }

  // ---- 资源修改 ----
  root.appendChild(el('h3', '', '资源修改'))
  const grid = el('div', 'devtest-grid')
  root.appendChild(grid)

  const editors = []
  const mkRow = (name, cur, onApply) => {
    const cell = el('div', 'devtest-cell')
    const label = el('div', 'stat-name', name)
    const curEl = el('div', 'devtest-cur', '')
    const input = document.createElement('input')
    input.type = 'text'
    input.className = 'devtest-input'
    input.placeholder = '如 1e100'
    const btn = el('button', 'btn', '设置')
    btn.addEventListener('click', () => {
      try {
        onApply(input.value.trim())
        emit(EVT.TOAST, { text: `${name} 已修改。` })
      } catch {
        emit(EVT.TOAST, { text: '无法解析该数值。' })
      }
    })
    const row = el('div', 'devtest-row')
    row.append(input, btn)
    cell.append(label, curEl, row)
    grid.appendChild(cell)
    editors.push({ cur, curEl })
  }

  for (const r of DEC_ROWS) {
    mkRow(r.name, (s) => fmt(s.res[r.key]), (text) => {
      const v = d(text)
      // break_eternity 的判定方法是 isNan（不是 isNaN）
      if (!v.isFinite() || v.isNan()) throw new Error('nan')
      const s = getState()
      s.res[r.key] = v
    })
  }
  for (const r of M_ROWS) {
    mkRow(r.name, (s) => fmtM(r.get(s)), (text) => {
      const v = M(text)
      if (v.isNaN()) throw new Error('nan')
      const s = getState()
      r.set(s, v)
    })
  }

  return function update(s) {
    for (const e of editors) setText(e.curEl, e.cur(s))
  }
}

addTab({ id: 'devtest', title: '测试', parent: 'misc', order: 7, show: () => DEV, mount })
