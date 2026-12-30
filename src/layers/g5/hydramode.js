// hydramode.js —— 第5层 · Hydra模式（果报1次后解锁）
// 特殊九头蛇重置：序数值达到 4↑↑↑4 时重置第4层并获得充能九头蛇能量；
// p1/p2/p3/pω 系列合成与能量生产，以 ω / ω2 / ω3 / ω² 级运算加成序数获取。
import { M, MetaNum, MZERO, MONE, madd, mmul, mpow, fmtM } from '../../core/metanum.js'
import { addProducer, getState } from '../../core/engine.js'
import { addOrdMult, baseOf, HYDRA_MODE_REQ, BO_LIMIT } from '../../core/ordinal.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'
import { resetBms } from '../g4/bms.js'

export function resetHydraMode(s) {
  s.hm = {
    p1: [0, 0, 0, 0, 0], p2: [0, 0, 0, 0, 0], p3: [0, 0, 0, 0, 0], pw: 0,
    e1: MZERO, e2: MZERO, e3: MZERO, ew: MZERO
  }
}

// 特殊重置可用性
export function canHydraModeReset(s) {
  return s.gb.count >= 1 && !s.he.dil.active && s.ord.value.gte(HYDRA_MODE_REQ)
}

// HYDRA 基线的超运算等级（有限层 r0 顶项下标：E=1、F=2、G=3…；序数结构按 3 计）
const HYDRA_LEVEL = (() => {
  const a = M(HYDRA_MODE_REQ).array
  if (a.length > 1) return 3
  const r0 = a[0] || [0]
  for (let i = r0.length - 1; i >= 1; i--) if ((r0[i] || 0) > 0) return i
  return 3
})()

// 超运算等级 → 增益倍率（策划案：等级每有 1 倍率 +1，上限 ×1000；每有 ω 倍率 ×1000，上限 ×1E9）。
// 直接读 MetaNum 自身的结构（行系数 / r0 顶项），全程不经过 double 转换 ——
// 旧实现 mToNum(mlog10(v)) 对序数结构必然 Infinity，Infinity-Infinity=NaN 会砖存档。
function hyperLevelGain(v) {
  const x = M(v)
  if (x.isNaN()) return 1
  const a = x.array
  if (a.length > 1) {
    // 序数结构（ψ 污染后的常态）：顶行 [c | n + ω·k (+…)] 的级别即超运算等级
    const co = (a[a.length - 1] || []).slice(1)
    if ((co[2] || 0) > 0) return 1e9              // 等级已含 ω²：中段封顶（v ≥ BO 走 i100 分支）
    const n = Math.min(999, Math.max(0, co[0] || 0)) // 每有 1：倍率 +1
    const k = Math.min(3, Math.max(0, co[1] || 0))  // 每有 ω：倍率 ×1000
    return Math.max(1, Math.min(1e9, (1 + n) * Math.pow(1000, k)))
  }
  // 有限层（重生长早期）：r0 顶项下标相对 HYDRA 基线取差
  const r0 = a[0] || [0]
  let idx = 0
  for (let i = r0.length - 1; i >= 1; i--) { if ((r0[i] || 0) > 0) { idx = i; break } }
  return Math.max(1, Math.min(1000, 1 + Math.max(0, idx - HYDRA_LEVEL)))
}

// 充能九头蛇能量获取：首次 1；之后按序数值的超运算等级放大；到达 BO 后使用策划案公式
export function hydraModeGain(s) {
  if (s.he.modeResets === 0) return MONE
  const v = s.ord.value
  if (v.gte(BO_LIMIT)) {
    // 策划案：1E8×10^i100(序数值+4, 4)。i100 对 ψ 污染（含 ω·k 行）的序数会返回
    // null/NaN —— 钳回 4（增益 1E12），杜绝 NaN 能量砖存档
    let inv = M(4)
    try {
      const r = MetaNum.i100(madd(v, 4), 4)
      if (r != null && !M(r).isNaN()) inv = M(r)
    } catch { inv = M(4) }
    return mmul(M('1e8'), mpow(M(10), inv))
  }
  return M(hyperLevelGain(v))
}

export function doHydraModeReset(s) {
  if (!canHydraModeReset(s)) return
  const gain = hydraModeGain(s)
  s.he.energy = madd(s.he.energy, gain)
  s.he.total = madd(s.he.total, gain)
  s.he.modeResets++
  s.he.lastResetAt = Date.now()
  // 重置第4层（保留加粗解锁性升级）
  for (const id of Object.keys(s.up)) {
    if (/^U4-/.test(id) && !['U4-5', 'U4-6', 'U4-7', 'U4-8'].includes(id)) s.up[id] = 0
  }
  s.ord.value = MZERO
  s.ord.hydraGain = MZERO
  resetBms(s)
  emit(EVT.TOAST, { text: `Hydra模式重置：获得 ${fmtM(gain)} 充能九头蛇能量。`, cls: 'ms' })
}

// ---- p 系列 ----
const SERIES = [
  { key: 'p1', e: 'e1', baseCost: 1, method: 'aperiote', label: 'p1 · ω级运算' },
  { key: 'p2', e: 'e2', baseCost: 1e3, method: 'aperioexpande', label: 'p2 · ω2级运算' },
  { key: 'p3', e: 'e3', baseCost: 1e6, method: 'aperioexplode', label: 'p3 · ω3级运算' }
]
const TIER_RATE = [1, 3, 9, 27, 81]

function costOf(s, sr) {
  return mmul(M(sr.baseCost), mpow(1.4, s.hm[sr.key][0]))
}

function buyZero(s, sr) {
  const c = costOf(s, sr)
  if (s.he.energy.lt(c)) return
  s.he.energy = msubM(s.he.energy, c)
  s.hm[sr.key][0]++
}

function msubM(a, b) { return madd(a, M(b).neg()) }

function merge(s, sr, tier) {
  if (s.hm[sr.key][tier] < 2) return
  s.hm[sr.key][tier] -= 2
  s.hm[sr.key][tier + 1]++
}

function mergePw(s) {
  if (s.hm.p1[4] < 4 || s.hm.p2[4] < 4 || s.hm.p3[4] < 4) return
  s.hm.p1[4] -= 4; s.hm.p2[4] -= 4; s.hm.p3[4] -= 4
  s.hm.pw += 1
}

addProducer((s, _d, dt) => {
  if (!s.gb || s.gb.count < 1) return
  const psi = s.nt5.bmsLem && s.nt5.bmsLem[1] ? 2 : 1 // NT5-BMS 引理2：Hydra模式ψ效果增加
  for (const sr of SERIES) {
    let rate = 0
    for (let i = 0; i < 5; i++) rate += s.hm[sr.key][i] * TIER_RATE[i]
    const amt = mmul(rate * psi, dt)
    if (rate > 0) s.hm[sr.e] = madd(s.hm[sr.e], amt)
  }
  if (s.hm.pw > 0) s.hm.ew = madd(s.hm.ew, mmul(s.hm.pw * psi, dt))
})

// ψ 加成：以 p 能量为参数的超运算，缓存 250ms 避免每 tick 重算
let _psiCache = { at: 0, key: '', value: MONE }
function psiMult(s) {
  if (s.ord.value.lte(0)) return MONE
  const now = performance.now()
  const key = `${fmtM(s.ord.value, 4)}|${fmtM(s.hm.e1)}|${fmtM(s.hm.e2)}|${fmtM(s.hm.e3)}|${fmtM(s.hm.ew)}`
  if (now - _psiCache.at < 250 && _psiCache.key === key) return _psiCache.value
  let v = MONE
  for (const sr of SERIES) {
    const e = s.hm[sr.e]
    if (e.lte(0)) continue
    try {
      const r = M(s.ord.value)[sr.method](madd(e, 1))
      v = mmul(v, r)
    } catch { /* 忽略极端值 */ }
  }
  if (s.hm.ew.gt(0)) {
    try { v = mmul(v, M(s.ord.value).aperionate(madd(s.hm.ew, 1))) } catch { /* ignore */ }
  }
  if (v.isNaN()) v = MONE // 双保险：NaN 乘数会顺着 ordGain 毒化序数值
  _psiCache = { at: now, key, value: v }
  return v
}

addOrdMult((s) => {
  if (!s.gb || s.gb.count < 1) return MONE
  return psiMult(s)
})

// ---- UI ----
const ROMAN = ['0', '1', '2', '3', 'ω']

addTab({
  id: 'hydramode', title: 'Hydra模式', parent: 'g5', order: 3,
  show: (s) => s.gb.count >= 1,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>Hydra模式</h2><div class="tab-quote">赫拉克勒斯面对的不是九个头，而是不断重生的序列。</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    const specialBtn = el('button', 'special-btn', '特殊九头蛇重置')
    specialBtn.addEventListener('click', () => doHydraModeReset(getState()))
    root.appendChild(specialBtn)

    root.appendChild(el('h3', '', 'p 系列'))
    const grid = el('div', 'ch-grid')
    const refs = SERIES.map((sr) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${sr.label}</div><div class="ch-record"></div>`
      const buyBtn = el('button', 'btn', '购买 p(0)')
      buyBtn.addEventListener('click', () => buyZero(getState(), sr))
      card.appendChild(buyBtn)
      const mergeBtns = [0, 1, 2, 3].map((tier) => {
        const b = el('button', 'btn mini', `合成 ${ROMAN[tier]}→${ROMAN[tier + 1]}`)
        b.addEventListener('click', () => merge(getState(), sr, tier))
        card.appendChild(b)
        return { tier, b }
      })
      grid.appendChild(card)
      return { sr, card, record: card.querySelector('.ch-record'), buyBtn, mergeBtns }
    })
    const pwCard = el('div', 'ch-card')
    pwCard.innerHTML = '<div class="buy-title">pω(ω) · ω²级运算</div><div class="ch-record"></div>'
    const pwBtn = el('button', 'btn', '合成 pω(ω)（各消耗 4 个 ω 级）')
    pwBtn.addEventListener('click', () => mergePw(getState()))
    pwCard.appendChild(pwBtn)
    grid.appendChild(pwCard)
    root.appendChild(grid)

    return (s) => {
      const special = canHydraModeReset(s)
      specialBtn.disabled = !special
      specialBtn.textContent = `特殊九头蛇重置${special ? `（+${fmtM(hydraModeGain(s))}）` : '（需序数值达到 4↑↑↑4）'}`
      info.innerHTML = `充能九头蛇能量：<b>${fmtM(s.he.energy)}</b> ｜ 特殊重置次数：${s.he.modeResets}<br/>`
        + `p1 能量：${fmtM(s.hm.e1)} ｜ p2 能量：${fmtM(s.hm.e2)} ｜ p3 能量：${fmtM(s.hm.e3)} ｜ pω 能量：${fmtM(s.hm.ew)}<br/>`
        + `当前 ψ 序数乘数：×${fmtM(psiMult(s))}`
      for (const r of refs) {
        const cnt = s.hm[r.sr.key]
        r.record.innerHTML = cnt.map((n, i) => `p(${ROMAN[i]}):${n}`).join(' ｜ ')
        r.buyBtn.disabled = s.he.energy.lt(costOf(s, r.sr))
        r.buyBtn.textContent = `购买 p(0)（${fmtM(costOf(s, r.sr))}）`
        for (const m of r.mergeBtns) m.b.disabled = cnt[m.tier] < 2
      }
      pwCard.querySelector('.ch-record').innerHTML = `pω(ω)：${s.hm.pw} ｜ pω能量：${fmtM(s.hm.ew)}`
      pwBtn.disabled = !(s.hm.p1[4] >= 4 && s.hm.p2[4] >= 4 && s.hm.p3[4] >= 4)
    }
  }
})
