// nonrec/core.js —— 第6层 · 非递归：重置、生产、获取倍率、研究树判定（共享核心）
// 重置需求：序数 ω^ω^ω（序数值 = 底数^(底数^底数)）；公式 floor(log_底数(序数值) - 底数^底数 + 1)。
// 重置第4~5层除循环之外的内容和数论研究3~4（M6 里程碑逐级保留）。
import { M, MZERO, MONE, mpow, mmul, madd, msub, mfloor, mlog, fmtM, mToNum } from '../../core/metanum.js'
import { addProducer } from '../../core/engine.js'
import { addResetBtn } from '../../ui/resetbtns.js'
import { emit, EVT } from '../../core/events.js'
import { registerWatcher } from '../../core/watchers.js'
import { baseOf, addOrdMult, addOrdExp, ordV, BOLD_UPS, neCumOrd } from '../../core/ordinal.js'
import { effect as unocfEffect } from './unocf.js'
import { resetBms } from '../g4/bms.js'
import { resetHydraMode } from '../g5/hydramode.js'

export const NE_NAME = (s) => (s.ne.compressed ? '压缩非递归能量' : '非递归能量')

// ---- 重置 ----
export function nonrecPreview(s) {
  const b = baseOf(s)
  const v = neCumOrd(s)
  if (v.lt(M(2))) return MZERO
  const inner = mlog(v, b)
  const raw = msub(inner, mpow(M(b), M(b)))
  if (raw.lte(0)) return MZERO
  const g = mfloor(raw).add(1)
  return g.gt(0) ? mmul(g, unocfEffect(s)) : MZERO
}

export function canNonrecReset(s) {
  return s.unlock.nonrec && !s.he.dil.active && neCumOrd(s).gte(ordV.omegaOmegaOmega(baseOf(s)))
}

// 第4~5层重置（保留循环；M6 里程碑决定保留范围；加粗解锁性升级永不重置）
function resetLayers45(s) {
  const keepU5 = new Set(BOLD_UPS)
  if (s.ne.resets >= 2) for (const id of ['U5-1', 'U5-2', 'U5-3', 'U5-4', 'U5-9', 'U5-10', 'U5-11', 'U5-12']) keepU5.add(id)
  if (s.ne.resets >= 5) for (let i = 1; i <= 16; i++) keepU5.add(`U5-${i}`)
  // M6-9 之前非递归重置会重置稀释（溶液、溶剂等级、溶液升级等）；M6-9 后不再重置稀释
  if (s.ne.resets < 9) {
    s.he.dil = {
      active: false, enteredAt: 0, solvents: [0, 0, 0, 0, 0, 0, 0, 0, 0], snap: null,
      solution: MZERO, best: s.he.dil.best || MZERO, prions: MZERO
    }
    for (const id of Object.keys(s.up)) if (/^U5D-/.test(id)) s.up[id] = 0
  }
  for (const id of Object.keys(s.up)) {
    if (/^U4-/.test(id) && !BOLD_UPS.has(id)) s.up[id] = 0
    if (/^U5-/.test(id) && !keepU5.has(id)) s.up[id] = 0
    if (/^U5H-/.test(id) && s.ne.resets < 8) s.up[id] = 0
    if (/^NT3-/.test(id) && s.ne.resets < 6) s.up[id] = 0
    if (/^NT4-/.test(id) && s.ne.resets < 7) s.up[id] = 0
  }
  // 九头蛇能量与引擎值清零；砍蛇游戏进度保留场次但重置计数
  s.he.energy = MZERO
  s.he.total = MZERO
  s.he.trans = MZERO; s.he.asc = MZERO; s.he.beyond = MZERO; s.he.rebirth = MZERO
  s.he.heads = MZERO; s.he.chops = MZERO; s.he.hydraTree = null
  // M6-8 之前重置当前九头蛇数，避免砍伐需求停留在击败第 n 个的高门槛
  if (s.ne.resets < 8) s.he.hydra = 1
  if (s.ne.resets < 8) s.he.autoChop = false
  if (s.ne.resets < 6) {
    s.nt3 = { x: M(11), x31: MONE, x32: MONE, x33: MONE, t31: MONE, t32: MONE, t33: MONE }
    if (!(s.up['U4-5'] > 0)) s.unlock.nt3 = false
  }
  if (s.ne.resets < 7) {
    s.nt4 = { x: MZERO, a: MZERO, b: MONE, c: MONE }
    if (!(s.up['U5-13'] > 0)) s.unlock.nt4 = false
  }
  if (s.ne.resets < 8 && !(s.up['U5-16'] > 0)) s.unlock.hydraGame = false
  if (s.ne.resets < 9) s.unlock.dilute = false
  // 第4~5层果报后系统重置
  resetBms(s)
  resetHydraMode(s)
}

export function doNonrecReset(s, rewarded = true) {
  if (!s.unlock.nonrec) return
  if (rewarded && !canNonrecReset(s)) return
  let gain = MZERO
  if (rewarded) {
    gain = nonrecPreview(s)
    s.ne.energy = madd(s.ne.energy, gain)
    s.ne.total = madd(s.ne.total || MZERO, gain)
  }
  s.ord.value = MZERO
  s.ord.hydraGain = MZERO
  s.ord.neGain = MZERO
  resetLayers45(s)
  s.ne.resets++
  s.ne.startAt = Date.now()
  // M6-1：立刻解锁九头蛇引擎相应自动化
  if (s.ne.resets >= 1) {
    s.up['U5-9'] = Math.max(s.up['U5-9'] || 0, 1)
    s.up['U5-10'] = Math.max(s.up['U5-10'] || 0, 1)
    s.up['U5-11'] = Math.max(s.up['U5-11'] || 0, 1)
    s.up['U5-12'] = Math.max(s.up['U5-12'] || 0, 1)
  }
  emit(EVT.TOAST, rewarded
    ? { text: `非递归重置：获得 ${fmtM(gain)} ${NE_NAME(s)}。` }
    : { text: '无奖励非递归重置：研究树已重置，非递归理论已退还。' })
}

// ---- 里程碑 M6-1~10 ----
export const M6 = [
  ['M6-1', 1, '九头蛇能量获取 ×4^非递归重置次数；序数值获取 ^(1+0.01×次数)；九头蛇引擎的自动化立刻解锁。'],
  ['M6-2', 2, '立刻解锁九头蛇升级 1~4 和 9~12，非递归不再重置这些升级。'],
  ['M6-3', 3, '九头蛇引擎重置的各种值 ×(1+非递归重置次数)；溶剂4减益变成 ^(1-0.1×等级)。'],
  ['M6-4', 4, '每次非递归重置让溶剂3的容许时间 +1 秒；U5-4 的 1% 变成 100%。'],
  ['M6-5', 5, '保持解锁所有九头蛇升级，非递归不再重置九头蛇升级。'],
  ['M6-6', 6, '保持解锁数论研究3及其升级，非递归不再重置它们。'],
  ['M6-7', 7, '保持解锁数论研究4及其升级，非递归不再重置它们。'],
  ['M6-8', 8, '保持解锁自动砍头机升级，非递归不再重置它们。'],
  ['M6-9', 9, '保持解锁稀释，非递归不再重置稀释。'],
  ['M6-10', 10, '解锁非递归研究树。']
]
for (const [id, req, eff] of M6) {
  registerWatcher({
    id, done: (s) => s.ne.resets >= req, test: (s) => s.ne.resets >= req,
    fire: () => {}, toast: `非递归里程碑 ${id}：${eff}`, cls: 'ms'
  })
}

// ---- 研究树数据 ----
// 布局：NRTn-x 位于第 n 行、第 x 列；NRC 节点与本组 NRT 同行，排在右侧。
// 购买规则：第 1 行可直接购买；第 n 行需要第 n-1 行至少购买 1 个；
// 第 5~7 行（3 行 3 列）同时只能购买 1 列，NRT8-1 → 2 列，NT5-U2 → 3 列。
export const TREE = [
  { id: 'NRT1-1', col: 1, row: 1, cost: 1, req: [], desc: '立刻获得 100 非递归能量和非递归溶液。', eff: 'gift' },
  { id: 'NRT1-2', col: 2, row: 1, cost: 1, req: ['NRT1-1'], desc: '基数以前全局速度 ×2。', eff: 'global2' },
  { id: 'NRT2-1', col: 1, row: 2, cost: 3, req: [], desc: '九头蛇溶液的硬上限改成超出倍数 ^0.5 的软上限。', eff: 'solSoft' },
  { id: 'NRT2-2', col: 2, row: 2, cost: 3, req: ['NRT2-1'], desc: '九头蛇能量获取数量 ×(1+九头蛇溶液)^0.1。', eff: 'heSol' },
  { id: 'NRT3-1', col: 1, row: 3, cost: 3, req: [], desc: '九头蛇能量获取数量 ×1e5 再 ^1.05。', eff: 'heBig' },
  { id: 'NRC1', col: 2, row: 3, cost: 10, req: ['NRT3-1'], desc: '解锁非递归挑战1（突变）。', eff: 'ch1' },
  { id: 'NRT4-1', col: 1, row: 4, cost: 4, req: [], desc: '非递归能量获取 ×10。', eff: 'ne10' },
  { id: 'NRT5-1', col: 1, row: 5, cost: 3, req: [], desc: '九头蛇能量获取 ×35 再 ^1.05。', eff: 'he35' },
  { id: 'NRT5-2', col: 2, row: 5, cost: 5, req: ['NRT5-1'], desc: '基于 floor(log₁₀(非递归能量+10)) 获取额外的非递归理论。', eff: 'thNe' },
  { id: 'NRT5-3', col: 3, row: 5, cost: 2, req: ['NRT5-2'], desc: '溶剂1的底数从 5 变成 3。', eff: 'sol1' },
  { id: 'NRC2', col: 4, row: 5, cost: 15, req: ['NRT5-1'], desc: '解锁非递归挑战2（能量折叠）。', eff: 'ch2' },
  { id: 'NRC3', col: 5, row: 5, cost: 20, req: ['NRT5-3'], desc: '解锁非递归挑战3（强化稀释）。', eff: 'ch3' },
  { id: 'NRT6-1', col: 1, row: 6, cost: 4, req: [], desc: '非递归能量获取 ×4。', eff: 'ne4' },
  { id: 'NRT6-2', col: 2, row: 6, cost: 4, req: ['NRT6-1'], desc: '每个非递归理论使序数值获取指数 +0.01。', eff: 'thExp' },
  { id: 'NRT6-3', col: 3, row: 6, cost: 6, req: ['NRT6-2'], desc: '九头蛇溶液获取数量 ×1.2 再 ^1.01。', eff: 'solGain' },
  { id: 'NRT7-1', col: 1, row: 7, cost: 5, req: [], desc: '本次非递归重置时间提高非递归能量获取。', eff: 'neTime' },
  { id: 'NRT7-2', col: 2, row: 7, cost: 3, req: ['NRT7-1'], desc: '本次非递归重置时间提高 NRT5-2 效果。', eff: 'thNeTime' },
  { id: 'NRT7-3', col: 3, row: 7, cost: 5, req: ['NRT7-2'], desc: '本次非递归重置时间提高九头蛇溶液获取。', eff: 'solTime' },
  { id: 'NRT8-1', col: 1, row: 8, cost: 15, req: [], desc: '你可以同时购买 2 列非递归研究树的第 5-7 行。', eff: 'col2' },
  { id: 'NRT9-1', col: 1, row: 9, cost: 30, req: [], desc: '九头蛇溶液获取数量 ^1.02。', eff: 'solPow' },
  { id: 'NRT9-2', col: 2, row: 9, cost: 30, req: ['NRT9-1'], desc: '九头蛇能量获取数量 ^1.1。', eff: 'hePow' },
  { id: 'NRT10-1', col: 1, row: 10, cost: 30, req: [], desc: '每秒获得 1% 重置时可获得的非递归能量。', eff: 'nePassive' },
  { id: 'NRC4', col: 2, row: 10, cost: 20, req: ['NRT10-1'], desc: '解锁非递归挑战4（反转研究）。', eff: 'ch4' },
  { id: 'NRC5', col: 3, row: 10, cost: 165, req: ['NRT10-1'], desc: '解锁非递归挑战5（对数运算）。', eff: 'ch5' },
  { id: 'NRC6', col: 4, row: 10, cost: 300, req: ['NRT10-1'], desc: '解锁非递归挑战6（极端束缚）。', eff: 'ch6' },
  { id: 'NRT11-1', col: 1, row: 11, cost: 1000, req: [], desc: '九头蛇溶液获取数量基于序数值 ^(1+log₁₀(序数值+10)/1e4)。', eff: 'solOrd' },
  { id: 'NRT12-1', col: 1, row: 12, cost: 10000, req: [], desc: '证明论重置后保留非递归研究树。', eff: 'keepTree', needProof: true }
]
export const TREE_BY_ID = Object.fromEntries(TREE.map((n) => [n.id, n]))
// 第 5~7 行的 3×3 区块：只统计第 1~3 列的购买
export const MID_ROWS = [5, 6, 7]
export const MID_COLS = [1, 2, 3]

// NRC4（反转研究）：挑战中始终拥有前 3 行研究且效果反转
export function treeHas(s, id) {
  if (s.ne.tree[id]) return true
  if (s.ne.chActive === 4) {
    const n = TREE_BY_ID[id]
    if (n && n.row <= 3) return true
  }
  return false
}
// 效果符号：NRC4 中前 3 行为 -1（乘数变除数、指数变倒数）
export function treeSign(s, id) {
  return s.ne.chActive === 4 && TREE_BY_ID[id] && TREE_BY_ID[id].row <= 3 ? -1 : 1
}

// 本次非递归重置经过的秒数
export function neElapsed(s) {
  return (Date.now() - (s.ne.startAt || Date.now())) / 1000
}

// 列预算：第5~7行（3×3 区块）同时只能买 budget 列（NRT8-1 → 2，NT5-U2 → 3）
export function colBudget(s) {
  let b = 1
  if (s.ne.tree['NRT8-1']) b = 2
  if (s.nt5.u['NT5-U2']) b = 3
  return b
}

export function treeAvailable(s, node) {
  if (s.ne.tree[node.id]) return true
  if (node.needProof && !s.unlock.proof) return false
  if (node.req.some((r) => !s.ne.tree[r])) return false
  // 第 n 行需要第 n-1 行至少购买 1 个
  if (node.row > 1 && !TREE.some((n) => n.row === node.row - 1 && s.ne.tree[n.id])) return false
  // 第 5~7 行的 3×3 区块：同时只能购买 budget 列
  if (MID_ROWS.includes(node.row) && MID_COLS.includes(node.col)) {
    const usedCols = new Set(TREE
      .filter((n) => MID_ROWS.includes(n.row) && MID_COLS.includes(n.col) && s.ne.tree[n.id])
      .map((n) => n.col))
    if (!usedCols.has(node.col) && usedCols.size >= colBudget(s)) return false
  }
  return true
}

export function buyTreeNode(s, node) {
  if (s.ne.tree[node.id]) return
  if (!treeAvailable(s, node)) return
  if (s.ne.theo.lt(node.cost)) return
  s.ne.theo = msub(s.ne.theo, node.cost)
  s.ne.tree[node.id] = true
  if (node.eff === 'gift') {
    s.ne.energy = madd(s.ne.energy, 100)
    s.he.dil.solution = madd(s.he.dil.solution, 100)
    if (s.he.dil.solution.gt(s.he.dil.best)) s.he.dil.best = s.he.dil.solution
  }
  emit(EVT.TOAST, { text: `研究树：${node.desc}`, cls: 'ms' })
}

// 无奖励重置：重置研究树并退还真论
export function refundTheo(s) {
  let total = MZERO
  for (const n of TREE) if (s.ne.tree[n.id]) total = madd(total, n.cost)
  s.ne.theo = madd(s.ne.theo, total)
  s.ne.tree = Object.create(null)
}

// ---- 获取倍率（供 derived / 生产使用）----
export function chTotal(s) {
  return s.ne.ch.reduce((a, b) => a + b, 0)
}

export function neGainMult(s) {
  if (!s.unlock.nonrec) return M(1)
  let m = M(1)
  if (treeHas(s, 'NRT4-1')) m = mmul(m, Math.pow(10, treeSign(s, 'NRT4-1')))
  if (treeHas(s, 'NRT6-1')) m = mmul(m, Math.pow(4, treeSign(s, 'NRT6-1')))
  if (treeHas(s, 'NRT7-1')) m = mmul(m, Math.pow(1 + Math.log10(neElapsed(s) + 10), treeSign(s, 'NRT7-1')))
  if (s.nt5 && s.nt5.u['NT5-U6']) m = mmul(m, 1 + Math.log10(neElapsed(s) + 10))
  if (s.pe && s.pe.parse[1] > 0) m = mmul(m, mpow(M('1e8'), s.pe.parse[1])) // KP
  if (chTotal(s) > 0) m = mmul(m, mpow(M(2), chTotal(s))) // 非递归挑战奖励
  return m
}

export function heGainMult(s) {
  if (!s.unlock.hydra) return M(1)
  const ch2 = s.ne.chActive === 2
  let mult = M(1)
  let expProd = 1
  if (s.ne.resets >= 1) mult = mmul(mult, mpow(M(4), s.ne.resets)) // M6-1
  if (s.up['U6-3'] > 0) mult = mmul(mult, 4) // U6-3：九头蛇能量获取 ×4
  if (s.up['U6-8'] > 0) mult = mmul(mult, madd(s.ne.total || MZERO, 1)) // U6-8：九头蛇能量获取 ×(累计非递归能量+1)
  if (s.up['NT4-U8'] > 0) mult = mmul(mult, 10) // NT4-U8：九头蛇能量获取 ×10
  if (treeHas(s, 'NRT3-1')) mult = mmul(mult, mpow(mpow(M('1e5'), 1.05), treeSign(s, 'NRT3-1')))
  if (treeHas(s, 'NRT5-1')) mult = mmul(mult, mpow(mpow(M(35), 1.05), treeSign(s, 'NRT5-1')))
  if (treeHas(s, 'NRT2-2')) mult = mmul(mult, mpow(mpow(madd(s.he.dil.solution, 1), 0.1), treeSign(s, 'NRT2-2')))
  if (treeHas(s, 'NRT9-2')) expProd *= Math.pow(1.1, treeSign(s, 'NRT9-2'))
  if (s.pe && s.pe.parse[0] > 0) mult = mmul(mult, mpow(M('1e10'), s.pe.parse[0])) // PA
  if (chTotal(s) > 0) mult = mmul(mult, mpow(M(2), chTotal(s))) // 非递归挑战奖励
  if (ch2) {
    const neN = Math.min(1e300, mToNum(s.ne.energy))
    expProd = Math.min(expProd, Math.log10(neN + 10) / 1000)
  }
  let m = expProd === 1 ? mult : mpow(mult, expProd)
  if (ch2 && m.gt(madd(s.ne.energy, 1))) m = madd(s.ne.energy, 1)
  return m
}

export function applyHeBonus(s, amount) {
  return mmul(amount, heGainMult(s))
}

// ---- 序数速度贡献 ----
addOrdMult((s) => {
  if (!s.unlock.nonrec) return M(1)
  let m = M(1)
  if (s.up['U6-1'] > 0) m = mmul(m, 4) // U6-1：序数值获取速度 ×4
  if (s.up['U6-6'] > 0) m = mmul(m, madd(s.ne.total || MZERO, 1)) // U6-6：序数值获取速度 ×(累计非递归能量+1)
  return m
})
addOrdExp((s) => {
  if (!s.unlock.nonrec) return 1
  let e = 1
  if (s.ne.resets >= 1) e *= 1 + 0.01 * s.ne.resets
  if (treeHas(s, 'NRT6-2')) e += 0.01 * s.ne.theo.toNumber() * treeSign(s, 'NRT6-2')
  return e
})

// NRT1-2 全局速度 ×2（NRC4 中反转）
addOrdMult((s) => (treeHas(s, 'NRT1-2') ? mpow(M(2), treeSign(s, 'NRT1-2')) : M(1)))

// ---- 生产 ----
// NRT5-2：每秒基于 floor(log₁₀(非递归能量+10)) 获得非递归理论；NRT7-2：重置时间提高该效果
// （NRC4 反转期间不提供被动理论）
addProducer((s, _d, dt) => {
  if (!s.unlock.nonrec || !treeHas(s, 'NRT5-2') || s.ne.chActive === 4) return
  const neN = Math.min(1e300, mToNum(s.ne.energy))
  let rate = Math.floor(Math.log10(neN + 10))
  if (rate <= 0) return
  if (treeHas(s, 'NRT7-2')) rate *= 1 + Math.log10(neElapsed(s) + 10)
  s.ne.theo = madd(s.ne.theo, rate * dt)
})

// NRT10-1：每秒获得 1% 重置时可获得的非递归能量
addProducer((s, _d, dt) => {
  if (!s.unlock.nonrec || !s.ne.tree['NRT10-1']) return
  const g = nonrecPreview(s)
  if (g.gt(0)) {
    const rateSec = mmul(g, 0.01)
    const amt = mmul(rateSec, dt)
    s.ne.energy = madd(s.ne.energy, amt)
    s.ne.total = madd(s.ne.total || MZERO, amt)
    s.res.rate.ne = rateSec
  }
})

// ---- 重置按钮 ----
addResetBtn({
  type: 'nonrec', label: '非递归重置', cls: 'reset-nonrec', order: 20,
  show: (s) => s.unlock.nonrec,
  gainText: (s) => `+${fmtM(nonrecPreview(s))}`,
  canReset: (s) => canNonrecReset(s) && nonrecPreview(s).gte(1),
  onClick: (s) => doNonrecReset(s, true)
})

// 组选项卡在 index.js 注册
