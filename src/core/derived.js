// derived.js —— 每 tick 倍率推导（纯函数）+ 软上限
// 各 layer 模块通过 addContributor 注册自己的推导片段，按注册顺序执行。
import { d, ZERO, ONE, pow10 } from './bignum.js'
import { SOFTCAP_STARTS } from './constants.js'

const contributors = []
export function addContributor(fn, priority = 50) {
  contributors.push({ fn, priority })
  contributors.sort((a, b) => a.priority - b.priority)
}

export function freshDerived(s) {
  return {
    // 每秒原始（软上限前）获取量
    gain: { number: ZERO, ae: ZERO, me: ZERO, ee: ZERO, obs: ZERO, comp: ZERO },
    // 运算模式
    opMode: 'succ',           // 'succ' | 'add'
    addExp: 0.25,             // 加法运算 floor(ae^addExp+1) 的指数
    // 生产组件（各层填充，production 终算器汇总）
    comp: {
      addMode: false,
      baseSucc: ZERO,         // 后继模式每秒基础量
      counts: { u0: 0, u1: 0, u2: 0, u3: 0 },
      multNum: ONE,          // U0-2 计数系倍率
      numMultExtra: ONE,     // 其他乘算（U1-2、τ1、因数、挑战奖励……）
      numPow: ONE,           // 指数类效果（战利品、累计 EE、麦粒……）
      addExpExtra: 0,        // 加法指数额外项（挑战1奖励、升层 u0-3/u1-2/u2-1）
      aeMult: ONE,           // 加法能量获取倍率（线性乘区）
      meMult: ONE,           // 乘法能量获取倍率（线性乘区）
      eeMult: ONE,           // 指数能量获取倍率（线性乘区）
      aePow: ONE,            // 加法能量获取量的指数乘区
      mePow: ONE,            // 乘法能量获取量的指数乘区
      eePow: ONE,            // 指数能量获取量的指数乘区
      globalMult: ONE,       // 全局乘区（无限次数 ×2 等）
      globalPow: ONE,        // 全局指数乘区（奇点能量）
      aePassive: 0,          // 每秒按重置收益百分比获得的加法能量
      mePassive: 0,          // 每秒按重置收益百分比获得的乘法能量
      eePassive: 0           // 每秒按重置收益百分比获得的指数能量
    },
    // 乘区（供 UI/调试）
    mults: { number: ONE, ae: ONE, me: ONE, ee: ONE },
    prime: { cap: ONE, eff: ONE, q: 0.99 },
    tau1: ONE,
    tau2: ONE,
    board: { base: 2, wheat: ZERO },
    challenge: { inChallenge: false, id: null }
  }
}

export function computeDerived(s) {
  const der = freshDerived(s)
  for (const { fn } of contributors) {
    try { fn(der, s) } catch (e) { console.error('[derived]', e) }
  }
  return der
}

// 统一获取量公式：(基础获取量 × 所有乘数) ^ (所有指数)
export function groupedGain(base, mult, pow) {
  let v = d(base).mul(mult)
  const p = d(pow)
  if (!p.eq(1)) v = v.pow(p)
  return v
}

// 四重软上限：作用于每秒产量和直接获取量
// 每重阈值 Tᵢ（对数空间）之上，超出部分在指数上减半：e ← Tᵢ + (e-Tᵢ)/2
// 即超出部分的数量倍数开平方，四重依次叠加。onCross(触发重数)。
export function softcap(rate, onCross) {
  rate = d(rate)
  if (rate.lte(0) || !rate.isFinite()) return rate
  let e = rate.log10()
  let crossed = 0
  for (const t of SOFTCAP_STARTS) {
    if (e.gt(t)) {
      e = d(t).add(e.sub(t).mul(0.5))
      crossed++
    }
  }
  if (crossed && onCross) onCross(crossed)
  return crossed ? pow10(e) : rate
}
