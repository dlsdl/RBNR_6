// g4/iblp.js —— 第4层 · iblp（果报2次后解锁）：级别 / 阶层 / 三重阶层 / 四重阶层
// 需求（策划案）：
//   升到 n 级别      需要 3^n 序数值          （提升重置序数值）
//   升到 n 阶层      需要 6×1.5^n 级别        （提升重置序数值与级别）
//   升到 n 三重阶层  需要 12×1.5^n 阶层       （提升重置之前内容）
//   升到 n 四重阶层  需要 24×1.5^n 三重阶层   （提升重置之前内容）
// 效果（策划案）：
//   级别1：基于级别提升序数值，每级 ×2.5
//   级别2：序数值获取速度 ×4（固定，拥有级别即生效）
// 阶层 / 三重阶层 / 四重阶层 效果待定（预留占位）。
import { M, MZERO, MONE, madd, mmul, mpow, mdiv, mfloor, mlog, fmtM } from '../../core/metanum.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState as getS } from '../../core/engine.js'
import { emit, EVT } from '../../core/events.js'
import { addOrdMult } from '../../core/ordinal.js'

// ---- 需求 ----
const needLevel = (n) => mpow(M(3), n)                  // 3^n 序数值
const needTier = (n) => mmul(M(6), mpow(M(1.5), n))     // 6×1.5^n 级别
const needTriple = (n) => mmul(M(12), mpow(M(1.5), n))  // 12×1.5^n 阶层
const needQuad = (n) => mmul(M(24), mpow(M(1.5), n))    // 24×1.5^n 三重阶层

// 满足 have ≥ coef×1.5^n 的最大 n
function maxReach(have, coef) {
  const ratio = mdiv(M(have), M(coef))
  if (ratio.lt(1)) return MZERO
  return mfloor(mlog(ratio, 1.5))
}

// 满足 3^n ≤ 序数值 的最大 n
function maxLevelBy(s) {
  const v = M(s.ord.value)
  if (v.lt(3)) return MZERO
  return mfloor(mlog(v, 3))
}

function st(s) {
  if (!s.iblp) s.iblp = { level: MZERO, tier: MZERO, triple: MZERO, quad: MZERO }
  return s.iblp
}

// ---- 提升 ----
function raiseLevel(s, toMax) {
  const b = st(s)
  const target = toMax ? maxLevelBy(s) : madd(M(b.level), 1)
  if (target.lte(b.level)) return
  if (M(s.ord.value).lt(needLevel(target))) return
  b.level = target
  s.ord.value = MZERO
  emit(EVT.TOAST, { text: `iblp 级别提升至 ${fmtM(target)}`, cls: 'ms' })
}

function raiseTier(s, toMax) {
  const b = st(s)
  const target = toMax ? maxReach(b.level, 6) : madd(M(b.tier), 1)
  if (target.lte(b.tier)) return
  if (M(b.level).lt(needTier(target))) return
  b.tier = target
  b.level = MZERO
  s.ord.value = MZERO
  emit(EVT.TOAST, { text: `iblp 阶层提升至 ${fmtM(target)}`, cls: 'ms' })
}

function raiseTriple(s, toMax) {
  const b = st(s)
  const target = toMax ? maxReach(b.tier, 12) : madd(M(b.triple), 1)
  if (target.lte(b.triple)) return
  if (M(b.tier).lt(needTriple(target))) return
  b.triple = target
  b.tier = MZERO
  b.level = MZERO
  s.ord.value = MZERO
  emit(EVT.TOAST, { text: `iblp 三重阶层提升至 ${fmtM(target)}`, cls: 'ms' })
}

function raiseQuad(s, toMax) {
  const b = st(s)
  const target = toMax ? maxReach(b.triple, 24) : madd(M(b.quad), 1)
  if (target.lte(b.quad)) return
  if (M(b.triple).lt(needQuad(target))) return
  b.quad = target
  b.triple = MZERO
  b.tier = MZERO
  b.level = MZERO
  s.ord.value = MZERO
  emit(EVT.TOAST, { text: `iblp 四重阶层提升至 ${fmtM(target)}`, cls: 'ms' })
}

// ---- 级别效果 ----
// 级别1：基于级别提升序数值，每级 ×2.5；级别2：序数值获取速度 ×4（固定）
addOrdMult((s) => {
  if (!s.gb || s.gb.count < 2 || !s.iblp) return MONE
  const lv = M(s.iblp.level)
  if (lv.lte(0)) return MONE
  return mmul(mpow(M(2.5), lv), 4)
})

// ---- 选项卡 ----
const KINDS = [
  { key: 'level', name: '级别', unit: '序数值', need: needLevel, have: (s, b) => M(s.ord.value), reset: '提升将重置序数值', fn: raiseLevel },
  { key: 'tier', name: '阶层', unit: '级别', need: needTier, have: (s, b) => M(b.level), reset: '提升将重置序数值与级别', fn: raiseTier },
  { key: 'triple', name: '三重阶层', unit: '阶层', need: needTriple, have: (s, b) => M(b.tier), reset: '提升将重置之前内容', fn: raiseTriple },
  { key: 'quad', name: '四重阶层', unit: '三重阶层', need: needQuad, have: (s, b) => M(b.triple), reset: '提升将重置之前内容', fn: raiseQuad }
]

addTab({
  id: 'iblp', title: 'iblp', parent: 'g4', order: 4,
  show: (s) => s.gb.count >= 2,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>iblp</h2><div class="tab-quote">级别之上是阶层，阶层之上是三重，四重仍在更远处。</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)

    root.appendChild(el('h3', '', '阶层提升'))
    const grid = el('div', 'buy-grid')
    grid.style.setProperty('--cols', '2')
    const refs = KINDS.map((k) => {
      const card = el('div', 'buy-card')
      const title = el('div', 'buy-title', k.name)
      const desc = el('div', 'buy-desc', '')
      const row = el('div', 'buy-row')
      const btn = el('button', 'buy-cost', '提升 1')
      const maxBtn = el('button', 'buy-max', '最大')
      btn.addEventListener('click', () => k.fn(getS(), false))
      maxBtn.addEventListener('click', () => k.fn(getS(), true))
      row.append(btn, maxBtn)
      card.append(title, desc, row)
      grid.appendChild(card)
      return { k, card, desc, btn, maxBtn }
    })
    root.appendChild(grid)

    root.appendChild(el('h3', '', '效果'))
    const fx = el('div', 'kv', '')
    root.appendChild(fx)

    return (s) => {
      const b = st(s)
      info.innerHTML = `级别 <b>${fmtM(b.level)}</b> ｜ 阶层 <b>${fmtM(b.tier)}</b> ｜ 三重阶层 <b>${fmtM(b.triple)}</b> ｜ 四重阶层 <b>${fmtM(b.quad)}</b><br/>`
        + `当前序数值：<b>${fmtM(s.ord.value)}</b>`
      for (const r of refs) {
        const cur = M(b[r.k.key])
        const next = madd(cur, 1)
        const need = r.k.need(next)
        const have = r.k.have(s, b)
        const ok = have.gte(need)
        r.desc.innerHTML = `当前 <b>${fmtM(cur)}</b><br/>`
          + `升到 ${fmtM(next)} 需要 <b>${fmtM(need)}</b> ${r.k.unit}<br/>`
          + `${r.k.reset}`
        r.btn.disabled = !ok
        r.maxBtn.disabled = !ok
        r.card.classList.toggle('afford', ok)
        r.card.classList.toggle('locked', !ok)
      }
      const lv = M(b.level)
      fx.innerHTML = `级别1：基于级别提升序数值，每级 ×2.5 → 当前 <b>×${fmtM(mpow(M(2.5), lv))}</b><br/>`
        + `级别2：序数值获取速度 ×4 → 当前 <b>×${lv.gt(0) ? '4' : '1'}</b><br/>`
        + `阶层效果：<b>待定（预留）</b><br/>`
        + `三重阶层效果：<b>待定（预留）</b><br/>`
        + `四重阶层效果：<b>待定（预留）</b>`
    }
  }
})
