// dilute.js —— 第5层 · 稀释
// 选择溶剂并提升等级后进入稀释：重新开始第5层进度（升级/能量/引擎值，退出后恢复），
// 序数到达 ω^ω 手动退出获得九头蛇溶液（数量不叠加，取较高者），并遭受所选溶剂的削弱。
// 溶剂1-6 上限10级，溶剂7-9 上限1级。
// 溶液升级 U5D-1~4：到达九头蛇溶液需求后可购买，不消耗溶液。
import { M, MZERO, MONE, mdiv, msub, mpow, mmul, madd, mlog10, mToNum, fmtM } from '../../core/metanum.js'
import { addProducer, getState } from '../../core/engine.js'
import { getState as getS } from '../../core/engine.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'
import { baseOf, ordV, addOrdMult, addOrdExp, hydraCumOrd } from '../../core/ordinal.js'
import { encode, decode } from '../../core/save.js'
import { treeHas, treeSign } from '../g6/core.js'
import { effect as unocfEffect, prionEffectNum } from '../g6/unocf.js'

const SOLVENTS = [
  { name: '溶剂1 · 时间黑洞', max: 10, desc: '序数值获取速度 ÷5^等级。' },
  { name: '溶剂2 · 阿尔兹海默症', max: 10, desc: '九头蛇升级成本 ^(1.15^等级)。' },
  { name: '溶剂3 · 地球爆炸', max: 10, desc: (l) => `进入稀释后限时 ${Math.pow(100, 1 - 0.06 * l).toFixed(2)}  秒后强行退出且本次稀释没有奖励。` },
  { name: '溶剂4 · 数论地狱', max: 10, desc: '数论研究4的效果 ^(1-0.2×等级)（从乘以 τ₄ 逐渐变成除以 τ₄）。' },
  { name: '溶剂5 · 朊病毒噩梦', max: 10, desc: '每秒产生 (1+0.01×等级)^稀释中时间-1 朊病毒，超过序数值后强行退出。' },
  { name: '溶剂6 · 核食惊魂', max: 10, desc: '序数值获取速度 ^(1-0.1×等级)。' },
  { name: '溶剂7 · 天堂已满', max: 1, desc: '选用后九头蛇引擎无效。' },
  { name: '溶剂8 · 坠毁', max: 1, desc: '选用后进入稀释超过 5 秒后无法获得九头蛇能量。' },
  { name: '溶剂9 · 天启', max: 1, desc: '选用后所有溶剂等级开到最大，全局速度 ÷1000。' }
]

// ---- 溶液升级（U5D，到达需求后可购买且不消耗溶液） ----
const SOLU_UPGRADES = [
  { id: 'U5D-1', cost: '1e6', desc: '朊病毒增加序数值获取速度 ×(1+log₁₀(朊病毒+1))，且不再因朊病毒超过序数值而强行退出；稀释外每秒也获得 1.1^本次九头蛇重置时间-1 朊病毒。' },
  { id: 'U5D-2', cost: '1e9', desc: '朊病毒获取速度底数 ×(1+九头蛇溶液^0.2)。' },
  { id: 'U5D-3', cost: '1e12', desc: '朊病毒获取速度底数 ^log₁₀(九头蛇能量+10)³。' },
  { id: 'U5D-4', cost: '1e15', desc: '朊病毒获取速度底数 ^log₁₀(九头蛇的头+10)。' }
]
const suOwned = (s, id) => (s.up[id] || 0) > 0

// ---- 朊病毒（全程 MetaNum，无 1e300 上限） ----
// U5D-2 / U5D-3 / U5D-4：朊病毒获取速度底数乘数
function prionBaseMult(s) {
  let m = MONE
  if (suOwned(s, 'U5D-2')) m = mmul(m, madd(MONE, mpow(s.he.dil.solution, 0.2)))
  if (suOwned(s, 'U5D-3')) m = mpow(m, mpow(mlog10(madd(s.he.energy, 10)), 3))
  if (suOwned(s, 'U5D-4')) m = mpow(m, mpow(mlog10(madd(s.he.heads, 10)), 1))
  return m
}
// 朊病毒增长底数：稀释中为 (1+0.01×溶剂5等级)×乘数；稀释外为 1.1×乘数
function prionBase(s, l = effLevel(s, 4)) {
  const k = s.he.dil.active ? madd(MONE, 0.01 * l) : M(1.1)
  return mmul(k, prionBaseMult(s))
}
// 每秒朊病毒增长量 = 底数^(t×UNOCF 指数) - 1
function prionRate(s, t, l = effLevel(s, 4)) {
  const r = msub(mpow(prionBase(s, l), t * prionEffectNum(s)), MONE)
  return r.gt(0) ? r : MZERO
}

// 当前溶剂效果文本（用于卡片展示）
function solventEffectText(s, i, l) {
  if (l <= 0) return '未启用'
  switch (i) {
    case 0: return `序数值获取速度 ÷${fmtM(mpow(M(solvent1Base(s)), l))}`
    case 1: return `九头蛇升级成本 ^${Math.pow(1.15, l).toFixed(2)}`
    case 2: return `进入 ${Math.pow(100, 1 - 0.06 * l).toFixed(2)} 秒后强制退出（无奖励）`
    case 3: return `数论研究4 效果 ^${solvent4Exp(s).toFixed(2)}`
    case 4: return `每秒朊病毒增长底数 ${fmtM(prionBase(s, l))}；超过序数值时强制退出`
    case 5: return `序数值获取速度 ^${(1 - 0.1 * l).toFixed(2)}`
    case 6: return '九头蛇引擎无效'
    case 7: return '进入 5 秒后无法获得九头蛇能量'
    case 8: return '所有溶剂等级开到最大，全局速度 ÷1000'
    default: return ''
  }
}

function snapshotLayer5(s) {
  const up = {}
  for (const id of Object.keys(s.up)) if (/^(U5-|U5H-|NT4-)/.test(id)) up[id] = s.up[id]
  return {
    up,
    hydraGain: hydraCumOrd(s),
    he: { energy: s.he.energy, total: s.he.total, trans: s.he.trans, asc: s.he.asc, beyond: s.he.beyond, rebirth: s.he.rebirth, heads: s.he.heads, chops: s.he.chops, chopsTotal: s.he.chopsTotal, hydra: s.he.hydra, autoChop: s.he.autoChop, hydraTree: s.he.hydraTree },
    nt4: s.nt4,
    nt4Up: Object.keys(s.up).filter((id) => /^NT4-/.test(id)).map((id) => [id, s.up[id]]),
    unlock: { nt4: s.unlock.nt4, hydraGame: s.unlock.hydraGame }
  }
}

function restoreLayer5(s, snap) {
  for (const id of Object.keys(s.up)) if (/^(U5-|U5H-|NT4-)/.test(id)) s.up[id] = 0
  for (const [id, v] of Object.entries(snap.up)) s.up[id] = v
  s.he.energy = snap.he.energy
  s.he.total = snap.he.total
  s.he.trans = snap.he.trans
  s.he.asc = snap.he.asc
  s.he.beyond = snap.he.beyond
  s.he.rebirth = snap.he.rebirth
  s.he.heads = snap.he.heads
  s.he.chops = snap.he.chops
  s.he.chopsTotal = snap.he.chopsTotal
  s.he.hydra = snap.he.hydra
  s.he.autoChop = snap.he.autoChop
  s.he.hydraTree = snap.he.hydraTree || null
  s.nt4 = snap.nt4
  s.unlock.nt4 = snap.unlock.nt4
  s.unlock.hydraGame = snap.unlock.hydraGame
  if (snap.hydraGain != null) s.ord.hydraGain = snap.hydraGain
}

// NRC1（突变）：稀释等级被锁定在 [10, 1+完成次数, 10, 10, 10, 9, 1, 0, 0]
const nrc1Lock = (s) => [10, 1 + (s.ne.ch[0] || 0), 10, 10, 10, 9, 1, 0, 0]

export function solventsMaxed(s) {
  // 溶剂9：所有溶剂等级开到最大（NRC1 锁定表不含溶剂9）
  return s.ne.chActive !== 1 && (s.he.dil.solvents[8] || 0) > 0
}
function effLevel(s, i) {
  if (s.ne && s.ne.chActive === 1) return nrc1Lock(s)[i]
  if (solventsMaxed(s)) return SOLVENTS[i].max
  return s.he.dil.solvents[i] || 0
}

// 溶剂7：天堂已满——选用后九头蛇引擎无效
export function dilBlocksEngine(s) {
  return s.he.dil.active && effLevel(s, 6) > 0
}

// 溶剂1 除数底数：基础 5；NRT5-3 变 3；NRC3 强化稀释变 20（NRC4 反转时同取 20）
function solvent1Base(s) {
  if (s.ne && s.ne.chActive === 3) return 20
  if (treeHas(s, 'NRT5-3')) return s.ne.chActive === 4 ? 20 : 3
  return 5
}

// 本次非递归重置经过的秒数（NRT7-3 用）
function neElapsed(s) {
  return (Date.now() - (s.ne.startAt || Date.now())) / 1000
}

// U5 成本倍率（溶剂2）
export function heCostMult(s) {
  if (!s.he.dil.active) return 1
  const l = effLevel(s, 1)
  return l > 0 ? Math.pow(1.15, l) : 1
}

// 溶剂8：进入稀释超过 5 秒后无法获得九头蛇能量
export function dilBlocksHe(s) {
  if (!s.he.dil.active || (s.he.dil.solvents[7] || 0) === 0) return false
  return (Date.now() - s.he.dil.enteredAt) / 1000 > 5
}

// 溶剂4（数论地狱）指数：1 - 0.2×等级（M6-3 后减益变为 1 - 0.1×等级）
function solvent4Exp(s) {
  const l = effLevel(s, 3)
  if (l <= 0) return 1
  const step = s.ne && s.ne.resets >= 3 ? 0.1 : 0.2
  return 1 - step * l
}

// NT4 效果指数（溶剂4 把 τ₄ 的效果 ^(1-0.2×等级) / M6-3 后 ^(1-0.1×等级)）
export function nt4Mult(s) {
  if (!s.he.dil.active) return 1
  return solvent4Exp(s)
}

export function enterDilution(s) {
  if (s.he.dil.active || !s.unlock.dilute) return
  if (!s.he.dil.solvents.some((v) => v > 0)) return
  s.he.dil.snap = encode(snapshotLayer5(s))
  s.he.dil.active = true
  s.he.dil.enteredAt = Date.now()
  // 朊病毒：U5D-1 让朊病毒成为永久资源（稀释外也持续增长），进入时保留；否则本次稀释从 0 开始
  if (!suOwned(s, 'U5D-1')) s.he.dil.prions = MZERO
  // 重新开始第5层进度（U5-2 / U5-3 / U5-13 / U5-16 保留）
  const KEEP_DILUTE = new Set(['U5-2', 'U5-3', 'U5-13', 'U5-16'])
  for (const id of Object.keys(s.up)) {
    if (/^(U5-|U5H-|NT4-)/.test(id) && !KEEP_DILUTE.has(id)) s.up[id] = 0
  }
  s.ord.value = MZERO
  s.ord.hydraGain = MZERO
  s.he.energy = MZERO
  s.he.total = MZERO
  s.he.trans = MZERO; s.he.asc = MZERO; s.he.beyond = MZERO; s.he.rebirth = MZERO
  s.he.heads = MZERO; s.he.chops = MZERO; s.he.chopsTotal = MZERO; s.he.hydra = 1; s.he.autoChop = false; s.he.hydraTree = null
  // 数论研究4 由加粗升级 U5-13 解锁（进入稀释保留），在稀释中保持开放以便溶剂4（数论地狱）生效
  if (s.up['U5-13'] > 0) s.unlock.nt4 = true
  s.unlock.hydraGame = false
  s.nt4 = { x: MZERO, a: MZERO, b: MONE, c: MONE }
  emit(EVT.TOAST, { text: '进入稀释：溶剂已注入。' })
}

// 九头蛇溶液获取量 = 2^(溶剂1-6总等级) × 100^(溶剂7-9总等级) × max(序数值/底数^底数, 1)^指数（基础 1/16，U6-5 改 1/8，U6-7 改 1/4）
// 研究树修正：NRT2-1 硬上限改软上限（超出部分 ^0.5）；NRT6-3 ×1.2^1.01；NRT9-1 ^1.02；
// NRT11-1 基于序数值 ^(1+log₁₀(序数值+10)/1e4)；NRT7-3 重置时间提高；Z2 解析 ^1.05^成功次数；
// NRC5 取 log₁₀(原公式+10)；NRC6 无法获取；NRC4 前三行研究效果反转。
export function solutionGain(s) {
  if (s.ne && s.ne.chActive === 6) return MZERO
  const b = baseOf(s)
  const low = [0, 1, 2, 3, 4, 5].reduce((a, i) => a + effLevel(s, i), 0)
  const high = [6, 7, 8].reduce((a, i) => a + effLevel(s, i), 0)
  const ratio = mdiv(s.ord.value, mpow(M(b), M(b)))
  const ordExp = s.up['U6-7'] > 0 ? 1 / 4 : (s.up['U6-5'] > 0 ? 1 / 8 : 1 / 16)
  let base = ratio.gt(1) ? mpow(ratio, ordExp) : M(1)
  if (treeHas(s, 'NRT11-1') && s.ord.value.gt(0)) {
    const p = (1 + Math.log10(mToNum(s.ord.value) + 10) / 1e4) * treeSign(s, 'NRT11-1')
    base = mpow(base, p)
  }
  let g = mmul(mmul(mpow(M(2), low), mpow(M(100), high)), base)
  if (treeHas(s, 'NRT6-3')) g = mmul(g, mpow(mpow(M(1.2), 1.01), treeSign(s, 'NRT6-3')))
  if (treeHas(s, 'NRT9-1')) g = mpow(g, 1.02 * treeSign(s, 'NRT9-1'))
  if (treeHas(s, 'NRT7-3')) g = mmul(g, Math.pow(1 + Math.log10(neElapsed(s) + 10), treeSign(s, 'NRT7-3')))
  if (s.pe && s.pe.parse[4] > 0) g = mpow(g, Math.pow(1.05, s.pe.parse[4])) // Z2
  if (s.ne && s.ne.chActive === 5) g = mlog10(madd(g, 10))
  const CAP = M('1e30')
  if (g.gt(CAP)) {
    if (treeHas(s, 'NRT2-1')) g = mpow(mmul(g, CAP), 0.5) // 软上限
    else g = CAP
  }
  // UNOCF 推演效果：九头蛇溶液获取量
  return mmul(g, unocfEffect(s))
}

function exitDilution(s, rewarded) {
  if (!s.he.dil.active) return
  if (rewarded) {
    const g = solutionGain(s)
    // 九头蛇溶液不叠加：获得量超过当前数量时才更新
    if (g.gt(s.he.dil.solution)) s.he.dil.solution = g
    if (g.gt(s.he.dil.best)) s.he.dil.best = g
    emit(EVT.TOAST, { text: `退出稀释：获得 ${fmtM(g)} 九头蛇溶液。` })
  } else {
    emit(EVT.TOAST, { text: '稀释被强行中断，本次没有奖励。' })
  }
  const dilOrdGain = s.ord.hydraGain || MZERO
  const snap = decode(s.he.dil.snap)
  restoreLayer5(s, snap)
  s.ord.hydraGain = madd(snap.hydraGain || MZERO, dilOrdGain)
  s.he.dil.active = false
  s.he.dil.snap = null
}

// ---- 稀释中的推进与强行退出 ----
addProducer((s, _d, dt) => {
  if (!s.he.dil.active) return
  const d_ = s.he.dil
  const t = (Date.now() - d_.enteredAt) / 1000
  // 溶剂3：限时（M6-4：非递归重置每次 +1 秒；NRC3：时间 ÷5）
  const l3 = effLevel(s, 2)
  if (l3 > 0) {
    let limit = Math.pow(100, 1 - 0.06 * l3)
    if (s.ne.chActive === 3) limit /= 5
    if (s.ne.resets >= 4) limit += s.ne.resets
    if (t > limit) exitDilution(s, false)
  }
  // 溶剂5：朊病毒（U5D-1 免疫“超过序数值强行退出”，并保留稀释外累积的朊病毒）
  const l5 = effLevel(s, 4)
  if (l5 > 0) {
    d_.prions = madd(d_.prions, mmul(prionRate(s, t), dt))
    if (!suOwned(s, 'U5D-1') && d_.prions.gt(s.ord.value)) exitDilution(s, false)
  }
  // 溶剂8：超过5秒无法获得九头蛇能量（he.js 的 dilBlocksHe 检查）
})

// U5D-1：稀释外每秒也获得 1.1^本次九头蛇重置时间-1 朊病毒
addProducer((s, _d, dt) => {
  if (s.he.dil.active || !suOwned(s, 'U5D-1')) return
  const t = Math.max(0, (Date.now() - (s.he.lastResetAt || Date.now())) / 1000)
  s.he.dil.prions = madd(s.he.dil.prions, mmul(prionRate(s, t), dt))
})

// 溶剂1 / 9：序数值获取速度（乘数项）
addOrdMult((s) => {
  if (!s.he.dil.active) return M(1)
  let m = M(1)
  const l1 = effLevel(s, 0)
  if (l1 > 0) m = mmul(m, mpow(M(solvent1Base(s)), -l1)) // 时间黑洞
  if (solventsMaxed(s)) m = mmul(m, 0.001) // 天启：全局速度 ÷1000
  return m
})

// 溶剂6：序数值获取速度 ^(1-0.1×等级)（指数项）
addOrdExp((s) => {
  if (!s.he.dil.active) return 1
  const l6 = effLevel(s, 5)
  return l6 > 0 ? 1 - 0.1 * l6 : 1
})

// ---- 选项卡 ----
export function mountDilution(root) {
  root.insertAdjacentHTML('beforeend',
    '<h2>稀释</h2><div class="tab-quote">至少选择一个溶剂并提升它的等级以进入稀释。</div><div>进入稀释后将重置九头蛇升级和引擎（U5-2/3/13/16除外），退出后恢复。稀释中数论研究3失效。</div>')
  const info = el('div', 'kv', '')
  const enterBtn = el('button', 'special-btn', '进入稀释')
  enterBtn.addEventListener('click', () => enterDilution(getS()))
  const exitBtn = el('button', 'btn', '退出稀释（序数到达 ω^ω 才有奖励）')
  exitBtn.addEventListener('click', () => {
    const s = getS()
    if (!s.he.dil.active) return
    exitDilution(s, s.ord.value.gte(ordV.omegaOmega(baseOf(s))))
  })
  const resetSolvBtn = el('button', 'btn', '重置所有溶剂等级')
  resetSolvBtn.addEventListener('click', () => {
    const s = getS()
    if (s.he.dil.active) return
    s.he.dil.solvents = [0, 0, 0, 0, 0, 0, 0, 0, 0]
    emit(EVT.TOAST, { text: '所有溶剂等级已重置为 0。' })
  })
  root.append(info, enterBtn, exitBtn, resetSolvBtn)
  root.appendChild(el('h3', '', '溶剂'))
  const grid = el('div', 'buy-grid')
  grid.style.setProperty('--cols', '3')
  const refs = SOLVENTS.map((sv, i) => {
    const card = el('div', 'buy-card')
    const title = el('div', 'buy-title', sv.name)
    const desc = el('div', 'buy-desc', typeof sv.desc === 'function' ? sv.desc(0) : sv.desc)
    const slider = el('input', 'solvent-slider')
    slider.type = 'range'
    slider.min = '0'
    slider.max = String(sv.max)
    slider.value = '0'
    slider.addEventListener('input', () => {
      const s = getS()
      if (!s.he.dil.active) s.he.dil.solvents[i] = Number(slider.value)
    })
    card.append(title, desc, slider)
    grid.appendChild(card)
    return { sv, i, card, desc, slider }
  })
  root.appendChild(grid)
  root.appendChild(el('h3', '', '溶液升级（到达需求后可购买，不消耗溶液）'))
  const uGrid = el('div', 'buy-grid')
  uGrid.style.setProperty('--cols', '2')
  const uRefs = SOLU_UPGRADES.map((u) => {
    const card = el('div', 'buy-card')
    const title = el('div', 'buy-title', `${u.id} · 需要 ${u.cost} 九头蛇溶液`)
    const desc = el('div', 'buy-desc', u.desc)
    const btn = el('button', 'btn', '')
    btn.addEventListener('click', () => {
      const s = getS()
      if (suOwned(s, u.id)) return
      if (!s.he.dil.solution.gte(M(u.cost))) return
      s.up[u.id] = 1
      emit(EVT.TOAST, { text: `已购买 ${u.id}。`, cls: 'ms' })
    })
    card.append(title, desc, btn)
    uGrid.appendChild(card)
    return { u, card, desc, btn }
  })
  root.appendChild(uGrid)
  return (s) => {
    const d_ = s.he.dil
    const b = baseOf(s)
    info.innerHTML = d_.active
      ? `稀释中（${((Date.now() - d_.enteredAt) / 1000).toFixed(1)} 秒）｜ 本次可获得九头蛇溶液：<b>${fmtM(solutionGain(s))}</b> ｜ 最佳：${fmtM(d_.best)}<br/>`
        + `序数值：${fmtM(s.ord.value)}（需求 ω^ω = ${fmtM(ordV.omegaOmega(b))}）｜ 朊病毒：${fmtM(d_.prions)}`
      : `未稀释 ｜ 当前九头蛇溶液：<b>${fmtM(d_.solution)}</b> ｜ 最佳：${fmtM(d_.best)}<br/>`
        + `若现在进入稀释，序数到达 ω^ω 后退出可获得：<b>${fmtM(solutionGain(s))}</b> 九头蛇溶液<br/>`
        + `效果：序数值获取速度 ×(九头蛇溶液+1)。`
    enterBtn.style.display = d_.active ? 'none' : ''
    exitBtn.style.display = d_.active ? '' : 'none'
    resetSolvBtn.style.display = d_.active ? 'none' : ''
    for (const r of refs) {
      const lv = solventsMaxed(s) ? r.sv.max : (d_.solvents[r.i] || 0)
      r.slider.value = String(lv)
      // 溶剂9 触发“全部最大”后仍可拖回 0，其余溶剂此时锁定为最大
      r.slider.disabled = d_.active || (solventsMaxed(s) && r.i !== 8)
      const baseDesc = typeof r.sv.desc === 'function' ? r.sv.desc(lv) : r.sv.desc
      r.desc.innerHTML = `<b>等级：${lv}/${r.sv.max}</b><br/>`
        + `${baseDesc}<br/><b>当前效果：</b>${solventEffectText(s, r.i, lv)}`
      r.card.classList.toggle('active', lv > 0)
    }
    for (const r of uRefs) {
      const has = suOwned(s, r.u.id)
      const reach = s.he.dil.solution.gte(M(r.u.cost))
      r.btn.disabled = has || !reach
      r.btn.textContent = has ? '已购买' : (reach ? '购买（不消耗溶液）' : `需要 ${r.u.cost}`)
      r.card.classList.toggle('active', has)
      r.desc.innerHTML = `${r.u.desc}<br/><b>当前效果：</b>${solutionUpEffectText(s, r.u.id)}`
    }
  }
}

// U5D-1：朊病毒增加序数值获取速度 ×(1+log₁₀(朊病毒+1))
addOrdMult((s) => {
  if (!suOwned(s, 'U5D-1') || !s.he.dil.prions.gt(0)) return M(1)
  return madd(MONE, mlog10(madd(s.he.dil.prions, 1)))
})

// 溶液升级当前效果文本
function solutionUpEffectText(s, id) {
  if (!suOwned(s, id)) return '未购买'
  switch (id) {
    case 'U5D-1': {
      const mult = madd(MONE, mlog10(madd(s.he.dil.prions, 1)))
      const rate = s.he.dil.active ? MZERO
        : prionRate(s, Math.max(0, (Date.now() - (s.he.lastResetAt || Date.now())) / 1000))
      return `序数值获取速度 ×${fmtM(mult)}；稀释外朊病毒${fmtM(s.he.dil.prions)}(+${fmtM(rate)}/秒)`
    }
    case 'U5D-2': return `朊病毒底数 ×${fmtM(madd(MONE, mpow(s.he.dil.solution, 0.2)))}`
    case 'U5D-3': return `朊病毒底数 ^${fmtM(mpow(mlog10(madd(s.he.energy, 10)), 3))}`
    case 'U5D-4': return `朊病毒底数 ^${fmtM(mpow(mlog10(madd(s.he.heads, 10)), 1))}`
    default: return ''
  }
}

// 九头蛇溶液效果：序数值获取速度 ×(溶液+1)
addOrdMult((s) => (s.he.dil.solution.gt(0) ? madd(s.he.dil.solution, 1) : M(1)))

addTab({ id: 'dilute', title: '稀释', parent: 'g5', order: 2, show: (s) => s.unlock.dilute, mount: mountDilution })
