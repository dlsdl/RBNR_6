// resets.js —— 重置公式 / 预览 / 执行（保留规则随批次补全）
import { d, ZERO, ONE, floor, max as nmax, log10, log } from './bignum.js'
import { EXP_REQ_ME } from './constants.js'
import { softcap, groupedGain } from './derived.js'

// 一次性重置收益也要过软上限（与每秒产出同一套四重阈值）
export function capResetGain(s, _der, _key, amount) {
  return softcap(amount, () => { s.unlock.softcapOnce = true })
}

// 重置的"原始获取量"（未过软上限）：统一公式 (基础获取量 × 所有乘数) ^ (所有指数)
// 重置处理器对它过一次软上限；U2-9/U3-9 等被动每秒产出是该收益的百分比。
export function rawResetGain(s, der, type) {
  if (!der) return preview(s, type)
  const c = der.comp
  const gm = d(c.globalMult ?? 1)
  const gp = d(c.globalPow ?? 1)
  if (type === 'add') return groupedGain(previewAdd(s), c.aeMult.mul(gm), c.aePow.mul(gp))
  if (type === 'mult') return groupedGain(previewMult(s), c.meMult.mul(gm), s.ch.active !== 3 ? c.mePow.mul(gp) : gp)
  if (type === 'exp') return floor(groupedGain(previewExpBase(s), expMult(s).mul(gm), d(c.eePow ?? 1).mul(gp)))
  return preview(s, type)
}

// 实际一次性重置到账量（原始获取量过软上限）
export function effectiveResetGain(s, der, type) {
  const keyMap = { add: 'ae', mult: 'me', exp: 'ee' }
  return capResetGain(s, der, keyMap[type], rawResetGain(s, der, type))
}

// ---- 预览：本次重置可获得的能量 ----
export function previewAdd(s) {
  return floor(s.res.run.number.div(1000))
}

export function previewMult(s) {
  const x = s.res.run.ae
  // 挑战4：需要 1e200，公式 (x/1e200)^(1/200)
  if (s.ch.active === 3) {
    if (x.lt(d('1e200'))) return ZERO
    return floor(x.div('1e200').pow(1 / 200))
  }
  const inner = nmax(x.div(1e6).sub(1000), 0)
  return floor(inner.pow(0.1))
}

// 指数能量基础获取量（对数公式部分，不含乘数/指数）
export function previewExpBase(s) {
  const x = s.res.run.me
  if (x.lt(EXP_REQ_ME)) return ZERO
  const lg = log(x, 2) // log2(x)
  let p = 0.5, c = 32
  if ((s.dil.ms['M-LD-6'] || 0) > 0) { p = 1; c = 1 }
  else if ((s.up['U3-14'] || 0) > 0) { p = 0.75; c = 1 }
  else if ((s.up['U3-10'] || 0) > 0) { p = 0.6; c = 16 }
  return floor(lg.pow(p).div(c))
}

// 指数能量的所有乘数乘区
export function expMult(s) {
  let m = ONE
  if (s.board && s.board.ms['M-CB-4']) m = m.mul(10)
  if (s.dil && !s.dil.active && s.dil.record && s.dil.record.gt(1)) {
    m = m.mul(s.dil.record.pow(0.5))
  }
  for (const fn of expGainMods) {
    const v = d(fn(s))
    if (v.gt(1)) m = m.mul(v)
  }
  return m
}

export function previewExp(s) {
  return floor(previewExpBase(s).mul(expMult(s)))
}

// 指数能量获取额外倍率注册（避免 core→layer 循环依赖）
const expGainMods = []
export function addExpGainModifier(fn) { expGainMods.push(fn) }

export function preview(s, type) {
  if (type === 'add') return previewAdd(s)
  if (type === 'mult') return previewMult(s)
  if (type === 'exp') return previewExp(s)
  return ZERO
}

// ---- 执行 ----
// opts：{ challenge:true } 表示进入挑战触发的乘法重置（只留加粗）
export function performReset(s, type, der, opts) {
  const fn = resetHandlers[type]
  if (fn) return fn(s, der, opts)
  console.warn('[resets] 未实现的重置：', type)
}

const resetHandlers = Object.create(null)
export function registerReset(type, fn) { resetHandlers[type] = fn }
