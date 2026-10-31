// metanum.js —— 第4层及以后的 MetaNum 适配器
// 引擎其余部分只经过这里接触 metanum（与 bignum.js 对 break_eternity 的关系一致）。
// 第0~3层仍用 break_eternity（Decimal）；第4层起序数值等大数用 MetaNum。
// metanum 的 package.json main 为 "metanum.js"（无 ./ 前缀），rollup 无法解析裸标识符，
// 故直接引子路径文件；该文件为 UMD（module.exports = MetaNum）
import MetaNum from 'metanum/metanum.js'
import fmtMetaModule from 'metanum/format-metanum.js'

export { MetaNum }

// format-metanum 通过全局 MetaNum 构造器工作（其源码直接引用 MetaNum(...)）
if (typeof globalThis !== 'undefined' && !globalThis.MetaNum) globalThis.MetaNum = MetaNum
const metaFormat = fmtMetaModule && (fmtMetaModule.format || (fmtMetaModule.default && fmtMetaModule.default.format))

// 构造器：M(10) / M('1e100') / M(metaNumInstance)
// 对其他大数对象（如旧存档里的 Decimal）按字符串迁移，避免 MetaNum 参数错误
export const M = (v) => {
  if (v instanceof MetaNum) return v
  if (v && typeof v === 'object') {
    try { return new MetaNum(v.toString()) } catch { /* 交给构造器处理 */ }
  }
  return new MetaNum(v)
}

export const MZERO = M(0)
export const MONE = M(1)
export const MTEN = M(10)

// ---- 四则 / 幂 ----
export const madd = (a, b) => M(a).add(b)
export const msub = (a, b) => M(a).sub(b)
export const mmul = (a, b) => M(a).mul(b)
export const mdiv = (a, b) => M(a).div(b)
export const mpow = (a, b) => M(a).pow(b)
export const mneg = (a) => M(a).neg()
export const mabs = (a) => M(a).abs()
export const mrec = (a) => M(1).div(a)
export const mmax = (a, b) => (M(a).gte(b) ? M(a) : M(b))
export const mmin = (a, b) => (M(a).lte(b) ? M(a) : M(b))
export const mfloor = (a) => M(a).floor()
export const mceil = (a) => M(a).ceil()

// ---- 对数 / 塔 ----
export const mlog10 = (a) => M(a).log10()
export const mlog = (a, b) => M(a).log(b)
export const mln = (a) => M(a).ln()
// 超级对数（返回 MetaNum）
export const mslog = (a, base = 10) => M(a).slog(base)
// tetration：base^^height（静态）
export const mtetr = (base, height) => MetaNum.tetrate(M(base), M(height))
// Hardy 层级 H_α(base)：α 由 n 的 base 进制数字读出（metanum 内置）
export const mhardy = (n, base) => MetaNum.hardy(M(n), base)

// ---- 比较 ----
export const meq = (a, b) => M(a).eq(b)
export const mneq = (a, b) => !M(a).eq(b)
export const mgt = (a, b) => M(a).gt(b)
export const mgte = (a, b) => M(a).gte(b)
export const mlt = (a, b) => M(a).lt(b)
export const mlte = (a, b) => M(a).lte(b)

// ---- 判定 ----
export const misNaN = (a) => M(a).isNaN()
export const misInf = (a) => { try { return M(a).isInfinite() } catch { return false } }
export const misZero = (a) => { const v = M(a); return !v.isNaN() && v.sign === 0 }
export const misPos = (a) => M(a).ispos()

// ---- 转换 ----
// 安全取 number（超出双精度范围时返回 ±Infinity）
export function mToNum(a) {
  const v = M(a)
  if (v.isNaN()) return NaN
  try { return v.toNumber() } catch { return Infinity }
}
// 取整数（用于等级/索引；超范围时钳制）
export function mToInt(a, cap = 1e15) {
  const n = mToNum(a)
  if (!isFinite(n)) return cap
  return Math.max(0, Math.min(cap, Math.floor(n)))
}
// 序列化（save.js 的 wrap/reviver 识别 { $M: '...' }）
export const mToString = (a) => M(a).toString()
export const mFromString = (s) => new MetaNum(s)

// ---- 格式化 ----
// 第4层及以后一律使用 format-metanum（dlsdl 字母计数法）：1.000E100、E4.036E153 等。
// 仅在格式化器不可用时退回本地紧凑格式。
export function fmtM(value, digits = 3) {
  const x = M(value)
  if (x.isNaN()) return 'NaN'
  if (misInf(x)) return x.sign < 0 ? '-∞' : '∞'
  if (x.eq(0)) return '0'
  if (metaFormat) {
    try {
      let s = metaFormat(x, digits, false)
      // format-metanum 对小数位固定补 3 位；整数值去掉尾部 .000 更易读
      if (typeof s === 'string') {
        if (/^-?[\d,]+\.000$/.test(s)) s = s.replace(/\.000$/, '')
        if (s.length) return s
      }
    } catch { /* 退回本地格式 */ }
  }
  return fmtMLegacy(x, digits)
}

function fmtMLegacy(x, digits) {
  if (x.sign === 0) return '0'
  if (x.sign < 0) return '-' + fmtMLegacy(x.abs(), digits)
  if (x.lt(1)) {
    const n = mToNum(x)
    if (isFinite(n)) return n.toFixed(Math.max(digits, 2)).replace(/0+$/, '').replace(/\.$/, '')
    return x.toString()
  }
  const e = mlog10(x)
  const eNum = mToNum(e)
  if (isFinite(eNum) && eNum < 1e10) {
    if (eNum < 6) {
      const n = mToNum(x)
      if (Number.isInteger(n)) return n.toLocaleString('en-US')
      return n.toLocaleString('en-US', { maximumSignificantDigits: digits + 1 })
    }
    if (eNum < 1e6) {
      const m = Math.pow(10, eNum - Math.floor(eNum))
      return `${m.toFixed(digits)}e${Math.floor(eNum).toLocaleString('en-US')}`
    }
    return `e${fmtMLegacy(e, digits)}`
  }
  const s = mslog(x, 10)
  const sNum = mToNum(s)
  if (!isFinite(sNum)) return x.toString()
  if (sNum < 4) return `e${fmtMLegacy(e, digits)}`
  const h = Math.floor(sNum)
  const r = sNum - h
  if (r < 1e-9) return `1.000F${h.toLocaleString('en-US')}`
  return `${Math.pow(10, r).toFixed(digits)}F${h.toLocaleString('en-US')}`
}

// 速率格式化
export function fmtMRate(rate) {
  if (rate === undefined || rate === null) return '+0/秒'
  const v = M(rate)
  if (v.isNaN() || v.lte(0)) return '+0/秒'
  return `+${fmtM(v)}/秒`
}

export const MN = {
  M, MetaNum, MZERO, MONE, MTEN,
  madd, msub, mmul, mdiv, mpow, mneg, mabs, mrec, mmax, mmin, mfloor, mceil,
  mlog10, mlog, mln, mslog, mtetr, mhardy,
  meq, mneq, mgt, mgte, mlt, mlte,
  misNaN, misInf, misZero, misPos,
  mToNum, mToInt, mToString, mFromString,
  fmtM, fmtMRate
}

export default MN
