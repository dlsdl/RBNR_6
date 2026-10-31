// format.js —— AD 风格数字格式化、时间格式化
// 记号：普通 < 1e1000 → 1,000 / 1.000e308 / e6.871e10；tetration → 1.000F100（=10^^100）
import { d, ZERO, ONE, TEN, log10, pow10, slog, tetr, lt } from './bignum.js'

const EXP_PLAIN = 1e10                        // 指数仍以整数显示的上限
const EXP_F_THRESHOLD = d('1e10000000000')    // 10^^3；log10(x) 超过它 ⇔ slog(x) ≥ 4，进入 F 记号

function mantissa(e) {
  // e = log10(x)，返回 x 的尾数（1..10）
  return TEN.pow(e.sub(e.floor())).toNumber()
}

function intFmt(n) {
  if (typeof n === 'number' && Number.isInteger(n) && Math.abs(n) < 1e15) {
    return n.toLocaleString('en-US')
  }
  return String(n)
}

// 核心格式化
export function fmt(value, digits = 3) {
  if (value === null || value === undefined) return '?'
  let x = d(value)
  if (x.isNan()) return 'NaN'
  if (!x.isFinite()) return x.lt(0) ? '-∞' : '∞'
  if (x.lt(0)) return '-' + fmt(x.neg(), digits)
  if (x.eq(0)) return '0'
  if (x.lt(1)) return x.toFixed(Math.max(digits, 2)).replace(/0+$/, '').replace(/\.$/, '')

  const e = x.log10()

  // 普通数字
  if (e.lt(6)) {
    if (x.eq(x.floor()) && x.lt(1e6)) return intFmt(x.toNumber())
    const n = x.toNumber()
    if (Number.isInteger(n)) return intFmt(n)
    return n.toLocaleString('en-US', { maximumSignificantDigits: digits + 1 })
  }

  // 科学计数 / 超指数
  if (e.lt(EXP_F_THRESHOLD)) {
    const m = mantissa(e)
    if (e.lt(EXP_PLAIN)) {
      return `${m.toFixed(digits)}e${intFmt(e.floor().toNumber())}`
    }
    // e1,048,575 / e6.871e10 / ee1.000e10 形式
    return `e${fmt(e, digits)}`
  }

  // F 记号（tetration）：1.000Fh = 10^^h
  const s = x.slog(10)
  const h = s.floor()
  const r = s.sub(h).toNumber()
  const hi = h.toNumber()
  if (r < 1e-9) return `${(1).toFixed(digits)}F${intFmt(hi)}`
  const m = Math.pow(10, r)
  return `${m.toFixed(digits)}F${intFmt(hi)}`
}

// 新闻里用的 H()：与 fmt 相同
export const H = (x) => fmt(x, 4)

// 随机 4 位十六进制（news151 用）
export function tz() {
  return Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0')
}

// 速率格式化：+x/秒
export function fmtRate(rate) {
  const r = d(rate)
  if (r.lte(0)) return '+0/秒'
  return `+${fmt(r)}/秒`
}

// 时间（秒）→ 文本
export function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec))
  const d_ = Math.floor(sec / 86400)
  const h = Math.floor((sec % 86400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const parts = []
  if (d_) parts.push(`${d_}天`)
  if (h || d_) parts.push(`${h}时`)
  if (m || h || d_) parts.push(`${m}分`)
  parts.push(`${s}秒`)
  return parts.join('')
}

// 百分比
export function fmtPct(x, digits = 1) {
  return `${(d(x).toNumber() * 100).toFixed(digits)}%`
}

export default { fmt, H, tz, fmtRate, fmtTime, fmtPct }
