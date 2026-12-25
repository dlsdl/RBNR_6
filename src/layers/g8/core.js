// g8/core.js —— 第8层 · 基数：核心循环（基数等级 / 基数能量 / 秒产）
// 参考 RBNC（大数之路基数版）：
//   秒产 = 等级 × floor(等级^0.75 + 1) + 已服用绿色溶液产能（+1/+10/+100，各自上限 50）
//   升级需求 = floor((等级^1.2 + 1) ^ min(k, 等级×0.45 + 1) - 1)
//   （RBNC 原式指数上限为 5；这里调低到 2.5，使 20 级大基数阶梯在可玩时间内可达）
// 基数能量按秒产持续积累（离线由 engine 的离线结算调用 producer 一并累计）。
import { d } from '../../core/bignum.js'
import { addProducer } from '../../core/engine.js'
import { spiritMult } from './items.js'

// 20 级大基数阶梯（RBNC 表 3：第 1—20 级）
export const LADDER = [
  { symbol: 'ℵ', name: '阿列夫' },
  { symbol: 'ℵ<sub>FC</sub>', name: '阿列夫不动点' },
  { symbol: 'ℵ<sub>AC</sub>', name: '阿列夫容许点' },
  { symbol: 'Z', name: '世界' },
  { symbol: 'I', name: '不可达' },
  { symbol: 'M', name: '马洛' },
  { symbol: 'κ', name: '弱紧致' },
  { symbol: 'Π', name: '不可描述' },
  { symbol: 'κ<sub>ind</sub>', name: '完全不可描述' },
  { symbol: 'κ<sub>s</sub>', name: '精妙' },
  { symbol: '0#', name: '0#' },
  { symbol: 'R', name: '拉姆齐' },
  { symbol: 'μ', name: '可测' },
  { symbol: 'κ<sub>W</sub>', name: '伍丁' },
  { symbol: 'κ<sub>sc</sub>', name: '强紧致' },
  { symbol: 'κ<sub>sp</sub>', name: '超紧致' },
  { symbol: 'κ<sub>ext</sub>', name: '可扩' },
  { symbol: 'κ<sub>ah</sub>', name: '殆巨大' },
  { symbol: 'κ<sub>h</sub>', name: '巨大' },
  { symbol: 'I0', name: '伊卡洛斯' }
]

export const MAX_LEVEL = LADDER.length * 10 - 1 // 199：每个阶梯 10 阶，共 200 阶

// 当前所处阶梯与阶数
export function ladderOf(level) {
  const lv = Math.max(0, Math.min(MAX_LEVEL, Math.floor(level || 0)))
  const index = Math.min(LADDER.length - 1, Math.floor(lv / 10))
  return { index, symbol: LADDER[index].symbol, name: LADDER[index].name, sub: (lv % 10) + 1 }
}

// 升到下一级所需基数能量
export function levelCost(level) {
  const lv = Math.max(0, level || 0)
  return Math.floor(Math.pow(Math.pow(lv, 1.2) + 1, Math.min(2.5, lv * 0.45 + 1)) - 1)
}

// 每秒基数能量产出（Decimal）
export function cardinalRate(s) {
  const lv = s.card.level || 0
  let r = lv * Math.floor(Math.pow(lv, 0.75) + 1)
  r += (s.card.used.greenSolutionT1 || 0) * 1
  r += (s.card.used.greenSolutionT2 || 0) * 10
  r += (s.card.used.greenSolutionT3 || 0) * 100
  return d(r).mul(spiritMult(s))
}

export function canUpgradeCardinal(s) {
  return (s.card.level || 0) < MAX_LEVEL && d(s.card.energy).gte(levelCost(s.card.level))
}

// 提升一级：消耗能量
export function upgradeCardinal(s) {
  if (!canUpgradeCardinal(s)) return false
  const cost = levelCost(s.card.level)
  s.card.energy = d(s.card.energy).sub(cost)
  s.card.level = (s.card.level || 0) + 1
  return true
}

// 基数能量生产（engine 每 tick 调用；离线结算走同一 producer）
addProducer((s, _d, dt) => {
  if (!s.unlock.cardinal) return
  const r = cardinalRate(s)
  if (r.lte(0)) return
  s.card.energy = d(s.card.energy).add(r.mul(dt))
})
