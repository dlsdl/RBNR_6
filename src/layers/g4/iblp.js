// g4/iblp.js —— 第4层 · Laver 阶层（果报2次后解锁，原 iblp 阶层）：级别 / 阶层 / 三重阶层 / 四重阶层 + 充能级别 / 充能阶层
// 需求（策划案）：
//   升到 n 级别      需要 3^n 序数值          （提升重置序数值）
//   升到 n 阶层      需要 6×1.5^n 级别        （提升重置序数值与级别）
//   升到 n 三重阶层  需要 12×1.5^n 阶层       （提升重置之前内容）
//   升到 n 四重阶层  需要 24×1.5^n 三重阶层   （提升重置之前内容）
//   充能级别/阶层（提升重置所有种类阶层与之前充能阶层并进行九头蛇重置）：
//     升到 n 充能级别  需要 100×2^n 级别；每个充能级别使序数值与九头蛇能量 ×4
//     升到 n 充能阶层  需要 6×1.5^n 充能级别（策划案未给出具体需求，沿用阶层公式）；充能阶层1 解锁精炼
// 效果（策划案）：
//   级别1：基于级别提升序数值，每级 ×2.5
//   级别2：序数值获取速度 ×4（固定，拥有级别即生效）
//   阶层 / 三重阶层 / 四重阶层 效果待定（预留占位）。
// 序数显示（策划案）：ε₀ 之前 = prss 序列逐位替换 0→(1,0)1、1→(2,1)1、2→(3,2)1、3→(4,3)1；
// ε₀ 及之后按打表显示，到达 iblp 极限（THO=PTO(Z3)）后不再切换。
import { M, MetaNum, MZERO, MONE, madd, mmul, mpow, mdiv, mfloor, mlog, fmtM } from '../../core/metanum.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState as getS } from '../../core/engine.js'
import { emit, EVT } from '../../core/events.js'
import { addOrdMult, valueToSeq, baseOf, NOTATION_LIMIT, BOLD_UPS } from '../../core/ordinal.js'
import { resetBms } from './bms.js'
import { canHydraReset, doHydraReset } from '../g5/core.js'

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
  if (!s.iblp) s.iblp = { level: MZERO, tier: MZERO, triple: MZERO, quad: MZERO, chargeLevel: MZERO, chargeTier: MZERO }
  if (s.iblp.chargeLevel == null) s.iblp.chargeLevel = MZERO
  if (s.iblp.chargeTier == null) s.iblp.chargeTier = MZERO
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
  emit(EVT.TOAST, { text: `Laver 级别提升至 ${fmtM(target)}`, cls: 'ms' })
}

function raiseTier(s, toMax) {
  const b = st(s)
  const target = toMax ? maxReach(b.level, 6) : madd(M(b.tier), 1)
  if (target.lte(b.tier)) return
  if (M(b.level).lt(needTier(target))) return
  b.tier = target
  b.level = MZERO
  s.ord.value = MZERO
  emit(EVT.TOAST, { text: `Laver 阶层提升至 ${fmtM(target)}`, cls: 'ms' })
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
  emit(EVT.TOAST, { text: `Laver 三重阶层提升至 ${fmtM(target)}`, cls: 'ms' })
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
  emit(EVT.TOAST, { text: `Laver 四重阶层提升至 ${fmtM(target)}`, cls: 'ms' })
}

// ---- 充能级别 / 充能阶层 ----
// 策划案：升到 n 充能级别需要 100×2^n 级别；每个充能级别使序数值与九头蛇能量 ×4。
// 充能阶层需求策划案未给出，沿用阶层公式 6×1.5^n 充能级别；充能阶层1 解锁精炼。
const needChargeLevel = (n) => mmul(M(100), mpow(M(2), n))
const needChargeTier = (n) => mmul(M(6), mpow(M(1.5), n))

function maxChargeLevelBy(s) {
  const b = st(s)
  const ratio = mdiv(M(b.level), M(100))
  if (ratio.lt(1)) return MZERO
  return mfloor(mlog(ratio, 2))
}

// 充能级别/阶层提升时：重置所有种类阶层与之前充能阶层，并进行九头蛇重置
function resetLaverBasic(b) {
  b.level = MZERO; b.tier = MZERO; b.triple = MZERO; b.quad = MZERO
}

function laverHydraReset(s) {
  if (canHydraReset(s)) {
    doHydraReset(s) // 获得九头蛇能量并重置第4层，序数值归零
  }
  s.ord.hydraGain = MZERO
  // 无法正常九头蛇重置（未解锁九头蛇 / 稀释限制等）时，仍按九头蛇重置重置第4层内容
  if (M(s.ord.value).gt(0)) {
    s.ord.value = MZERO
    resetBms(s)
    if ((s.up['U5-2'] || 0) === 0) {
      for (const id of Object.keys(s.up)) if (/^U4-/.test(id) && !BOLD_UPS.has(id)) s.up[id] = 0
    }
    if ((s.up['U5-3'] || 0) === 0 && (!s.ne || s.ne.resets < 6)) {
      s.nt3 = { x: M(11), x31: MONE, x32: MONE, x33: MONE, t31: MONE, t32: MONE, t33: MONE }
      for (const id of Object.keys(s.up)) if (/^NT3-/.test(id)) s.up[id] = 0
      if (!(s.up['U4-5'] > 0)) s.unlock.nt3 = false
    }
  }
}

export function raiseChargeLevel(s, toMax) {
  const b = st(s)
  const target = toMax ? maxChargeLevelBy(s) : madd(M(b.chargeLevel), 1)
  if (target.lte(b.chargeLevel)) return
  if (M(b.level).lt(needChargeLevel(target))) return
  b.chargeLevel = target
  resetLaverBasic(b)
  laverHydraReset(s)
  emit(EVT.TOAST, { text: `Laver 充能级别提升至 ${fmtM(target)}，并进行九头蛇重置（序数值与九头蛇能量 ×4^${fmtM(target)}）。`, cls: 'ms' })
}

export function raiseChargeTier(s, toMax) {
  const b = st(s)
  const target = toMax ? maxReach(b.chargeLevel, 6) : madd(M(b.chargeTier), 1)
  if (target.lte(b.chargeTier)) return
  if (M(b.chargeLevel).lt(needChargeTier(target))) return
  b.chargeTier = target
  b.chargeLevel = MZERO
  resetLaverBasic(b)
  laverHydraReset(s)
  emit(EVT.TOAST, { text: `Laver 充能阶层提升至 ${fmtM(target)}。`, cls: 'ms' })
  if (b.chargeTier.gte(1) && !s.unlock.refine) {
    s.unlock.refine = true
    emit(EVT.UNLOCK, { name: '精炼' })
    emit(EVT.TOAST, { text: '精炼已解锁：第5层 · 九头蛇 → 精炼。', cls: 'ms' })
  }
}

// ---- 级别效果 ----
// 级别1：基于级别提升序数值，每级 ×2.5；级别2：序数值获取速度 ×4（拥有级别即生效）
// 充能级别：每个充能级别使序数值 ×4（九头蛇能量 ×4 见 g5/core.js）
addOrdMult((s) => {
  if (!s.gb || s.gb.count < 2 || !s.iblp) return MONE
  let m = MONE
  const lv = M(s.iblp.level || 0)
  if (lv.gt(0)) m = mmul(m, mmul(mpow(M(2.5), lv), 4))
  const cl = M(s.iblp.chargeLevel || 0)
  if (cl.gt(0)) m = mmul(m, mpow(M(4), cl))
  return m
})

// ---- iblp 序数显示 ----
// ε₀ 之前：等于 prss 去掉逗号和括号后逐位替换：0→(1,0)1、1→(2,1)1、2→(3,2)1、3→(4,3)1…
// 例如 (0,1,2,3) → (1,0)1(2,1)1(3,2)1(4,3)1
function iblpSeqText(seq) {
  if (!seq.length) return '0'
  const one = (n) => `(${n + 1},${n})1`
  const keepHead = 16, keepTail = 4
  if (seq.length <= keepHead + keepTail + 1) return seq.map(one).join('')
  return seq.slice(0, keepHead).map(one).join('') + '…' + seq.slice(-keepTail).map(one).join('')
}

// ε₀ 及之后按打表（策划案表格）。行值由 MetaNum 计算：
//   ε₀ = 4↑↑4 = NOTATION_LIMIT（策划案该行写作 E4.036E153，与游戏实际 ε₀ 的显示 E8.072E153 不一致，取实际值）
//   ζ₀ / ψ(Ω^ω) 直接由 dlsdl 字母计数法构造；ψ(Ω^Ω) 起用 4{α}4 超运算系数（CNF，低位在前）
//   极限行 THO = 4{ω^ω}SHO 即 iblp 极限（超过 BMS 记号极限后的部分）
const iblpH = (c) => MetaNum._hyperopFromOrdinal(M(4), M(4), c)
const IBLP_BO = iblpH([0, 0, 1])        // ψ(Ω_ω) = BO = 4{ω²}4 = aperionate(4,4)
const IBLP_TSSO = iblpH([0, 0, 0, 1])   // ψ(ψ_S(σS·ω)) = TSSO
const IBLP_SHO = M(4).iterate(4)        // SHO = PTO(Z₂) = BMS 记号极限

const IBLP_TABLE = [
  { value: NOTATION_LIMIT, iblp: '(1,0)1(2,1,0)1' }, // ε₀
  { value: M('3.340G5'), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2' }, // ζ₀
  { value: M('3.550J5'), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3)1' }, // ψ(Ω^ω)
  { value: iblpH([2, 1]), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2,1,0)3' }, // ψ(Ω^Ω)
  { value: iblpH([3, 1]), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2,1,0)3(5,4,2,1,0)3' }, // ψ(Ω^Ω^Ω)
  { value: iblpH([1, 2]), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2,1,0)3(5,4,3)1' }, // ψ(Ω₂)
  { value: iblpH([1, 3]), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2,1,0)3(5,4,3)1(6,5,4,3)2(7,6,5,4,3)3(8,7,6)1' }, // ψ(Ω₃)
  { value: IBLP_BO, iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2,1,0)3(5,*4,3,2,1,0)3' }, // ψ(Ω_ω)
  { value: IBLP_TSSO, iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2,1,0)3(5,*4,3,2,1,0)3(6,4,2,1,0)3(7,*6,4,3,2,1,0)4(8,*7,*6,4,3,2,1,0)4' }, // ψ(ψ_S(σS·ω))
  { value: IBLP_SHO, iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2)1' }, // SHO=PTO(Z₂)
  { value: M(4).iterate(IBLP_BO), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2)1(5,4,3,2)2(6,5,4,3,2)3(7,*6,5,4,3,2)3' }, // PTO(Π²₁-CA0)
  { value: M(4).iterate(IBLP_TSSO), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2)1(5,4,3,2)2(6,5,4,3,2)3(7,*6,5,4,3,2)3(8,6,4,3,2)3(9,*8,6,5,4,3,2)4(10,*9,*8,6,5,4,3,2)4' }, // PTO(Π²₂-CA0)
  { value: M(4).iterate(IBLP_SHO), iblp: '(1,0)1(2,1,0)1(3,2,1,0)2(4,3,2)1(5,4,3,2)2(6,5,4)1（iblp极限）' } // THO=PTO(Z3)
]

function iblpRowIndex(v) {
  let idx = -1
  for (let i = 0; i < IBLP_TABLE.length; i++) {
    if (v.gte(IBLP_TABLE[i].value)) idx = i
    else break
  }
  return idx
}

// ε₀ 及之后：打表文本（未到 ε₀ 返回 null）
export function tableIblpText(v) {
  const i = iblpRowIndex(v)
  return i < 0 ? null : IBLP_TABLE[i].iblp
}

// 序数值 → iblp 文本（250ms 缓存避免每帧分解大数）
let _iblpCache = { at: 0, key: '', text: '0' }
export function iblpText(s, now = performance.now()) {
  const key = `${baseOf(s)}|${fmtM(s.ord.value, 4)}`
  if (now - _iblpCache.at < 250 && _iblpCache.key === key) return _iblpCache.text
  let text = tableIblpText(s.ord.value)
  if (!text) {
    try { text = iblpSeqText(valueToSeq(s.ord.value, baseOf(s))) } catch { text = '…' }
  }
  _iblpCache = { at: now, key, text }
  return text
}

// ---- 选项卡 ----
const KINDS = [
  { key: 'level', name: '级别', unit: '序数值', need: needLevel, have: (s, b) => M(s.ord.value), reset: '提升将重置序数值', fn: raiseLevel },
  { key: 'tier', name: '阶层', unit: '级别', need: needTier, have: (s, b) => M(b.level), reset: '提升将重置序数值与级别', fn: raiseTier },
  { key: 'triple', name: '三重阶层', unit: '阶层', need: needTriple, have: (s, b) => M(b.tier), reset: '提升将重置之前内容', fn: raiseTriple },
  { key: 'quad', name: '四重阶层', unit: '三重阶层', need: needQuad, have: (s, b) => M(b.triple), reset: '提升将重置之前内容', fn: raiseQuad }
]

const CHARGE_KINDS = [
  {
    key: 'chargeLevel', name: '充能级别', unit: '级别', need: needChargeLevel,
    have: (s, b) => M(b.level), reset: '提升将重置所有种类阶层与之前充能阶层，并进行九头蛇重置',
    fn: raiseChargeLevel, effect: '每个充能级别使序数值与九头蛇能量 ×4'
  },
  {
    key: 'chargeTier', name: '充能阶层', unit: '充能级别', need: needChargeTier,
    have: (s, b) => M(b.chargeLevel), reset: '提升将重置所有种类阶层与之前充能阶层（含充能级别），并进行九头蛇重置',
    fn: raiseChargeTier, effect: '充能阶层 1 解锁精炼'
  }
]

function buildKindGrid(root, kinds) {
  const grid = el('div', 'buy-grid')
  grid.style.setProperty('--cols', '2')
  const refs = kinds.map((k) => {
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
  return refs
}

addTab({
  id: 'iblp', title: 'iblp', parent: 'g4', order: 4,
  show: (s) => s.gb.count >= 2,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>iblp: Laver 阶层</h2><div class="tab-quote">级别之上是阶层，阶层之上是三重，四重仍在更远处；充能则在一切之上，等待再次攀爬。</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)

    root.appendChild(el('h3', '', '阶层提升'))
    const refs = buildKindGrid(root, KINDS)

    root.appendChild(el('h3', '', '充能阶层（提升将重置所有种类阶层与之前充能阶层，并进行九头蛇重置）'))
    const cRefs = buildKindGrid(root, CHARGE_KINDS)
    root.appendChild(el('div', 'tab-hint', '充能三重阶层 / 充能四重阶层、压缩与超载阶层：策划案暂未给出具体需求与效果（待定）。'))

    root.appendChild(el('h3', '', '效果'))
    const fx = el('div', 'kv', '')
    root.appendChild(fx)

    return (s) => {
      const b = st(s)
      const cl = M(b.chargeLevel || 0)
      const ct = M(b.chargeTier || 0)
      info.innerHTML = `级别 <b>${fmtM(b.level)}</b> ｜ 阶层 <b>${fmtM(b.tier)}</b> ｜ 三重阶层 <b>${fmtM(b.triple)}</b> ｜ 四重阶层 <b>${fmtM(b.quad)}</b><br/>`
        + `充能级别 <b>${fmtM(cl)}</b> ｜ 充能阶层 <b>${fmtM(ct)}</b> ｜ 精炼：<b>${s.unlock.refine ? '已解锁' : '未解锁（需充能阶层 1）'}</b><br/>`
        + `当前序数值：<b>${fmtM(s.ord.value)}</b> ｜ iblp 表示：<b style="word-break:break-all">${iblpText(s)}</b>`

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
      for (const r of cRefs) {
        const cur = M(b[r.k.key] || 0)
        const next = madd(cur, 1)
        const need = r.k.need(next)
        const have = r.k.have(s, b)
        const ok = have.gte(need)
        r.desc.innerHTML = `当前 <b>${fmtM(cur)}</b><br/>`
          + `升到 ${fmtM(next)} 需要 <b>${fmtM(need)}</b> ${r.k.unit}<br/>`
          + `${r.k.effect}<br/>${r.k.reset}`
        r.btn.disabled = !ok
        r.maxBtn.disabled = !ok
        r.card.classList.toggle('afford', ok)
        r.card.classList.toggle('locked', !ok)
      }
      const lv = M(b.level)
      fx.innerHTML = `级别1：基于级别提升序数值，每级 ×2.5 → 当前 <b>×${fmtM(mpow(M(2.5), lv))}</b><br/>`
        + `级别2：序数值获取速度 ×4 → 当前 <b>×${lv.gt(0) ? '4' : '1'}</b><br/>`
        + `充能级别：每个充能级别使序数值与九头蛇能量 ×4 → 当前 <b>×${fmtM(mpow(M(4), cl))}</b><br/>`
        + `充能阶层：充能阶层 1 解锁精炼 → 当前 <b>${ct.gte(1) ? '已解锁' : '未解锁'}</b><br/>`
        + `阶层 / 三重阶层 / 四重阶层 / 充能阶层效果：<b>待定（预留）</b>`
    }
  }
})
