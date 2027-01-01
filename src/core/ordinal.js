// ordinal.js —— 第4层核心：序数值与 prss 表示法
// 模型（与策划案一致）：
//   · 序数值 = g_α(底数)：把序数 α 的 CNF 中的 ω 换成底数 b。
//     例：ω² 在底数10 = 100、底数9 = 81、底数4 = 16；ε0 在底数4 = 4↑↑4。
//   · prss 序列是 α 的记号。块模型（策划案每条规则均满足）：
//       - 序列按“每个 0 之前”切块；(0)=1；(0,1,…)=b^{内层(0,逐项-1)的值}
//       - “每有一个0，序数+1；每有一个0,1，序数+ω；0,1,…n个1 → +ω^n”
//       - “将a序列所有数+1再在前面添加0 ⇒ α → ω^α”
//   · 底数 b 决定“到达基本列第几项时进位”：有限数只到 b-1，值 b 进位为 ω。
//     b 只能降（U4-2 / U5-14 / U5-15），下限 4；ε0 = b↑↑b 只能于 b=4 达成。
import { M, MZERO, MONE, mpow, madd, msub, mmul, mdiv, mfloor, mgte, mlt, mToNum, mToInt, mtetr, mslog, fmtM } from './metanum.js'

export const MIN_BASE = 4
export const MAX_BASE = 10

// 加粗解锁性升级（策划案：除特殊说明外永不重置；果报除外——果报重置包括加粗的升级）
export const BOLD_UPS = new Set(['U4-5', 'U4-6', 'U4-7', 'U4-8', 'U5-13', 'U5-16'])

// 记号极限（prss 的极限，Z1）= 4↑↑4 ≈ e4.036e153（策划案固定值）
export const NOTATION_LIMIT = (() => {
  let v = M(4)
  for (let i = 0; i < 3; i++) v = mpow(M(4), v)
  return v
})()

// 以下阈值来自策划案第二阶段
export const HYDRA_MODE_REQ = M(4).pent(4)      // 4↑↑↑4
export const BO_LIMIT = M(4).aperionate(4)      // 4{ω²}4
export const BMS_LIMIT = M(4).iterate(4)        // 4{ω^ω}4（BMS 记号极限）

// 当前序数值上限：第1次果报后扩展到 BMS 记号极限
export function ordCap(s) {
  return s.gb && s.gb.count >= 1 ? BMS_LIMIT : NOTATION_LIMIT
}

// prss 底数由升级推导：10 - U4-2 等级 - U5-14 - U5-15，下限 4（ε0 只能于底数4达成）
export function baseOf(s) {
  const u42 = (s.up['U4-2'] || 0)
  const b = MAX_BASE - u42 - (s.up['U5-14'] || 0) - (s.up['U5-15'] || 0)
  return Math.max(MIN_BASE, Math.min(MAX_BASE, b))
}

// ---------- 序列 → 值 ----------
// 块规则（策划案）：“将a序列所有数+1再在前面添加0 ⇒ α → ω^α”，
// 即块 (0, t₁…tₖ) = b^{V((t₁-1, …, tₖ-1))}；(0) 单独为 1。
function blockValue(block, b) {
  if (block[0] !== 0) return blockValue([0, ...block], b) // 裸块（序列尾部）
  if (block.length === 1) return MONE // (0) = 1
  const inner = block.slice(1).map((x) => x - 1)
  return mpow(M(b), seqValue(inner, b))
}

export function seqValue(seq, b) {
  const blocks = []
  let cur = []
  for (const x of seq) {
    if (x === 0 && cur.length > 0) { blocks.push(cur); cur = [0] } else cur.push(x)
  }
  if (cur.length) blocks.push(cur)
  let sum = MZERO
  for (const bl of blocks) sum = madd(sum, blockValue(bl, b))
  return sum
}

// ---------- 值 → 序列（规范形：贪心遗传底数分解，系数恒 < b）----------
// 仅用于显示；budget.left 限制序列总长（高塔数值的真实 prss 序列长度是天文数字）。
// 逐项按从大到小的顺序直接写入 out（大项优先占预算，seqText 截断展示头部）。
const SEQ_BUDGET = 128 // seqText 只展示头 8 + 尾 4 项，预算远超所需即可
function emitSeq(v, b, out, budget, off) {
  if (budget.left <= 0 || v.sign <= 0) return
  const bn = mToNum(v)
  if (bn !== Infinity && bn < b) {
    for (let i = 0; i < Math.floor(bn) && budget.left > 0; i++) { out.push(off); budget.left-- }
    return
  }
  let rem = M(v)
  let guard = 0
  while (rem.gte(b) && guard++ < 200 && budget.left > 0) {
    // 最大 e：b^e ≤ rem（log 可能有浮点误差，用乘幂校正）
    let e = mfloor(rem.log(b))
    // 指数过大时 e+1 与 e 在 MetaNum 精度下相等，逐 ±1 校正会死循环 —— 只对小指数校正
    if (mToNum(e) < 1e15) {
      let g = 0
      while (e.gt(0) && mpow(M(b), e).gt(rem) && g++ < 60) e = msub(e, 1)
      while (mpow(M(b), madd(e, 1)).lte(rem) && g++ < 60) e = madd(e, 1)
    }
    const pw = mpow(M(b), e)
    // 系数 c = floor(rem/pw)（同样校正，1 ≤ c ≤ b-1）
    let c = mfloor(mdiv(rem, pw))
    if (mToNum(c) < 1e15) {
      let g = 0
      while (c.gt(0) && mmul(pw, c).gt(rem) && g++ < 60) c = msub(c, 1)
      while (mmul(pw, madd(c, 1)).lte(rem) && g++ < 60) c = madd(c, 1)
    }
    if (c.sign <= 0) c = MONE
    const cn = mToInt(c, b - 1)
    for (let i = 0; i < cn && budget.left > 0; i++) {
      if (budget.left-- <= 0) break
      out.push(off) // 块的前导 0（偏移后）
      emitSeq(e, b, out, budget, off + 1) // 块内部 = e 的 prss 逐项 +1
    }
    rem = msub(rem, mmul(pw, c))
  }
  const tail = mToInt(rem, b - 1)
  for (let i = 0; i < tail && budget.left > 0; i++) { out.push(off); budget.left-- }
}

export function valueToSeq(v, b, budget = { left: SEQ_BUDGET }) {
  const out = []
  emitSeq(M(v), b, out, budget, 0)
  return out
}

// ---------- 显示 ----------
// 长序列截断（策划案：保留最大的若干项后加省略号）
export function seqText(seq, keepHead = 16, keepTail = 4) {
  if (!seq.length) return '()'
  const body = seq.join(',')
  if (seq.length <= keepHead + keepTail + 1) return `(${body})`
  return `(${seq.slice(0, keepHead).join(',')},…,${seq.slice(-keepTail).join(',')})`
}

// 序数值 → prss 文本（带缓存：只按时间节流。序数值每帧都在增长，若按值做 key，
// 塔级数值的分解会每帧重算（几十 ms/次）把主循环饿死）
// 第1次果报后：序数值超过 prss 记号极限即不再变化，固定显示极限序列
const PRSS_FROZEN_TEXT = '(0,1,2,3,4,…)'
let _cache = { at: 0, text: '', src: '' }
export function ordinalText(s, now = performance.now()) {
  if (s.gb && s.gb.count >= 1 && s.ord.value.gte(NOTATION_LIMIT)) return PRSS_FROZEN_TEXT
  const key = `${baseOf(s)}|${fmtM(s.ord.value, 4)}`
  if (now - _cache.at > 250 || _cache.src !== key) {
    _cache = { at: now, text: seqText(valueToSeq(s.ord.value, baseOf(s))), src: key }
  }
  return _cache.text
}

// ---------- 康托尔标准型（CNF）----------
// 把序数值按底数 b 展开为 Σ cᵢ·b^{eᵢ}，指数递归展开，再把 b 换成 ω。
// 项数保留规则（策划案）：α≤ω^ω 保留 4 项，≤ω^ω² 保留 3 项，≤ω^ω³ 保留 2 项，更高保留 1 项；
// ω 的指数上的项按同样规则；保留项后加省略号。ε₀ 及之后以打表表示（本阶段只到 ε₀）。
function cnfDecompose(v, b) {
  const terms = []
  let rem = M(v)
  const B = M(b)
  let guard = 0
  while (rem.gte(b) && guard++ < 64) {
    let e = mfloor(rem.log(b))
    // 浮点误差校正（只在指数可精确比较时逐 ±1）
    let g = 0
    while (e.gt(0) && mpow(B, e).gt(rem) && g++ < 40) e = msub(e, 1)
    while (mpow(B, madd(e, 1)).lte(rem) && g++ < 40) e = madd(e, 1)
    const pw = mpow(B, e)
    let c = mfloor(mdiv(rem, pw))
    if (c.sign <= 0) c = MONE
    if (c.gte(b)) c = M(b - 1)
    terms.push({ e, c: mToInt(c, b - 1) })
    rem = msub(rem, mmul(pw, c))
  }
  return { terms, rem: Math.max(0, Math.min(b - 1, mToInt(rem, b - 1))) }
}

function keepTermCount(v, b) {
  const B = M(b)
  const w1 = mpow(B, B)               // ω^ω
  const w2 = mpow(B, mpow(B, 2))      // ω^ω²
  const w3 = mpow(B, mpow(B, 3))      // ω^ω³
  if (v.lte(w1)) return 4
  if (v.lte(w2)) return 3
  if (v.lte(w3)) return 2
  return 1
}

// 序数值 → CNF 文本（HTML，ω 的指数用 <sup>）
export function cnfText(value, b, depth = 0) {
  const v = M(value)
  if (v.lte(0)) return '0'
  if (v.lt(b)) return String(mToInt(v, b - 1))
  // ε₀ 及之后：打表表示
  if (v.gte(mtetr(b, b))) return 'ε₀'
  if (depth > 12) return '…'
  const { terms, rem } = cnfDecompose(v, b)
  if (!terms.length) return String(rem)
  const keep = keepTermCount(v, b)
  const parts = []
  for (let i = 0; i < Math.min(keep, terms.length); i++) {
    const t = terms[i]
    const eNum = mToNum(t.e)
    let expTxt
    if (eNum < b) expTxt = String(Math.max(0, Math.floor(eNum)))
    else expTxt = cnfText(t.e, b, depth + 1)
    const coef = t.c > 1 ? String(t.c) : ''
    // 一次项用 ω×n；高次项沿用策划案的 ω^e·n 紧凑写法（如 ω^ω4）
    if (expTxt === '1') parts.push(coef ? `ω×${coef}` : 'ω')
    else parts.push(`ω<sup>${expTxt}</sup>${coef}`)
  }
  let out = parts.join('+')
  // 项数达到保留上限且有剩余项/余数时，用省略号截断（策划案：保留项后加省略号）
  if (terms.length > keep || (terms.length === keep && rem > 0)) out += '+…'
  else if (rem > 0) out += (out ? '+' : '') + rem
  return out || '0'
}

// 序数值 → CNF 文本（带 250ms 缓存，避免每帧分解大数）
let _cnfCache = { at: 0, base: 0, src: '', text: '' }
export function ordinalCNF(s, now = performance.now()) {
  const b = baseOf(s)
  const key = `${b}|${fmtM(s.ord.value, 4)}`
  if (now - _cnfCache.at > 250 || _cnfCache.src !== key) {
    _cnfCache = { at: now, base: b, src: key, text: cnfText(s.ord.value, b) }
  }
  return _cnfCache.text
}

// ---------- 常用序数的值（随底数） ----------
export const ordV = {
  omega: (b) => M(b),                                    // ω
  omegaMul: (b, k) => mmul(M(b), k),                     // ω·k
  omegaPow: (b, k) => mpow(M(b), k),                     // ω^k
  omegaOmega: (b) => mpow(M(b), M(b)),                   // ω^ω
  omegaOmegaOmega: (b) => mpow(M(b), mpow(M(b), M(b))),  // ω^ω^ω
  epsilon0: (b) => mtetr(b, b),                          // ε0 = ω↑↑ω
  limit: () => NOTATION_LIMIT                            // 记号极限 4↑↑4
}

// 序数值是否达到某档位（用于重置解锁判定）
export function ordAtLeast(s, target) { return mgte(s.ord.value, target) }

// ---------- 序数速度 ----------
// 各层通过 addOrdMult / addOrdExp 注册贡献；
// 每秒序数值 = 基础 × (乘数积)^(指数积)（策划案公式）
const speedMods = []   // (s) -> 乘数（number|MetaNum）
const speedExps = []   // (s) -> 指数（number）
export function addOrdMult(fn) { speedMods.push(fn) }
export function addOrdExp(fn) { speedExps.push(fn) }

export function ordBaseGain(s) {
  // 基础每秒获得序数值：打破无限后为 1 + U4-1 等级（第1次果报使 U4-1 失效）
  if (!s.ord.broken) return MZERO
  return M(1 + (s.gb && s.gb.count >= 1 ? 0 : (s.up['U4-1'] || 0)))
}

// MetaNum 非有限判定：同时拦截 NaN 与 Infinity（避免 0×∞、∞−∞ 顺着序数速度/累计量扩散）
function isBadM(v) {
  try {
    const x = M(v)
    return x.isNaN() || (typeof x.isInfinity === 'function' ? x.isInfinity() : /Infinity/.test(x.toString()))
  } catch { return true }
}

export function ordGain(s) {
  if (!s.ord.broken) return MZERO
  let mult = MONE
  for (const fn of speedMods) {
    try {
      const v = fn(s)
      if (v != null && !isBadM(v)) mult = mmul(mult, v)
      if (isBadM(mult)) return MZERO
    } catch { /* 模块未就绪 */ }
  }
  let exp = 1
  for (const fn of speedExps) {
    try { const v = fn(s); if (v && isFinite(v)) exp *= v } catch { /* 模块未就绪 */ }
  }
  if (!isFinite(exp) || exp <= 0) exp = 1
  const g = (mult.eq(1) || exp === 1) ? mmul(ordBaseGain(s), mult) : mmul(ordBaseGain(s), mpow(mult, exp))
  return isBadM(g) ? MZERO : g
}

// 各层重置周期内累计获得的序数值（旧存档字段为 null 或已损坏为 NaN/Infinity 时用当前 ord.value 回退）
function cleanCum(v, s) { return v == null || isBadM(v) ? M(s.ord.value || 0) : v }
export function hydraCumOrd(s) { return cleanCum(s.ord.hydraGain, s) }
export function neCumOrd(s) { return cleanCum(s.ord.neGain, s) }
export function peCumOrd(s) { return cleanCum(s.ord.peGain, s) }

export function addCumOrdinal(s, amount) {
  if (!amount || isBadM(amount) || !amount.gt(0)) return
  const hv = madd(hydraCumOrd(s), amount), nv = madd(neCumOrd(s), amount), pv = madd(peCumOrd(s), amount)
  if (isBadM(hv) || isBadM(nv) || isBadM(pv)) return
  s.ord.hydraGain = hv
  s.ord.neGain = nv
  s.ord.peGain = pv
}

// 序数值入账（突破无限后按秒增长，当前拥有上限为 ordCap；周期累计收入不受上限截断）
export function addOrdinal(s, amount) {
  if (!s.ord.broken || !amount || isBadM(amount)) return
  const cap = ordCap(s)
  let v = madd(s.ord.value, amount)
  if (v.gt(cap)) v = cap
  const gained = msub(v, s.ord.value)
  s.ord.value = v
  if (gained.gt(0)) s.ord.total = madd(s.ord.total || MZERO, gained)
  addCumOrdinal(s, amount)
}

export default {
  MIN_BASE, MAX_BASE, BOLD_UPS, NOTATION_LIMIT, HYDRA_MODE_REQ, BO_LIMIT, BMS_LIMIT, ordCap,
  baseOf, seqValue, valueToSeq, seqText, ordinalText,
  cnfText, ordinalCNF,
  ordV, ordAtLeast, addOrdMult, addOrdExp, ordGain, ordBaseGain, addOrdinal
}
