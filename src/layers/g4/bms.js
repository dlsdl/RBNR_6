// bms.js —— 第4层 · BMS（果报1次后解锁）：4 个维度 + U4-11~20
import { M, MZERO, MONE, MetaNum, madd, msub, mmul, mpow, mdiv, mfloor, mlog10, mToNum, fmtM } from '../../core/metanum.js'
import { registerMany, owned, nextPrice, buy as ordBuy } from '../../core/ordbuy.js'
import { addProducer, addAutoBuyer, addTimeSpeed } from '../../core/engine.js'
import { addOrdMult, baseOf, valueToSeq, BMS_LIMIT, NOTATION_LIMIT } from '../../core/ordinal.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { effect as unocfEffect } from '../g6/unocf.js'
import { getState as getS } from '../../core/engine.js'

const DIMS = [
  { name: '第一 BMS 维度', interval: 2, base: 10 },
  { name: '第二 BMS 维度', interval: 4, base: 100 },
  { name: '第三 BMS 维度', interval: 8, base: 1e4 },
  { name: '第四 BMS 维度', interval: 16, base: 1e8 }
]

export function resetBms(s) {
  s.bms = { energy: MZERO, dims: [0, 0, 0, 0], made: [MZERO, MZERO, MZERO, MZERO], prog: [0, 0, 0, 0] }
}

function priceExp(s) { return s.up['U4-13'] ? 0.5 : 1 }
export function dimPrice(s, i) {
  const n = ownedDim(s, i)
  return mpow(M(DIMS[i].base), (n + 1) * priceExp(s))
}
function ownedDim(s, i) { return s.bms.dims[i] || 0 }

function dimMult(s, i) {
  let m = MONE
  if (s.up['U4-11']) m = mmul(m, mpow(M(2), ownedDim(s, i)))
  if (s.up['U4-12']) m = mmul(m, 3)
  if (s.up['U4-15']) m = mmul(m, mpow(M(1 + (i + 1) * 1.05), ownedDim(s, i)))
  if (s.up['U4-18']) m = mmul(m, madd(mlog10(madd(s.he.energy, 10)), 0))
  if (s.up['U4-19']) m = mmul(m, madd(s.ne.energy, 3))
  if (s.up['U4-20']) m = mmul(m, mpow(M(10), madd(s.pe.energy, 1)))
  return m
}

export function bmsSpeedMult(s) {
  let m = unocfEffect(s)
  if (s.nt5.bmsLem && s.nt5.bmsLem[4]) m = mmul(m, 1e6)
  return m
}

// 从当前级起买 n 个的总价（几何价闭式）
function dimSum(s, i, n) {
  const r = mpow(M(DIMS[i].base), priceExp(s))
  const first = dimPrice(s, i)
  if (n <= 1) return n === 1 ? first : MZERO
  return mmul(first, mdiv(msub(mpow(r, n), 1), msub(r, 1)))
}
function buyDim(s, i, mode = 'one') {
  const n0 = ownedDim(s, i)
  const price = dimPrice(s, i)
  if (mode === 'max') {
    let lo = 0, hi = Math.max(1, Math.min(1000, mToNum(s.ord.value.gte(price) ? M(1e6) : 0)))
    let ans = 0
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      if (s.ord.value.gte(dimSum(s, i, mid))) { ans = mid; lo = mid + 1 } else hi = mid - 1
    }
    if (ans <= 0) return
    s.ord.value = msub(s.ord.value, dimSum(s, i, ans))
    s.bms.dims[i] = n0 + ans
    return
  }
  if (s.ord.value.lt(price)) return
  s.ord.value = msub(s.ord.value, price)
  s.bms.dims[i] = n0 + 1
}

// 维度生产：每次进度充满后按 (已购买数量 + 已生成该维度数量) × 乘数 生成下一级
// 第一维度生成 BMS 能量；第二/三/四维度分别生成第一/二/三维度（存入 made[0..2]）
addProducer((s, _d, dt) => {
  if (!s.gb || s.gb.count < 1) return
  const sn = mToNum(bmsSpeedMult(s))
  const speed = isFinite(sn) && sn > 0 ? sn : 1e300
  for (let i = 0; i < 4; i++) {
    s.bms.prog[i] += dt * speed / DIMS[i].interval
    const fills = Math.floor(s.bms.prog[i])
    if (fills <= 0) continue
    s.bms.prog[i] -= fills
    const mult = dimMult(s, i)
    const count = madd(s.bms.made[i], ownedDim(s, i))
    const amount = mmul(mmul(count, mult), fills)
    if (i === 0) s.bms.energy = madd(s.bms.energy, amount)
    else s.bms.made[i - 1] = madd(s.bms.made[i - 1], amount)
  }
  // U4-14：基于 log10(BMS 能量+1)，每秒生成第四维度
  if (s.up['U4-14']) {
    let amt = mlog10(madd(s.bms.energy, 1))
    if (s.up['U4-16']) amt = mpow(amt, 3)
    s.bms.made[3] = madd(s.bms.made[3], mmul(amt, dt))
  }
})

// U4-17 自动购买维度
addAutoBuyer((s) => {
  if (!s.gb || s.gb.count < 1 || !s.up['U4-17']) return
  for (let i = 0; i < 4; i++) buyDim(s, i, 'max')
}, false)

// BMS 能量加成序数值获取 ×(1+BMS能量)
addOrdMult((s) => {
  if (!s.gb || s.gb.count < 1) return MONE
  return madd(s.bms.energy, 1)
})

// ---- U4-11~20 ----
const DEFS = [
  { id: 'U4-11', title: 'U4-11', curr: () => 'ord', max: () => 1, desc: '每购买一个维度，它的乘数就乘以 2。', price: () => M(1000), priceText: () => '1000', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-12', title: 'U4-12', curr: () => 'ord', max: () => 1, desc: '所有维度的乘数乘以 3。', price: () => M('1e6'), priceText: () => '1e6', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-13', title: 'U4-13', curr: () => 'ord', max: () => 1, desc: '4 个维度的价格变为原来的 0.5 次方。', price: () => M('1e9'), priceText: () => '1e9', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-14', title: 'U4-14', curr: () => 'ord', max: () => 1, desc: '基于 log₁₀(BMS能量+1)，每秒生成第四 BMS 维度。', price: () => M('1e12'), priceText: () => '1e12', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-15', title: 'U4-15', curr: () => 'ord', max: () => 1, desc: '每购买一个维度，它的乘数乘以 1+维度编号×1.05。', price: () => M('1e15'), priceText: () => '1e15', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-16', title: 'U4-16', curr: () => 'ord', max: () => 1, desc: 'U4-14 的效果变为原来的立方。', price: () => M('1e18'), priceText: () => '1e18', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-17', title: 'U4-17', curr: () => 'ord', max: () => 1, desc: '自动购买 BMS 维度。', price: () => M('1e21'), priceText: () => '1e21', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-18', title: 'U4-18', curr: () => 'ord', max: () => 1, desc: '九头蛇能量加成 BMS 维度乘数 ×log₁₀(九头蛇能量+10)。', price: () => M('1e30'), priceText: () => '1e30', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-19', title: 'U4-19', curr: () => 'ord', max: () => 1, desc: '非递归能量加成 BMS 维度乘数 ×(非递归能量+3)。', price: () => M('1e160'), priceText: () => '1e160', unlocked: (s) => s.gb.count >= 1 },
  { id: 'U4-20', title: 'U4-20', curr: () => 'ord', max: () => 1, desc: '证明论能量加成 BMS 维度乘数 ×10^(证明论能量+1)。', price: () => M('e1e160'), priceText: () => 'e1e160', unlocked: (s) => s.gb.count >= 1 }
]
registerMany(DEFS)

// ---- BMS 打表（策划案：序数值 ≥ ε₀ 的部分按表切换，到达 BMS 极限后不再切换） ----
// v = 策划案左列的序数值字符串；c = 等价的 4{α}4 超运算系数（CNF，低位在前），
// 用于 metanum 无法 fromString 的复合字母形式；两者都没有的行用相邻行几何插值补齐显示切换点。
const TABLE = [
  { v: 'E8.072E153', bms: '(0,0)(1,1)' },
  { v: 'E3.229E154', bms: '(0,0)(1,1)(1,0)(2,1)(2,0)' },
  { v: 'E2.067E156', bms: '(0,0)(1,1)(1,0)(2,1)(2,0)(3,0)' },
  { v: 'E1.082E308', bms: '(0,0)(1,1)(1,0)(2,1)(2,0)(3,0)(4,0)' },
  { v: 'EE2.586E9', bms: '(0,0)(1,1)(1,0)(2,1)(2,0)(3,0)(4,0)(4,0)' },
  { v: 'EE2.049E38', bms: '(0,0)(1,1)(1,0)(2,1)(2,0)(3,0)(4,0)(4,0)(4,0)' },
  { v: 'EE8.072E153', bms: '(0,0)(1,1)(1,0)(2,1)(2,0)(3,1)' },
  { v: '2.187F5', bms: '(0,0)(1,1)(1,0)(2,1)(2,0)(3,1)(3,0)(4,1)' },
  { v: '2.187F6', bms: '(0,0)(1,1)(1,1)' },
  { v: '2.187F9', bms: '(0,0)(1,1)(1,1)(1,1)' },
  { v: '2.187F12', bms: '(0,0)(1,1)(2,0)' },
  { v: '2.187F768', bms: '(0,0)(1,1)(2,0)(3,0)' },
  { v: 'F4.022E154', bms: '(0,0)(1,1)(2,0)(3,0)(4,0)' },
  { v: 'FE8.072E153', bms: '(0,0)(1,1)(2,0)(3,1)' },
  { v: 'FFE8.072E153', bms: '(0,0)(1,1)(2,0)(3,1)(4,0)(5,1)' },
  { v: 'FFFE8.072E153', bms: '(0,0)(1,1)(2,0)(3,1)(4,0)(5,1)(6,0)(7,1)' },
  { v: '3.340G5', bms: '(0,0)(1,1)(2,1)' },
  { v: '3.340G9', bms: '(0,0)(1,1)(2,1)(1,1)(2,1)' },
  { v: '3.340G13', bms: '(0,0)(1,1)(2,1)(1,1)(2,1)(1,1)(2,1)' },
  { v: '3.340G17', bms: '(0,0)(1,1)(2,1)(2,0)' },
  { v: '3.340G1025', bms: '(0,0)(1,1)(2,1)(2,0)(3,0)' },
  { v: 'G5.363E154', bms: '(0,0)(1,1)(2,1)(2,0)(3,0)(4,0)' },
  { v: 'GE8.072E153', bms: '(0,0)(1,1)(2,1)(2,0)(3,1)' },
  { bms: '(0,0)(1,1)(2,1)(2,0)(3,1)(4,0)(5,1)' }, // GF2.187F3
  { bms: '(0,0)(1,1)(2,1)(2,0)(3,1)(4,0)(5,1)(6,0)(7,1)' }, // GFF2.187F3
  { bms: '(0,0)(1,1)(2,1)(2,0)(3,1)(4,1)' }, // G3.340G5
  { bms: '(0,0)(1,1)(2,1)(2,0)(3,1)(4,1)(4,0)(4,1)(5,1)' }, // GG3.340G5
  { v: '3.524H4', bms: '(0,0)(1,1)(2,1)(2,0)(3,1)(4,1)(4,0)(4,1)(5,1)(6,0)(6,1)(7,1)' },
  { v: '3.524H5', bms: '(0,0)(1,1)(2,1)(2,1)' },
  { v: '3.524H9', bms: '(0,0)(1,1)(2,1)(2,1)(1,1)(2,1)(2,1)' },
  { v: '3.524H13', bms: '(0,0)(1,1)(2,1)(2,1)(1,1)(2,1)(2,1)(1,1)(2,1)(2,1)' },
  { v: '3.524H17', bms: '(0,0)(1,1)(2,1)(2,1)(2,0)' },
  { v: 'HE8.072E153', bms: '(0,0)(1,1)(2,1)(2,1)(2,0)(3,1)' },
  { bms: '(0,0)(1,1)(2,1)(2,1)(2,0)(3,1)(4,1)(4,1)' }, // H3.524H5
  { bms: '(0,0)(1,1)(2,1)(2,1)(2,0)(3,1)(4,1)(4,1)(4,0)(5,1)(6,1)(6,1)' }, // HH3.524H5
  { v: '3.547I4', bms: '(0,0)(1,1)(2,1)(2,1)(2,0)(3,1)(4,1)(4,1)(4,0)(5,1)(6,1)(6,1)(6,0)(7,1)(8,1)(8,1)' },
  { v: '3.547I5', bms: '(0,0)(1,1)(2,1)(2,1)(2,1)' },
  { bms: '(0,0)(1,1)(2,1)(2,1)(2,1)(2,0)(3,1)(4,1)(4,1)(4,1)' }, // I3.547I5
  { bms: '(0,0)(1,1)(2,1)(2,1)(2,1)(2,0)(3,1)(4,1)(4,1)(4,1)(4,0)(5,1)(6,1)(6,1)(6,1)' }, // II3.547I5
  { v: '3.550J4', bms: '(0,0)(1,1)(2,1)(2,1)(2,1)(2,0)(3,1)(4,1)(4,1)(4,1)(4,0)(5,1)(6,1)(6,1)(6,1)(6,0)(7,1)(8,1)(8,1)(8,1)' },
  { v: '3.550J5', bms: '(0,0)(1,1)(2,1)(3,0)' },
  { v: 'AaE8.072E153', bms: '(0,0)(1,1)(2,1)(3,0)(4,1)' },
  { bms: '(0,0)(1,1)(2,1)(3,0)(4,1)(5,1)(6,0)' }, // Aa3.550J5
  { bms: '(0,0)(1,1)(2,1)(3,0)(4,1)(5,1)(6,0)(7,1)(8,1)(9,0)' }, // AbAa8.072Aa153
  { c: [2, 1], bms: '(0,0)(1,1)(2,1)(3,1)' }, // AbAbAa8.072Aa153
  { bms: '(0,0)(1,1)(2,1)(3,1)(4,0)' }, // AcAb8.072Ab153
  { c: [3, 1], bms: '(0,0)(1,1)(2,1)(3,1)(4,1)' }, // AcAcAb8.072Ab153
  { bms: '(0,0)(1,1)(2,1)(3,1)(4,1)(5,0)' }, // AdAc8.072Ac153
  { c: [4, 1], bms: '(0,0)(1,1)(2,2)' }, // AdAdAc8.072Ac153
  { c: [1, 2], bms: '(0,0)(1,1)(2,2)(3,2)' },
  { c: [2, 2], bms: '(0,0)(1,1)(2,2)(3,2)(4,2)' },
  { c: [3, 2], bms: '(0,0)(1,1)(2,2)(3,2)(4,2)(5,2)' },
  { c: [4, 2], bms: '(0,0)(1,1)(2,2)(3,3)' },
  { c: [1, 3], bms: '(0,0)(1,1)(2,2)(3,3)(4,3)' },
  { c: [2, 3], bms: '(0,0)(1,1)(2,2)(3,3)(4,3)(5,3)' },
  { c: [3, 3], bms: '(0,0)(1,1)(2,2)(3,3)(4,3)(5,3)(6,3)' },
  { c: [0, 0, 1], bms: '(0,0,0)(1,1,1)' },
  { bms: '(0,0,0)(1,1,1)(2,1,1)' }, // Aaa8.072Cd153
  { bms: '(0,0,0)(1,1,1)(2,1,1)(3,1,1)' }, // AaaCd8.072Cd153
  { bms: '(0,0,0)(1,1,1)(2,1,1)(3,1,1)(4,1,1)' }, // AaaAaa8.072Cd153
  { c: [1, 0, 1], bms: '(0,0,0)(1,1,1)(2,2,0)' },
  { c: [2, 0, 1], bms: '(0,0,0)(1,1,1)(2,2,0)(3,3,1)(4,4,0)' },
  { c: [3, 0, 1], bms: '(0,0,0)(1,1,1)(2,2,0)(3,3,1)(4,4,0)(5,5,1)(6,6,0)' },
  { c: [4, 0, 1], bms: '(0,0,0)(1,1,1)(2,2,1)' },
  { c: [4, 1, 1], bms: '(0,0,0)(1,1,1)(2,2,1)(3,3,1)' },
  { c: [4, 2, 1], bms: '(0,0,0)(1,1,1)(2,2,1)(3,3,1)(4,4,1)' },
  { c: [4, 3, 1], bms: '(0,0,0)(1,1,1)(2,2,2)' },
  { c: [1, 0, 2], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,0)' },
  { c: [2, 0, 2], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,1)' },
  { c: [4, 0, 2], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,2)' },
  { c: [4, 1, 2], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,2)(4,4,2)' },
  { c: [4, 2, 2], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,2)(4,4,2)(5,5,2)' },
  { c: [4, 3, 2], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,3)' },
  { c: [4, 0, 3], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,3)(4,4,3)' },
  { c: [4, 1, 3], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,3)(4,4,3)(5,5,3)' },
  { c: [4, 2, 3], bms: '(0,0,0)(1,1,1)(2,2,2)(3,3,3)(4,4,3)(5,5,3)(6,6,3)' },
  { c: [0, 0, 0, 1], bms: '(0,0,0,0)(1,1,1,1)' },
  { c: [4, 3, 3, 1], bms: '(0,0,0,0)(1,1,1,1)(2,2,2,2)' },
  { c: [4, 3, 3, 2], bms: '(0,0,0,0)(1,1,1,1)(2,2,2,2)(3,3,3,3)' },
  { limit: true, bms: '(0)(1^ω)(BMS极限)' }
]

function validM(v) { return !!v && !v.isNaN() && v.gt(0) }
for (const row of TABLE) {
  if (row.c) {
    try { row.value = MetaNum._hyperopFromOrdinal(M(4), M(4), row.c) } catch { row.value = null }
  } else if (row.limit) {
    row.value = BMS_LIMIT // 最后一行即 BMS 记号极限
  } else {
    const v = M(row.v)
    if (validM(v)) row.value = v
  }
}
// 无法精确求值的行：在相邻已知行之间按几何插值补齐（只影响显示切换点）
for (let i = 0; i < TABLE.length;) {
  if (TABLE[i].value) { i++; continue }
  let j = i
  while (j < TABLE.length && !TABLE[j].value) j++
  const prev = i > 0 ? TABLE[i - 1].value : null
  const next = j < TABLE.length ? TABLE[j].value : null
  const n = j - i
  for (let k = 0; k < n; k++) {
    const t = (k + 1) / (n + 1)
    TABLE[i + k].value = prev && next
      ? mmul(mpow(prev, 1 - t), mpow(next, t))
      : (prev || next || M(1))
  }
  i = j
}

// 普通序数表示（策划案表的第二列，与 TABLE 同序）
const ORD_TEXT = [
  'ε₀=PTO(Z₁)',
  'ε₀<sup>ω</sup>',
  'ε₀<sup>ω<sup>ω</sup></sup>',
  'ε₀<sup>ω<sup>ω<sup>ω</sup></sup></sup>',
  'ε₀<sup>ω<sup>ω<sup>ω<sup>2</sup></sup></sup></sup>',
  'ε₀<sup>ω<sup>ω<sup>ω<sup>3</sup></sup></sup></sup>',
  'ε₀<sup>ε₀</sup>',
  'ε₀<sup>ε₀<sup>ε₀</sup></sup>',
  'ε₁',
  'ε₂',
  'ε<sub>ω</sub>',
  'ε<sub>ω</sub><sup>ω</sup>',
  'ε<sub>ω</sub><sup>ω<sup>ω</sup></sup>',
  'ε<sub>ε₀</sub>',
  'ε<sub>ε<sub>ε₀</sub></sub>',
  'ε<sub>ε<sub>ε<sub>ε₀</sub></sub></sub>',
  'ζ₀',
  'ζ₁',
  'ζ₂',
  'ζ<sub>ω</sub>',
  'ζ<sub>ω</sub><sup>ω</sup>',
  'ζ<sub>ω</sub><sup>ω<sup>ω</sup></sup>',
  'ζ<sub>ε₀</sub>',
  'ζ<sub>ε<sub>ε₀</sub></sub>',
  'ζ<sub>ε<sub>ε<sub>ε₀</sub></sub></sub>',
  'ζ<sub>ζ₀</sub>',
  'ζ<sub>ζ<sub>ζ₀</sub></sub>',
  'ζ<sub>ζ<sub>ζ<sub>ζ₀</sub></sub></sub>',
  'η₀',
  'η₁',
  'η₂',
  'η<sub>ω</sub>',
  'η<sub>ε₀</sub>',
  'η<sub>η₀</sub>',
  'η<sub>η<sub>η₀</sub></sub>',
  'η<sub>η<sub>η<sub>η₀</sub></sub></sub>',
  'θ₀',
  'θ<sub>θ₀</sub>',
  'θ<sub>θ<sub>θ₀</sub></sub>',
  'θ<sub>θ<sub>θ<sub>θ₀</sub></sub></sub>',
  'ψ(Ω<sup>ω</sup>)',
  'ψ(Ω<sup>ε₀</sup>)',
  'ψ(Ω<sup>ψ(Ω<sup>ω</sup>)</sup>)',
  'ψ(Ω<sup>ψ(Ω<sup>ψ(Ω<sup>ω</sup>)</sup>)</sup>)',
  'ψ(Ω<sup>Ω</sup>)',
  'ψ(Ω<sup>Ω<sup>ω</sup></sup>)',
  'ψ(Ω<sup>Ω<sup>Ω</sup></sup>)',
  'ψ(Ω<sup>Ω<sup>Ω<sup>ω</sup></sup></sup>)',
  'ψ(ψ₁(0))',
  'ψ(Ω₂)',
  'ψ(Ω₂<sup>Ω₂</sup>)',
  'ψ(Ω₂<sup>Ω₂<sup>Ω₂</sup></sup>)',
  'ψ(ψ₂(0))',
  'ψ(Ω₃)',
  'ψ(Ω₃<sup>Ω₃</sup>)',
  'ψ(Ω₃<sup>Ω₃<sup>Ω₃</sup></sup>)',
  'ψ(Ω<sub>ω</sub>)=BO',
  'ψ(Ω<sub>ω<sup>2</sup></sub>)',
  'ψ(I<sub>ω</sub>)',
  'ψ(K<sub>ω</sub>)',
  'ψ(Π<sub>ω</sub>)=ψ(λα.+1-Π₀)',
  'ψ(λα.ψ<sub>Ω<sub>α+2</sub></sub>(λβ.β+1-Π₀)-Π₀)',
  'ψ(λα.ψ<sub>Ω<sub>α+2</sub></sub>(λβ.ψ<sub>Ω<sub>β+2</sub></sub>(λγ.γ+1-Π₀)-Π₀)-Π₀)',
  'ψ(λα.(Ω<sub>α+2</sub>)-Π₁)',
  'ψ(λα.(λβ.(Ω<sub>β+2</sub>)-Π₁)-Π₁)',
  'ψ(λα.(λβ.(λγ.(Ω<sub>γ+2</sub>)-Π₁)-Π₁)-Π₁)',
  'ψ(ψ<sub>a</sub>(a<sub>ω</sub>))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(ε<sub>a<sub>b</sub>+1</sub>+1)))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(Ω<sub>a<sub>b</sub>+1</sub>+1·ω)))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(a<sub>b</sub>+2·ω)))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(b<sub>2</sub>)))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(b<sub>3</sub>)))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(b<sub>ω</sub>)))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(ψ<sub>c</sub>(b<sub>c</sub>+2·ω))))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(ψ<sub>c</sub>(c<sub>2</sub>))))',
  'ψ(ψ<sub>a</sub>(ψ<sub>b</sub>(ψ<sub>c</sub>(c<sub>3</sub>))))',
  'ψ(ψ<sub>S</sub>(σS·ω))=TSSO',
  'ψ(ψ<sub>T</sub>(τT·ω))',
  'ψ(ψ<sub>U</sub>(υU·ω))',
  'SHO=PTO(Z₂)'
]

function tableRowIndex(v) {
  let idx = -1
  for (let i = 0; i < TABLE.length; i++) {
    if (v.gte(TABLE[i].value)) idx = i
    else break
  }
  return idx
}

export function tableBmsText(v) {
  const i = tableRowIndex(v)
  return i < 0 ? null : TABLE[i].bms
}

// 普通序数表示（超过 ε₀ 的部分按打表显示）
export function tableOrdText(v) {
  const i = tableRowIndex(v)
  return i < 0 ? null : ORD_TEXT[i]
}

// BMS 表示（ε₀ 以前每条序列单独加括号；之后按打表），250ms 缓存避免每帧分解大数
let _textCache = { at: 0, key: '', text: '(0)' }
function bmsText(s) {
  const now = performance.now()
  const key = `${baseOf(s)}|${fmtM(s.ord.value, 4)}`
  if (now - _textCache.at < 250 && _textCache.key === key) return _textCache.text
  let text = tableBmsText(s.ord.value)
  if (!text) {
    text = '(0)'
    try {
      const seq = valueToSeq(s.ord.value, baseOf(s), { left: 256 })
      const head = seq.slice(0, 32).map((n) => `(${n})`).join('')
      text = seq.length > 32 ? `${head}…` : head
    } catch { text = '…' }
  }
  _textCache = { at: now, key, text }
  return text
}

addTab({
  id: 'bms', title: 'BMS', parent: 'g4', order: 3,
  show: (s) => s.gb.count >= 1,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>BMS</h2><div class="tab-quote">序数记号 BMS：每个数字单独加一层括号。</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', 'BMS 维度'))
    const bars = el('div', 'bms-dims')
    const refs = DIMS.map((D, i) => {
      const row = el('div', 'bms-dim')
      const head = el('div', 'bms-dim-head')
      const title = el('div', 'buy-title', D.name)
      const target = i === 0 ? 'BMS 能量' : DIMS[i - 1].name
      const record = el('div', 'bms-dim-record', '')
      const actions = el('div', 'bms-dim-actions')
      const btn = el('button', 'btn', '购买')
      const maxBtn = el('button', 'btn mini', '最大')
      btn.addEventListener('click', () => { const s = getS(); if (s.gb.count >= 1) buyDim(s, i) })
      maxBtn.addEventListener('click', () => { const s = getS(); if (s.gb.count >= 1) buyDim(s, i, 'max') })
      actions.append(btn, maxBtn)
      head.append(title, record, actions)
      const bar = el('div', 'bms-dim-bar')
      const fill = el('div', 'bms-dim-fill')
      const pct = el('div', 'bms-dim-pct', '0.0%')
      bar.append(fill, pct)
      row.append(head, bar)
      bars.appendChild(row)
      return { i, D, target, row, record, btn, maxBtn, fill, pct }
    })
    root.appendChild(bars)
    root.appendChild(el('h3', '', 'BMS 升级'))
    const up = mountOrdBuyables(root, DEFS, { cols: 4 })
    return (s) => {
      const bms = s.bms
      info.innerHTML = `BMS 能量：<b>${fmtM(bms.energy)}</b> ｜ BMS 表示：<b>${bmsText(s)}</b><br/>`
        + `BMS 能量加成序数值获取 ×(1+BMS能量) ｜ 记号极限 ${fmtM(s.gb.count >= 1 ? BMS_LIMIT : NOTATION_LIMIT)}<br/>`
        + `维度速度加成：×${fmtM(bmsSpeedMult(s))}`
      for (const r of refs) {
        const n = ownedDim(s, r.i)
        const made = bms.made[r.i]
        const raw = Number(bms.prog[r.i])
        const prog = Number.isFinite(raw) ? Math.max(0, Math.min(100, raw * 100)) : 0
        const price = dimPrice(s, r.i)
        r.record.innerHTML = `已购 <b>${n}</b> ｜ 已生成 <b>${fmtM(made)}</b> ｜ 乘数 <b>${fmtM(dimMult(s, r.i))}</b> ｜ 产出：${r.target}<br/>`
          + `每 ${r.D.interval} 秒充满一次 ｜ 价格：${fmtM(price)} 序数值`
        r.fill.style.width = `${prog.toFixed(2)}%`
        r.pct.textContent = `${prog.toFixed(1)}%`
        r.btn.disabled = s.ord.value.lt(price)
        r.maxBtn.disabled = s.ord.value.lt(price)
      }
      up(s)
    }
  }
})
