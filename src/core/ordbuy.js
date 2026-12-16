// ordbuy.js —— 第4层及以后的购买项注册表（MetaNum 定价，与 registry.js 平行）
// def = {
//   id, title, desc(s)->html,
//   curr(s) -> 'ord'|'he'|'ne'|'pe'|'ded'|'hd'|'sol'|'th'|'cry',
//   price(s, bought) -> MetaNum,          // 下一个的价格
//   priceText(s) -> string,               // 价格显示（序数记号等）
//   max(s) -> number,                     // 默认 1
//   geo: { base(s)->MetaNum, rate(s)->number },  // 可选：几何价（buyMax 闭式）
//   unlocked(s), canBuy(s), onBuy(s, n), allowMax(s)
// }
// 拥有量存在 s.up[id]（与第0~3层同一张表，互不冲突）
import { M, MZERO, MONE, mmul, mdiv, madd, msub, mpow, mgte, mlt, mfloor, mToInt, mToNum, fmtM } from './metanum.js'

const items = new Map()

// 货币表：key -> { name, get(s), set(s,v), sub(s,v) }
export const CURRENCIES = {
  ord: { name: '序数值', get: (s) => s.ord.value, set: (s, v) => { s.ord.value = v } },
  he: { name: '九头蛇能量', get: (s) => s.he.energy, set: (s, v) => { s.he.energy = v } },
  ne: { name: '非递归能量', get: (s) => s.ne.energy, set: (s, v) => { s.ne.energy = v } },
  pe: { name: '证明论能量', get: (s) => s.pe.energy, set: (s, v) => { s.pe.energy = v } },
  ded: { name: '推演能量', get: (s) => s.nt5.ded, set: (s, v) => { s.nt5.ded = v } },
  insp: { name: '灵感能量', get: (s) => s.garden.insp, set: (s, v) => { s.garden.insp = v } },
  hd: { name: '九头蛇的头', get: (s) => s.he.heads, set: (s, v) => { s.he.heads = v } },
  sol: { name: '九头蛇溶液', get: (s) => s.he.dil.solution, set: (s, v) => { s.he.dil.solution = v } },
  th: { name: '非递归理论', get: (s) => s.ne.theo, set: (s, v) => { s.ne.theo = v } },
  // 生活质量水晶是普通数字计数器，包一层 MetaNum 以统一接口
  cry: { name: '生活质量水晶', get: (s) => M(s.pe.crystals), set: (s, v) => { s.pe.crystals = mToNum(v) } }
}

export function currName(key) { return (CURRENCIES[key] || { name: key }).name }

export function register(def) { items.set(def.id, def); return def }
export function registerMany(defs) { defs.forEach(register) }
export function get(id) { return items.get(id) }
export function all() { return [...items.values()] }
export function owned(s, id) { return s.up[id] || 0 }

function moneyOf(s, key) {
  const c = CURRENCIES[key]
  return c ? M(c.get(s)) : MZERO
}
function spend(s, key, amount) {
  const c = CURRENCIES[key]
  if (!c) return
  c.set(s, msub(c.get(s), amount))
}

// 第2次果报后：U4 类升级除 U4-2 外全部失效（已清零且锁定购买）
export function isLocked(s, id) {
  return !!(s.gb && s.gb.count >= 2 && /^U4-/.test(id) && id !== 'U4-2')
}

export function isUnlocked(def, s) {
  if (isLocked(s, def.id)) return false
  return def.unlocked ? !!def.unlocked(s) : true
}

// geo.base / geo.rate 均可为常量或函数
function geoBase(def, s) {
  const b = def.geo.base
  return typeof b === 'function' ? b(s) : b
}
function geoRate(def, s) {
  const r = def.geo.rate
  return typeof r === 'function' ? r(s) : r
}

export function nextPrice(def, s) {
  const bought = owned(s, def.id)
  if (def.geo) return mmul(M(geoBase(def, s)), mpow(geoRate(def, s), bought))
  return M(def.price(s, bought))
}

export function roomLeft(def, s) {
  const m = def.max ? def.max(s) : 1
  if (m === Infinity) return Infinity
  return Math.max(0, m - owned(s, def.id))
}

// 从 bought 起买 n 个的总价
function sumPrice(def, s, bought, n) {
  if (def.geo) {
    const base = M(geoBase(def, s))
    const rate = geoRate(def, s)
    if (rate === 1) return mmul(base, n)
    return mmul(mmul(base, mpow(rate, bought)), mdiv(msub(mpow(rate, n), 1), rate - 1))
  }
  let sum = MZERO
  for (let k = 0; k < n; k++) sum = madd(sum, def.price(s, bought + k))
  return sum
}

// 当前货币下最多还能买几个
export function maxAfford(def, s) {
  const money = moneyOf(s, def.curr(s))
  const bought = owned(s, def.id)
  const left = roomLeft(def, s)
  if (left <= 0) return 0
  if (def.geo) {
    const base = M(geoBase(def, s))
    const rate = geoRate(def, s)
    if (rate === 1) return Math.min(left, mToInt(mdiv(money, base), left))
    if (money.lt(base)) return 0
    // n ≤ log_rate(money·(rate-1)/(base·rate^bought) + 1)
    const k = madd(mmul(money, rate - 1), 0)
    const ratio = mdiv(mmul(money, rate - 1), mmul(base, mpow(rate, bought)))
    const n = mToInt(mfloor(ratio.add(1).log(rate)), left)
    return Math.min(left, Math.max(0, n))
  }
  // 通用：单价指数探上界 + 二分（限 10000，小限购项用）
  if (M(def.price(s, bought)).gt(money)) return 0
  let hi = 1
  const cap = Math.min(left, 10000)
  while (hi < cap && hi < 1e9 && M(def.price(s, bought + hi)).lte(money)) hi *= 2
  let l = 0, r = Math.min(hi, cap), ans = 0
  while (l <= r) {
    const mid = (l + r) >> 1
    if (sumPrice(def, s, bought, mid).lte(money)) { ans = mid; l = mid + 1 } else r = mid - 1
  }
  return Math.min(ans, left)
}

// 购买：mode = 'one' | 'max'
export function buy(id, mode = 'one') {
  const s = stateRef
  if (!s) return
  const def = items.get(id)
  if (!def) return
  if (!isUnlocked(def, s)) return
  if (roomLeft(def, s) <= 0) return
  if (def.canBuy && !def.canBuy(s)) return
  const key = def.curr(s)
  const money = moneyOf(s, key)
  const bought = owned(s, def.id)
  let n = mode === 'max' ? maxAfford(def, s) : (nextPrice(def, s).lte(money) ? 1 : 0)
  if (n <= 0) return
  const cost = sumPrice(def, s, bought, n)
  if (moneyOf(s, key).lt(cost)) return
  if (mode === 'one') spend(s, key, cost)
  s.up[id] = bought + n
  if (def.onBuy) def.onBuy(s, n)
}

// 引擎状态引用（由 ordinal 层启动时注入，避免循环依赖）
let stateRef = null
export function bindOrdBuyState(s) { stateRef = s }

export default { register, registerMany, get, all, owned, buy, maxAfford, nextPrice, roomLeft, isUnlocked, CURRENCIES, currName, bindOrdBuyState }
