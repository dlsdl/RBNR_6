// dilute.js —— 第5层 · 稀释
// 选择溶剂并提升等级后进入稀释：重新开始第5层进度（升级/能量/引擎值，退出后恢复），
// 序数到达 ω^ω 手动退出获得九头蛇溶液（数量不叠加，取较高者），并遭受所选溶剂的削弱。
// 溶剂1-6 上限10级，溶剂7-9 上限1级。
import { M, MZERO, MONE, mdiv, mpow, mmul, madd, mlog10, mToNum, fmtM } from '../core/metanum.js'
import { addProducer, getState } from '../core/engine.js'
import { getState as getS } from '../core/engine.js'
import { addTab } from '../ui/tabs.js'
import { el } from '../ui/dom.js'
import { emit, EVT } from '../core/events.js'
import { baseOf, ordV, addOrdMult, addOrdExp } from '../core/ordinal.js'
import { encode, decode } from '../core/save.js'
import { treeHas, treeSign } from './nonrec/core.js'

const SOLVENTS = [
  { name: '溶剂1 · 时间黑洞', max: 10, desc: '序数值获取速度 ÷5^等级。' },
  { name: '溶剂2 · 阿尔兹海默症', max: 10, desc: '九头蛇升级成本 ^(1.15^等级)。' },
  { name: '溶剂3 · 地球爆炸', max: 10, desc: (l) => `进入稀释后限时 ${Math.pow(100, 1 - 0.08 * l)} 秒后强行退出且本次稀释没有奖励。` },
  { name: '溶剂4 · 数论地狱', max: 10, desc: '数论研究4的效果 ^(1-0.2×等级)（从乘以 τ₄ 逐渐变成除以 τ₄）。' },
  { name: '溶剂5 · 朊病毒噩梦', max: 10, desc: '每秒产生 (1+0.01×等级)^稀释中时间 - 1 朊病毒，朊病毒数超过序数值后强行退出且无奖励。' },
  { name: '溶剂6 · 核食惊魂', max: 10, desc: '序数值获取速度 ^(1-0.1×等级)。' },
  { name: '溶剂7 · 天堂已满', max: 1, desc: '选用后九头蛇引擎无效。' },
  { name: '溶剂8 · 坠毁', max: 1, desc: '选用后进入稀释超过 5 秒后无法获得九头蛇能量。' },
  { name: '溶剂9 · 天启', max: 1, desc: '选用后所有溶剂等级开到最大，全局速度 ÷1000。' }
]

function snapshotLayer5(s) {
  const up = {}
  for (const id of Object.keys(s.up)) if (/^(U5-|U5H-|NT4-)/.test(id)) up[id] = s.up[id]
  return {
    up,
    he: { energy: s.he.energy, total: s.he.total, trans: s.he.trans, asc: s.he.asc, beyond: s.he.beyond, rebirth: s.he.rebirth, heads: s.he.heads, chops: s.he.chops, chopsTotal: s.he.chopsTotal, hydra: s.he.hydra, autoChop: s.he.autoChop },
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
  s.nt4 = snap.nt4
  s.unlock.nt4 = snap.unlock.nt4
  s.unlock.hydraGame = snap.unlock.hydraGame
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

// NT4 效果倍率（溶剂4）
export function nt4Mult(s) {
  if (!s.he.dil.active) return 1
  const l = effLevel(s, 3)
  return l > 0 ? Math.pow(1 - 0.2 * l, 1) : 1
}

export function enterDilution(s) {
  if (s.he.dil.active || !s.unlock.dilute) return
  if (!s.he.dil.solvents.some((v) => v > 0)) return
  s.he.dil.snap = encode(snapshotLayer5(s))
  s.he.dil.active = true
  s.he.dil.enteredAt = Date.now()
  s.he.dil.prions = 0
  s.he.dil.solution = MZERO
  // 重新开始第5层进度
  for (const id of Object.keys(s.up)) if (/^(U5-|U5H-|NT4-)/.test(id)) s.up[id] = 0
  s.he.energy = MZERO
  s.he.total = MZERO
  s.he.trans = MZERO; s.he.asc = MZERO; s.he.beyond = MZERO; s.he.rebirth = MZERO
  s.he.heads = MZERO; s.he.chops = MZERO; s.he.chopsTotal = MZERO; s.he.hydra = 1; s.he.autoChop = false
  s.unlock.nt4 = false
  s.unlock.hydraGame = false
  s.nt4 = { x: MZERO, a: MZERO, b: MONE, c: MONE }
  emit(EVT.TOAST, { text: '进入稀释：溶剂已注入，第5层进度重新开始。' })
}

// 九头蛇溶液获取量 = 2^(溶剂1-6总等级) × 100^(溶剂7-9总等级) × max(序数值/底数^底数, 1)^(1/16)，硬上限 1e25
// 研究树修正：NRT2-1 硬上限改软上限（超出部分 ^0.5）；NRT6-3 ×1.2^1.01；NRT9-1 ^1.02；
// NRT11-1 基于序数值 ^(1+log₁₀(序数值+10)/1e4)；NRT7-3 重置时间提高；Z2 解析 ^1.05^成功次数；
// NRC5 取 log₁₀(原公式+10)；NRC6 无法获取；NRC4 前三行研究效果反转。
function solutionGain(s) {
  if (s.ne && s.ne.chActive === 6) return MZERO
  const b = baseOf(s)
  const low = [0, 1, 2, 3, 4, 5].reduce((a, i) => a + effLevel(s, i), 0)
  const high = [6, 7, 8].reduce((a, i) => a + effLevel(s, i), 0)
  const ratio = mdiv(s.ord.value, mpow(M(b), M(b)))
  let base = ratio.gt(1) ? mpow(ratio, 1 / 16) : M(1)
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
  const CAP = M('1e25')
  if (g.gt(CAP)) {
    if (treeHas(s, 'NRT2-1')) g = mpow(mmul(g, CAP), 0.5) // 软上限
    else g = CAP
  }
  return g
}

function exitDilution(s, rewarded) {
  if (!s.he.dil.active) return
  if (rewarded) {
    const g = solutionGain(s)
    s.he.dil.solution = g
    if (g.gt(s.he.dil.best)) s.he.dil.best = g
    emit(EVT.TOAST, { text: `退出稀释：获得 ${fmtM(g)} 九头蛇溶液。` })
  } else {
    emit(EVT.TOAST, { text: '稀释被强行中断，本次没有奖励。' })
  }
  restoreLayer5(s, decode(s.he.dil.snap))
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
    let limit = Math.pow(100, 1 - 0.08 * l3)
    if (s.ne.chActive === 3) limit /= 5
    if (s.ne.resets >= 4) limit += s.ne.resets
    if (t > limit) exitDilution(s, false)
  }
  // 溶剂5：朊病毒
  const l5 = effLevel(s, 4)
  if (l5 > 0) {
    d_.prions = Math.max(0, Math.pow(1 + 0.01 * l5, t) - 1)
    if (d_.prions > mToNum(s.ord.value)) exitDilution(s, false)
  }
  // 溶剂8：超过5秒无法获得九头蛇能量（he.js 的 dilBlocksHe 检查）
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
    '<h2>稀释</h2><div class="tab-quote">至少选择一个溶剂并提升它的等级以进入稀释。</div>')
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
      r.desc.innerHTML = typeof r.sv.desc === 'function' ? r.sv.desc(lv) : r.sv.desc
      r.card.classList.toggle('active', lv > 0)
    }
  }
}

// 九头蛇溶液效果：序数值获取速度 ×(溶液+1)
addOrdMult((s) => (s.he.dil.solution.gt(0) ? madd(s.he.dil.solution, 1) : M(1)))
