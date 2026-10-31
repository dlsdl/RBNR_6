// registry.js —— 通用可购买项模型
// def 字段：
//   id, layer, row, col, bold, title, desc(s,d)
//   curr(s) -> 'number'|'ae'|'me'|'ee'|'obs'|'comp'|'qol'
//   cost(s, bought) -> Decimal（下一个的单价）
//   max(s) -> 数字（一次性=1，无限=Infinity；默认 1）
//   unlocked(s,d) -> bool（默认 true）
//   canBuy(s,d) -> 额外可购判定
//   geo: {base(s), rate} 几何价（buyMax 用闭式）
//   onBuy(s, n) -> 特殊记账
import { d, ZERO, gt, gte, sub as nsub } from './bignum.js'
import { affordGeometric } from './bignum.js'

const items = new Map()

export function register(def) {
  items.set(def.id, def)
  return def
}
export function registerMany(defs) { defs.forEach(register) }
export function get(id) { return items.get(id) }
export function all() { return [...items.values()] }
export function owned(s, id) { return s.up[id] || 0 }

export function maxOf(def, s) {
  if (!def.max) return 1
  return def.max(s)
}

export function nextCost(def, s) {
  return d(def.cost(s, owned(s, def.id)))
}

export function isUnlocked(def, s, der) {
  return def.unlocked ? !!def.unlocked(s, der) : true
}

export function roomLeft(def, s) {
  const m = maxOf(def, s)
  if (m === Infinity) return Infinity
  return Math.max(0, m - owned(s, def.id))
}

function geoBase(def, s) {
  return d(typeof def.geo.base === 'function' ? def.geo.base(s) : def.geo.base)
}

// 总价（bought 起买 n 个）
export function sumCost(def, s, bought, n) {
  if (n <= 0) return ZERO
  if (def.geo) {
    const base = geoBase(def, s)
    const rate = d(def.geo.rate)
    if (rate.eq(1)) return base.mul(n)
    return base.mul(rate.pow(bought)).mul(rate.pow(n).sub(1)).div(rate.sub(1))
  }
  let sum = ZERO
  for (let k = 0; k < n; k++) sum = sum.add(def.cost(s, bought + k))
  return sum
}

// ---- 自动最大购买（零循环）：用单价反函数直接求"第 n 个单价 ≤ 当前资源"的最大 n ----
// 不逐次扣费、不循环——自动购买解锁后，等级每 tick 直接被设定到当前资源支撑得起的上限
function autoMoney(def, s) {
  const key = def.curr(s)
  return key === 'qol' ? d(s.qol.points) : d(s.res[key])
}

export function autoMaxLevel(def, s) {
  const cur = owned(s, def.id)
  if (def.unlocked && !def.unlocked(s)) return cur
  const cap = maxOf(def, s)
  const money = autoMoney(def, s)
  let target = 0
  if (def.geo) {
    // 单价 base*rate^b（b 从 0 起）≤ money → b ≤ log_rate(money/base)，可买数量 = b+1
    const base = geoBase(def, s), rate = d(def.geo.rate)
    if (rate.eq(1)) target = money.div(base).floor().toNumber()
    else if (money.gte(base)) target = money.div(base).log(rate).floor().add(1).toNumber()
  } else if (typeof def.invMax === 'function') {
    target = def.invMax(s, money)
  } else {
    return cur // 没有闭式反函数的购买项不参与自动最大
  }
  if (!(target >= 0)) target = 0
  if (cap !== Infinity) target = Math.min(target, cap)
  return Math.max(cur, target)
}

// 直接把等级设定到自动最大上限（不扣费）
export function applyAutoMax(s, id) {
  const def = get(id)
  if (!def) return
  const lvl = autoMaxLevel(def, s)
  if (lvl > owned(s, id)) s.up[id] = lvl
}

// 在货币 money 下最多还能买几个
export function maxAfford(def, s, money) {
  money = d(money)
  const bought = owned(s, def.id)
  const left = roomLeft(def, s)
  if (left <= 0) return 0
  if (def.maxBuy) return Math.min(left, def.maxBuy(s, money, bought))
  if (def.geo) {
    return Math.min(left, affordGeometric(money, geoBase(def, s), d(def.geo.rate), bought))
  }
  // 通用：单价指数探上界 + 二分（循环求和，小限购项用；安全阀 20000）
  if (d(def.cost(s, bought)).gt(money)) return 0
  let hi = 1
  const cap = Math.min(left, 20000)
  while (hi < cap && d(def.cost(s, bought + hi)).lte(money)) hi *= 2
  let l = 0, r = Math.min(hi, cap), ans = 0
  while (l <= r) {
    const mid = (l + r) >> 1
    if (sumCost(def, s, bought, mid).lte(money)) { ans = mid; l = mid + 1 }
    else r = mid - 1
  }
  return Math.min(ans, left)
}
