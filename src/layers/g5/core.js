// g5/core.js —— 第5层 · 九头蛇共享逻辑（重置 / 引擎计算 / 序数贡献）
// 重置需求：序数 ω^ω（序数值 = 底数^底数）；公式 floor(序数值^(1/底数) - 底数 + 1)。
// 重置第4层除循环之外的内容和数论研究3（U5-3 保留序数升级，M6-6 保留数论研究3）。
import { M, MZERO, MONE, mmin, mpow, mmul, madd, msub, mdiv, mfloor, mlog, fmtM, mgte, mlt, mToNum } from '../../core/metanum.js'
import { addProducer, addAutoBuyer } from '../../core/engine.js'
import { addResetBtn } from '../../ui/resetbtns.js'
import { emit, EVT } from '../../core/events.js'
import { baseOf, addOrdMult, addOrdExp, ordV, BOLD_UPS, hydraCumOrd } from '../../core/ordinal.js'
import { heCostMult, dilBlocksHe, dilBlocksEngine } from './dilute.js'
import { u54Mult } from '../research/nt4.js'
import { heGainMult } from '../g6/core.js'
import { resetBms } from '../g4/bms.js'
import { oracleBonus } from '../g7/oracle.js'

export const HE_NAME = (s) => (s.he.compressed ? '压缩九头蛇能量' : (s.he.charged ? '充能九头蛇能量' : '九头蛇能量'))
// Laver 充能级别：每个充能级别使九头蛇能量 ×4
function laverChargeMult(s) {
  const cl = s.iblp ? M(s.iblp.chargeLevel || 0) : MZERO
  return cl.gt(0) ? mpow(M(4), cl) : MONE
}
// 压缩形态与果报后加成
function heExtraMult(s) {
  let m = MONE
  if (s.he.compressed) {
    if (s.nt5.bmsLem && s.nt5.bmsLem[0]) m = mmul(m, 30000)
    m = mmul(m, 1 + oracleBonus(s, 1))
  }
  return m
}

// 稀释溶剂2：九头蛇升级成本 ^(1.15^等级)
export const HC = (v) => (s) => mpow(M(v), heCostMult(s))

// ---- 九头蛇重置 ----
export function hydraPreview(s) {
  const b = baseOf(s)
  const v = hydraCumOrd(s)
  const inner = v.gt(0) ? v.root(b) : MZERO
  const raw = msub(inner, b)
  if (raw.lte(0)) return MZERO
  const g = mfloor(raw).add(1)
  return g.gt(0) ? g : MZERO
}

// 实际执行九头蛇重置时获得的九头蛇能量（含所有获取倍率），与重置按钮显示共用
export function hydraResetGain(s) {
  return mmul(mmul(mmul(hydraPreview(s), heGainMult(s)), heExtraMult(s)), laverChargeMult(s))
}

export function canHydraReset(s) {
  // 稀释中同样允许九头蛇重置（受溶剂 8 等单独限制）
  return s.unlock.hydra && hydraCumOrd(s).gte(ordV.omegaOmega(baseOf(s)))
}

export function doHydraReset(s) {
  if (!canHydraReset(s) || dilBlocksHe(s)) return
  const gain = hydraResetGain(s)
  s.he.energy = madd(s.he.energy, gain)
  s.he.total = madd(s.he.total, gain)
  s.he.lastResetAt = Date.now()
  s.ord.value = MZERO
  s.ord.hydraGain = MZERO
  resetBms(s) // 第4层内容（含 BMS）随九头蛇重置
  // 重置第4层除循环之外的内容：prss 升级（U5-3 保留全部；加粗解锁性升级永不重置）
  if ((s.up['U5-2'] || 0) === 0) {
    for (const id of Object.keys(s.up)) if (/^U4-/.test(id) && !BOLD_UPS.has(id)) s.up[id] = 0
  }
  // 数论研究3（M6-6：非递归重置 6 次后保留；U4-5 加粗 ⇒ 解锁保持）
  if ((s.up['U5-3'] || 0) === 0 && s.ne.resets < 6) {
    s.nt3 = { x: M(11), x31: MONE, x32: MONE, x33: MONE, t31: MONE, t32: MONE, t33: MONE }
    for (const id of Object.keys(s.up)) if (/^NT3-/.test(id)) s.up[id] = 0
    if (!(s.up['U4-5'] > 0)) s.unlock.nt3 = false
  }
}

// ---- 九头蛇引擎 ----
export const engineDefs = [
  { key: 'trans', label: '转生', unlock: 'U5-5', auto: 'U5-9', src: '能量' },
  { key: 'asc', label: '飞升', unlock: 'U5-6', auto: 'U5-10', src: '转生值' },
  { key: 'beyond', label: '超越', unlock: 'U5-7', auto: 'U5-11', src: '飞升值' },
  { key: 'rebirth', label: '轮回', unlock: 'U5-8', auto: 'U5-12', src: '超越值' }
]

// 转生乘数 / 超越乘数：10^(log10(值+1)^0.6)（全程 MetaNum）
function pow10LogBonus(v) {
  const lg = mlog(madd(v, 1), 10)
  return mpow(M(10), mpow(lg, 0.6))
}
export function transIndex(s) {
  if (s.he.trans.lte(0)) return MONE
  return pow10LogBonus(s.he.trans)
}
export function ascIndex(s) {
  if (s.he.asc.lte(0)) return MONE
  return mpow(mlog(madd(s.he.asc, 2), 2), 0.1)
}
export function beyondIndex(s) {
  if (s.he.beyond.lte(0)) return MONE
  return pow10LogBonus(s.he.beyond)
}
export function rebirthIndex(s) {
  if (s.he.rebirth.lte(0)) return MONE
  return mpow(mlog(madd(s.he.rebirth, 2), 2), 0.1)
}

// 引擎重置值对其它资源的加成公式（实时数值，供页面显示）
export const ENGINE_BONUS = {
  trans: (s) => {
    return `加成：转生乘数 = 10^(log₁₀(转生值+1)^0.6) = ${fmtM(transIndex(s))}，序数值增加速度 ×该乘数。`
  },
  asc: (s) => {
    const v = s.he.asc
    return `加成：飞升指数 = log₂(飞升值+2)^0.1 = ${fmtM(mpow(mlog(madd(v, 2), 2), 0.1))}，序数值增加速度 ^该指数。`
  },
  beyond: (s) => {
    return `加成：超越乘数 = 10^(log₁₀(超越值+1)^0.6) = ${fmtM(beyondIndex(s))}，转生值/飞升值获取数量 ×该乘数。`
  },
  rebirth: (s) => {
    const v = s.he.rebirth
    return `加成：轮回指数 = log₂(轮回值+2)^0.1 = ${fmtM(rebirthIndex(s))}，转生值/飞升值获取数量 ^轮回指数^0.25。`
  }
}

// 转生值/飞升值获取：受超越乘数与轮回指数影响
// M6-3：各种值 ×(1+非递归重置次数)；NT4-U5/U7：前2/后2种重置的值获取 ×log₁₀(九头蛇能量+1)
export function engineGain(s, key) {
  if (dilBlocksEngine(s)) return MZERO // 溶剂7：天堂已满
  let mult = MONE, exp = MONE
  if (s.he.beyond.gt(0) && (key === 'trans' || key === 'asc')) mult = beyondIndex(s)
  if (s.he.rebirth.gt(0) && (key === 'trans' || key === 'asc')) exp = rebirthIndex(s)
  if (s.ne && s.ne.resets >= 3) mult = mmul(mult, 1 + s.ne.resets)
  const heLog = mgte(mlog(madd(s.he.energy, 1)), 1) ? mlog(madd(s.he.energy, 1), 10) : MONE
  if (s.up['NT4-U5'] > 0 && (key === 'trans' || key === 'asc')) mult = mmul(mult, heLog)
  if (s.up['NT4-U7'] > 0 && (key === 'beyond' || key === 'rebirth')) mult = mmul(mult, heLog)
  const divisor = key === 'trans' ? 1000 
    : key === 'asc' ? 1000000 
      : key === 'beyond' ? 1e9
        : 1e12
  const base = mfloor(mdiv(s.he.energy, divisor))
  if (base.lte(0)) return MZERO
  return mfloor(mmul(base, mpow(mult, exp)))
}

export function doEngineReset(s, key) {
  const gain = engineGain(s, key)
  if (gain.lte(0)) return
  s.he[key] = madd(s.he[key], gain)
  if (key === 'trans') s.he.energy = MZERO
  else if (key === 'asc') { s.he.trans = MZERO; s.he.energy = MZERO }
  else if (key === 'beyond') { s.he.asc = MZERO; s.he.trans = MZERO; s.he.energy = MZERO }
  else { s.he.beyond = MZERO; s.he.asc = MZERO; s.he.trans = MZERO; s.he.energy = MZERO }
}

// 自动引擎（U5-9~12：自动获得且不再重置）
addProducer((s, _d, dt) => {
  if (!s.unlock.hydra) return
  const autoMap = { trans: 'U5-9', asc: 'U5-10', beyond: 'U5-11', rebirth: 'U5-12' }
  for (const [key, id] of Object.entries(autoMap)) {
    if (s.up[id] > 0) {
      const per = engineGain(s, key)
      if (per.gt(0)) s.he[key] = madd(s.he[key], mmul(per, dt))
    }
  }
})

// U5-4：每秒获得重置时能获得的九头蛇能量的 1%（数论研究4 再 ×τ₄；M6-4：非递归重置 4 次后变 100%）
addProducer((s, _d, dt) => {
  if (!s.unlock.hydra || (s.up['U5-4'] || 0) === 0 || dilBlocksHe(s)) return
  const g = hydraPreview(s)
  if (g.gt(0)) {
    const frac = s.ne && s.ne.resets >= 4 ? 1 : 0.01
    const rateSec = mmul(mmul(mmul(mmul(g, heGainMult(s)), heExtraMult(s)), mmul(frac, u54Mult(s))), laverChargeMult(s))
    const amt = mmul(rateSec, dt)
    s.he.energy = madd(s.he.energy, amt)
    s.he.total = madd(s.he.total, amt)
    s.res.rate.he = rateSec
  }
})

// ---- 序数速度贡献 ----
addOrdMult((s) => {
  if (!s.unlock.hydra) return M(1)
  let m = M(1)
  if ((s.up['U5-1'] || 0) > 0) {
    let e = 2
    if ((s.up['U6-4'] || 0) > 0) e += 1 // U6-4：U5-1 的指数 +1
    if ((s.up['NT4-U2'] || 0) > 0) e += 1 // NT4-U2：指数 +1
    m = mmul(m, mpow(madd(mlog(madd(s.he.total, 1), 2), 1), e))
  }
  if (s.he.trans.gt(0)) m = mmul(transIndex(s), m) // 转生乘数
  return m
})
addOrdExp((s) => {
  if (!s.unlock.hydra) return 1
  if (s.he.asc.gt(0)) {
    const n = mToNum(ascIndex(s))
    return isFinite(n) ? Math.max(1, n) : 1e300
  }
  return 1
})

// ---- 重置按钮（插入重置栏最前 = 最左） ----
addResetBtn({
  type: 'hydra', label: '九头蛇重置', cls: 'reset-hydra', order: 30,
  show: (s) => s.unlock.hydra,
  gainText: (s) => `+${fmtM(hydraResetGain(s))}`,
  canReset: (s) => canHydraReset(s) && hydraResetGain(s).gte(1) && !dilBlocksHe(s),
  onClick: (s) => doHydraReset(s)
})
