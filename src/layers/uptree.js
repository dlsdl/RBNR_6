// uptree.js —— U0-2 与 U0-3 效果叠乘：
// ×(已购买 U0[+U1-1 时含 U1][+U2-5 时含 U2] 升级种类数 + 1)
//   × (U0-3 已购买数量 + 1)
// U2-5 把第一因子平方；对数膨胀升层 u1-1 把倍率 ^1.5
import { d, log10 } from '../core/bignum.js'
import { owned } from '../core/registry.js'
import { addContributor } from '../core/derived.js'

export const U1_IDS = ['U1-1', 'U1-2', 'U1-3', 'U1-4', 'U1-5', 'U1-6', 'U1-7', 'U1-8']
export const U2_IDS = ['U2-1', 'U2-2', 'U2-3', 'U2-4', 'U2-5', 'U2-6', 'U2-7', 'U2-8', 'U2-9', 'U2-10', 'U2-11', 'U2-12']

addContributor((der, s) => {
  der.comp.counts.u1 = U1_IDS.filter((id) => owned(s, id) > 0).length
  der.comp.counts.u2 = U2_IDS.filter((id) => owned(s, id) > 0).length

  const dil = s.dil

  // 因子1：U0-2 的升级种类倍率（未购买 U0-2 时为 1，不影响 U0-3）
  let f1 = d(1)
  if (owned(s, 'U0-2') > 0) {
    const c = der.comp.counts.u0
      + (owned(s, 'U1-1') > 0 ? der.comp.counts.u1 : 0)
      + (owned(s, 'U2-5') > 0 ? der.comp.counts.u2 : 0)
      + (dil.active && dil.asc['u2-3'] ? der.comp.counts.u1 : 0)
    f1 = d(c + 1)
    if (owned(s, 'U2-5') > 0) f1 = f1.pow(2)
    if (dil.active && dil.asc['u1-1']) f1 = f1.pow(1.5)
  }

  // 因子2：U0-3 数量倍率（独立生效）
  let f2 = d(owned(s, 'U0-3') + 1)
  if (dil.active && (dil.asc['u1-3'] || dil.asc['u1-7'])) {
    // 统一使用 log(x+10)，并对非有限对数做上限保护（避免 1^∞ / 2^∞ 产生 NaN）
    const lx = log10(s.res.number.add(10)).toNumber()
    const lg = Number.isFinite(lx) ? Math.max(0, lx) : 1e300
    let p = 1
    if (dil.asc['u1-3']) p += lg / 6
    if (dil.asc['u1-7']) p += lg / 6
    f2 = f2.pow(p)
  }

  der.comp.multNum = f1.mul(f2)
}, 42)
