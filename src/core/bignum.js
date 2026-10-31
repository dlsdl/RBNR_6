// bignum.js —— 全游戏唯一直接 import break_eternity 的文件
// 第二阶段接入 metanum 时，只需新增适配器并按 universe 分流，其余引擎代码不动。
import Decimal from 'break_eternity.js'

export { Decimal }

// 构造器：N.d(10) / N.d('1e100') / N.d(decimal)
export const d = (v) => (v instanceof Decimal ? v : new Decimal(v))

export const D = d

// 常用常量
export const ZERO = new Decimal(0)
export const ONE = new Decimal(1)
export const TWO = new Decimal(2)
export const TEN = new Decimal(10)
export const HUNDRED = new Decimal(100)
export const E = new Decimal(Math.E)

// 四则（返回 Decimal，参数可 number/string/Decimal）
export const add = (a, b) => d(a).add(b)
export const sub = (a, b) => d(a).sub(b)
export const mul = (a, b) => d(a).mul(b)
export const div = (a, b) => d(a).div(b)
export const neg = (a) => d(a).neg()
export const abs = (a) => d(a).abs()

export const pow = (a, b) => d(a).pow(b)
export const pow10 = (e) => Decimal.pow10(e)
export const expn = (x) => d(x).exp()
// 对数参数一律钳制到 ≥1（负参数/NaN 会把整条生产链污染成 NaN）；
// 需要对 <1 取负对数的机制（如 τ2 逼近误差）请直接用 Decimal 实例的 .log10()
export const log10 = (x) => {
  const v = d(x)
  if (v.isNan()) return ZERO
  return v.lt(1) ? ZERO : v.log10()
}
export const ln = (x) => {
  const v = d(x)
  if (v.isNan()) return ZERO
  return v.lt(1) ? ZERO : v.ln()
}
export const log = (x, base) => {
  const v = d(x)
  if (v.isNan()) return ZERO
  return v.lt(1) ? ZERO : v.log(base)
}
export const sqrt = (x) => d(x).sqrt()

export const floor = (x) => d(x).floor()
export const ceil = (x) => d(x).ceil()
export const round = (x) => d(x).round()
export const min = (...xs) => Decimal.min(...xs.map(d))
export const max = (...xs) => Decimal.max(...xs.map(d))
export const clamp = (x, lo, hi) => {
  x = d(x); lo = d(lo); hi = d(hi)
  return x.lt(lo) ? lo : (x.gt(hi) ? hi : x)
}

// tetrate(base, height) = base^^height；slog(x, base)
export const tetr = (base, height) =>
  Decimal.tetrate(typeof base === 'number' ? base : d(base).toNumber(), typeof height === 'number' ? height : d(height))
export const slog = (x, base = 10) => d(x).slog(base)

export const eq = (a, b) => d(a).eq(b)
export const gt = (a, b) => d(a).gt(b)
export const gte = (a, b) => d(a).gte(b)
export const lt = (a, b) => d(a).lt(b)
export const lte = (a, b) => d(a).lte(b)

export const isFinite = (x) => d(x).isFinite()

// ---- 购买辅助 ----
// 几何级数价格 cost(k)=base*rate^k，从已有 bought 个、货币 money 出发，求还能买几个
export function affordGeometric(money, base, rate, bought = 0) {
  money = d(money); base = d(base); rate = d(rate)
  if (rate.eq(1)) return money.div(base).floor().toNumber()
  // bought + n 个的总价 = base*rate^bought*(rate^n-1)/(rate-1) <= money
  // n <= log(rate)(money*(rate-1)/(base*rate^bought) + 1)
  const k = money.mul(rate.sub(1)).div(base.mul(rate.pow(bought))).add(1)
  if (k.lte(1)) return 0
  return Decimal.max(k.log(rate).floor(), 0).toNumber()
}

// 任意单调价格函数的最大可购买数（指数探上界 + 二分）
// totalCost(bought, n) = sum_{k=bought}^{bought+n-1} costAt(k)
export function affordArbitrary(money, bought, costAt) {
  money = d(money)
  if (costAt(bought).gt(money)) return 0
  let lo = 1
  let hi = 1
  // 指数探上界（用单价近似，快）；再用累计价校验
  const sumCost = (n) => {
    let s = new Decimal(0)
    for (let k = bought; k < bought + n; k++) s = s.add(costAt(k))
    return s
  }
  while (costAt(bought + hi).lte(money) && hi < 1e9) hi *= 2
  // 二分
  let ans = 0
  let l = 0, r = hi
  // 为避免大 n 的 sumCost 过慢，几何级价格用闭式；这里对 n 做二分但用积分近似：
  // 实际调用方多为几何/超几何价，优先尝试闭式失败再退化。
  while (l <= r) {
    const mid = (l + r) >> 1
    if (mid === 0) { ans = Math.max(ans, 0); l = mid + 1; continue }
    if (sumCost(mid).lte(money)) { ans = mid; l = mid + 1 } else r = mid - 1
    if (mid > 200000) break // 安全阀
  }
  return ans
}

export const N = {
  d, D, Decimal,
  ZERO, ONE, TWO, TEN, HUNDRED, E,
  add, sub, mul, div, neg, abs, pow, pow10, expn, log10, ln, log, sqrt,
  floor, ceil, round, min, max, clamp, tetr, slog,
  eq, gt, gte, lt, lte, isFinite,
  affordGeometric, affordArbitrary
}

export default N
