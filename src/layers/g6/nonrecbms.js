// g6/nonrecbms.js —— 第6层 · 非递归BMS（果报2次后，解锁神谕并到达神谕等级 10 后解锁）
// 策划案：
//   · 初始每秒生成 1 非递归BMS推演进度；4 个维度，维度 n 生产维度 n-1，维度 1 生产推演进度
//     升级维度花费 2^(256 × 维度序号 × (该维度已购买次数+1)) 非递归能量，每次升级使对应维度产量 ×2
//   · U6N-1 ~ U6N-8：花费推演进度购买的一次性升级
//     U6N-1 相邻不同天命排斥 0.5 → min(1, 0.5+0.01×log10(推演进度+1))
//     U6N-2 推演进度获取 ×(1+推演进度)^0.25
//     U6N-3 天命效果百分比 +10×log10(推演进度+1)%，上限 +2000%
//     U6N-4 证明论能量加成推演进度 ×log10(证明论能量+10)
//     U6N-5 推演进度加成神谕进度获取速度 ×(1+推演进度)^0.25
//     U6N-6 U6N-3 对空之命、时之命的加成 ×2
//     U6N-7 九头蛇能量加成推演进度 ×log10(log10(九头蛇能量+10)+10)
//     U6N-8 以 log10(推演进度+1) 增加序数值 slog（序数值 → tetr(10, slog(序数值)+n)）
// 维度模型：每个维度初始拥有 1 单位，产量 = 数量 × 2^该维度已购买次数；
//   维度 4 的产量每秒生成维度 3，维度 3 → 维度 2，维度 2 → 维度 1，维度 1 的产量生成推演进度。
//   （初始各维度数量为 1，因此初始推演进度产出为 1/秒。）
import { M, MZERO, MONE, madd, msub, mmul, mpow, mdiv, mlog10, mslog, mtetr, fmtM, mToNum } from '../../core/metanum.js'
import { addProducer } from '../../core/engine.js'
import { ordCap, addCumOrdinal } from '../../core/ordinal.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState as getS } from '../../core/engine.js'
import { emit, EVT } from '../../core/events.js'

export const DIM_NAMES = ['第一维度', '第二维度', '第三维度', '第四维度']

export function resetNonrecBms(s) {
  s.nbm = { prog: MZERO, dims: [0, 0, 0, 0], amt: [MONE, MONE, MONE, MONE], up: Object.create(null), slogT: 0 }
}

// 解锁条件：果报2次后，解锁神谕（花园等级10）并到达神谕等级10
export function isUnlocked(s) {
  return !!(s.gb && s.gb.count >= 2 && s.garden && s.garden.level >= 10 && s.oracle && s.oracle.level >= 10)
}

const own = (s, id) => !!(s.nbm && s.nbm.up && s.nbm.up[id])

export const NBA_UPGRADES = [
  { id: 'U6N-1', cost: 10, desc: '非递归BMS推演进度减少相邻不同天命排斥效果（0.5 → 0.5 + 0.01×log₁₀(非递归BMS推演进度+1)，最大为 1）' },
  { id: 'U6N-2', cost: 100, desc: '非递归BMS推演进度的获取量加成自身 ×(1+推演进度)^0.25' },
  { id: 'U6N-3', cost: 1000, desc: '非递归BMS推演进度加成天命效果百分比 +10×log₁₀(推演进度+1)%，最大 +2000%' },
  { id: 'U6N-4', cost: 10000, desc: '证明论能量加成非递归BMS推演进度 ×log₁₀(证明论能量+10)' },
  { id: 'U6N-5', cost: 1e6, desc: '非递归BMS推演进度加成神谕进度获取速度 ×(1+推演进度)^0.25' },
  { id: 'U6N-6', cost: 1e8, desc: 'U6N-3 对空之命、时之命的加成 ×2' },
  { id: 'U6N-7', cost: 1e10, desc: '九头蛇能量加成非递归BMS推演进度 ×log₁₀(log₁₀(九头蛇能量+10)+10)' },
  { id: 'U6N-8', cost: 1e12, desc: '非递归BMS以 log₁₀(推演进度+1) 增加序数值 slog（增加 slog 是指增加指数塔层数，即序数值→tetr(10,slog(序数值)+n)）' }
]

function log10Num(v) {
  try {
    const n = mToNum(mlog10(M(v)))
    return Number.isFinite(n) ? n : 1e300
  } catch { return 0 }
}

// ---- 维度 ----
export function dimMult(s, i) {
  return mpow(M(2), s.nbm.dims[i] || 0)
}

export function dimCost(s, i) {
  const idx = i + 1
  return mpow(M(2), M(256 * idx * ((s.nbm.dims[i] || 0) + 1)))
}

function dimSum(s, i, n) {
  if (n <= 0) return MZERO
  const r = mpow(M(2), 256 * (i + 1))
  const first = dimCost(s, i)
  if (n === 1) return first
  return mmul(first, mdiv(msub(mpow(r, n), 1), msub(r, 1)))
}
function msubM(a, b) { return madd(a, M(b).neg()) }

export function buyDim(s, i, mode = 'one') {
  if (!isUnlocked(s)) return false
  const nbm = s.nbm
  if (mode === 'max') {
    let lo = 0, hi = 1
    while (hi < 1e6 && dimSum(s, i, hi).lte(s.ne.energy)) hi *= 2
    let ans = 0
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2)
      if (dimSum(s, i, mid).lte(s.ne.energy)) { ans = mid; lo = mid + 1 } else hi = mid - 1
    }
    if (ans <= 0) return false
    const total = dimSum(s, i, ans)
    s.ne.energy = msubM(s.ne.energy, total)
    nbm.dims[i] = (nbm.dims[i] || 0) + ans
    return true
  }
  const c = dimCost(s, i)
  if (s.ne.energy.lt(c)) return false
  s.ne.energy = msubM(s.ne.energy, c)
  nbm.dims[i] = (nbm.dims[i] || 0) + 1
  return true
}

// ---- 推演进度倍率（U6N-2 / U6N-4 / U6N-7）----
export function progressMult(s) {
  let m = MONE
  if (!s.nbm || !isUnlocked(s)) return m
  if (own(s, 'U6N-2')) m = mmul(m, mpow(madd(s.nbm.prog, 1), 0.25))
  if (own(s, 'U6N-4')) m = mmul(m, mlog10(madd(s.pe.energy || MZERO, 10)))
  if (own(s, 'U6N-7')) m = mmul(m, mlog10(madd(mlog10(madd(s.he.energy || MZERO, 10)), 10)))
  return m
}

export function progressRate(s) {
  if (!s.nbm || !isUnlocked(s)) return MZERO
  return mmul(mmul(s.nbm.amt[0], dimMult(s, 0)), progressMult(s))
}

// ---- U6N-8：序数值 slog 提升 ----
function applyOrdSlogBoost(s, elapsed) {
  const nbm = s.nbm
  if (!nbm || nbm.prog.lte(0) || !s.ord || M(s.ord.value).lte(0)) return
  const n = mlog10(madd(nbm.prog, 1))
  if (n.lte(0)) return
  const cur = M(s.ord.value)
  try {
    const sl = mslog(cur, 10)
    const nh = madd(sl, mmul(n, elapsed))
    const next = mtetr(10, nh)
    if (next && !M(next).isNaN() && next.gt(cur)) {
      const cap = ordCap(s)
      const nextVal = next.gt(cap) ? cap : next
      s.ord.value = nextVal
      addCumOrdinal(s, msub(nextVal, cur))
    }
  } catch { /* 忽略极端值 */ }
}

// ---- 维度生产 & 推演进度（离线同样累计）----
addProducer((s, _d, dt) => {
  if (!s.nbm || !isUnlocked(s)) return
  const nbm = s.nbm
  const mults = [dimMult(s, 0), dimMult(s, 1), dimMult(s, 2), dimMult(s, 3)]
  const pm = progressMult(s)
  // 大 dt（离线）时拆成小步积分，保证维度链精度
  const steps = Math.max(1, Math.min(600, Math.ceil(dt)))
  const h = dt / steps
  for (let k = 0; k < steps; k++) {
    // 从高维到低维：维度4 → 维度3 → 维度2 → 维度1 → 推演进度
    nbm.amt[2] = madd(nbm.amt[2], mmul(mmul(nbm.amt[3], mults[3]), h))
    nbm.amt[1] = madd(nbm.amt[1], mmul(mmul(nbm.amt[2], mults[2]), h))
    nbm.amt[0] = madd(nbm.amt[0], mmul(mmul(nbm.amt[1], mults[1]), h))
    nbm.prog = madd(nbm.prog, mmul(mmul(mmul(nbm.amt[0], mults[0]), pm), h))
  }
  // U6N-8：推演进度以 log10(推演进度+1) 增加序数值 slog（250ms 结算一次，离线按累计时间一次结算）
  if (own(s, 'U6N-8')) {
    nbm.slogT = (nbm.slogT || 0) + dt
    if (nbm.slogT >= 0.25) {
      const elapsed = nbm.slogT
      nbm.slogT = 0
      applyOrdSlogBoost(s, elapsed)
    }
  }
})

// ---- 升级购买 ----
export function buyUpgrade(s, id) {
  const def = NBA_UPGRADES.find((u) => u.id === id)
  if (!def || !s.nbm) return { ok: false, msg: '升级不存在' }
  if (!isUnlocked(s)) return { ok: false, msg: '非递归BMS尚未解锁' }
  if (own(s, id)) return { ok: false, msg: '已购买' }
  if (s.nbm.prog.lt(def.cost)) return { ok: false, msg: '推演进度不足' }
  s.nbm.prog = msubM(s.nbm.prog, def.cost)
  s.nbm.up[id] = 1
  return { ok: true, msg: `已购买 ${id}` }
}

// ---- 对神谕（g7/oracle.js）的加成 ----
// U6N-1：相邻不同天命排斥系数（0.5 → min(1, 0.5+0.01×log10(推演进度+1))）
export function destinyRepulsion(s) {
  if (!own(s, 'U6N-1')) return 0.5
  const p = s.nbm ? s.nbm.prog : MZERO
  return Math.min(1, 0.5 + 0.01 * log10Num(madd(p, 1)))
}

// U6N-3 / U6N-6：天命效率额外加成（小数，0.1 = +10%）
export function destinyEfficiencyBonus(s, type = 0) {
  if (!own(s, 'U6N-3')) return 0
  const p = s.nbm ? s.nbm.prog : MZERO
  const pct = Math.min(2000, 10 * log10Num(madd(p, 1)))
  let bonus = pct / 100
  if (own(s, 'U6N-6') && (type === 1 || type === 2)) bonus *= 2
  return bonus
}

// U6N-5：神谕进度获取速度 ×(1+推演进度)^0.25
export function oracleSpeedMult(s) {
  if (!own(s, 'U6N-5') || !s.nbm) return MONE
  return mpow(madd(s.nbm.prog, 1), 0.25)
}

// ---- 界面 ----
addTab({
  id: 'nonrecbms', title: '非递归BMS', parent: 'g6', order: 5,
  show: (s) => s.gb.count >= 2,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>非递归BMS</h2>'
      + '<div class="tab-quote">维度的尽头不是高塔，而是另一套维度。</div>'
      + '<div class="tab-hint">果报 2 次后，解锁神谕并到达神谕等级 10 解锁非递归BMS。'
      + '4 个维度逐级生产：维度 4 → 维度 3 → 维度 2 → 维度 1 → 推演进度。'
      + '升级维度消耗非递归能量并使对应维度产量 ×2；U6N 升级消耗推演进度。</div>')

    const lockHint = el('div', 'kv', '需要解锁神谕（花园等级 10）并到达神谕等级 10 后解锁非递归BMS。')
    root.appendChild(lockHint)

    const panel = el('div', '')
    root.appendChild(panel)

    const info = el('div', 'kv', '')
    panel.appendChild(info)

    panel.appendChild(el('h3', '', '非递归BMS 维度'))
    const dimGrid = el('div', 'ch-grid')
    dimGrid.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))'
    const dims = DIM_NAMES.map((name, i) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${name}</div><div class="ch-record"></div>`
      const row = el('div', 'buy-row')
      const btn = el('button', 'btn', '升级')
      const maxBtn = el('button', 'btn mini', '最大')
      btn.addEventListener('click', () => { buyDim(getS(), i) })
      maxBtn.addEventListener('click', () => { buyDim(getS(), i, 'max') })
      row.append(btn, maxBtn)
      card.appendChild(row)
      dimGrid.appendChild(card)
      return { i, name, card, record: card.querySelector('.ch-record'), btn, maxBtn }
    })
    panel.appendChild(dimGrid)

    panel.appendChild(el('h3', '', '非递归BMS 升级'))
    const upGrid = el('div', 'buy-grid')
    upGrid.style.setProperty('--cols', '2')
    const ups = NBA_UPGRADES.map((u) => {
      const card = el('div', 'buy-card')
      const title = el('div', 'buy-title', `${u.id}（${fmtM(u.cost)} 推演进度）`)
      const desc = el('div', 'buy-desc', u.desc)
      const btn = el('button', 'buy-cost', '购买')
      btn.addEventListener('click', () => {
        const r = buyUpgrade(getS(), u.id)
        emit(EVT.TOAST, { text: r.msg, cls: r.ok ? 'ms' : '' })
      })
      card.append(title, desc, btn)
      upGrid.appendChild(card)
      return { u, card, title, btn }
    })
    panel.appendChild(upGrid)

    panel.appendChild(el('h3', '', '当前效果'))
    const eff = el('div', 'kv', '')
    panel.appendChild(eff)

    return function update(s) {
      const unlocked = isUnlocked(s)
      lockHint.style.display = unlocked ? 'none' : ''
      panel.style.display = unlocked ? '' : 'none'
      if (!unlocked) {
        const gl = s.garden ? s.garden.level : 0
        const ol = s.oracle ? s.oracle.level : 0
        lockHint.innerHTML = `需要解锁神谕（花园等级 10，当前 ${gl}）并到达神谕等级 10（当前 ${ol}）后解锁非递归BMS。`
        return
      }
      const nbm = s.nbm
      const rate = progressRate(s)
      info.innerHTML = `非递归BMS推演进度：<b>${fmtM(nbm.prog)}</b> ｜ 产出：<b>+${fmtM(rate)}/秒</b><br/>`
        + `推演进度倍率：×${fmtM(progressMult(s))} ｜ 非递归能量：${fmtM(s.ne.energy)}`
      for (const d of dims) {
        const idx = d.i
        const amt = nbm.amt[idx]
        const mult = dimMult(s, idx)
        const cost = dimCost(s, idx)
        const prod = mmul(amt, mult)
        const target = idx === 0 ? '推演进度' : DIM_NAMES[idx - 1]
        d.record.innerHTML = `已升级 <b>${nbm.dims[idx] || 0}</b> 次（产量 ×${fmtM(mult)}）<br/>`
          + `数量：<b>${fmtM(amt)}</b> ｜ 每秒生产${target}：<b>${fmtM(prod)}</b><br/>`
          + `升级价格：${fmtM(cost)} 非递归能量`
        d.btn.disabled = s.ne.energy.lt(cost)
        d.maxBtn.disabled = s.ne.energy.lt(cost)
      }
      for (const r of ups) {
        const owned = own(s, r.u.id)
        r.card.classList.toggle('afford', !owned && nbm.prog.gte(r.u.cost))
        r.card.classList.toggle('locked', owned || nbm.prog.lt(r.u.cost))
        r.btn.disabled = owned || nbm.prog.lt(r.u.cost)
        r.btn.textContent = owned ? '已购买' : '购买'
        r.btn.title = r.u.desc
      }
      eff.innerHTML = `相邻不同天命排斥系数：<b>${destinyRepulsion(s).toFixed(3)}</b> ｜ `
        + `天命效率额外加成：<b>+${(destinyEfficiencyBonus(s, 0) * 100).toFixed(1)}%</b>`
        + `（空/时之命 +${(destinyEfficiencyBonus(s, 1) * 100).toFixed(1)}%）<br/>`
        + `神谕进度速度倍率：<b>×${fmtM(oracleSpeedMult(s))}</b>`
    }
  }
})
