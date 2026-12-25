// g8/world.js —— 第8层 · 基数：大基数世界（三张地图 / 探索 / 守卫 / 领主 / 商店 / 采集点）
// 参考 RBNC：荒原*遗古界、荒原*灵识界、荒原*空明界三张地图；每张图有短期探索掉落、
// 每日 5 次的守卫与领主（Hydra）挑战、每日刷新的商店（带折扣与库存）、成为领主后可开采的采集点。
import { addProducer, addPostTick } from '../../core/engine.js'
import { emit, EVT } from '../../core/events.js'
import { itemName, addItem, removeItem, countItem, battleStats } from './items.js'
import { runBattle } from './combat.js'

const MAX_GUARD_ATTEMPTS = 5
const MAX_LORD_ATTEMPTS = 5
const MAX_DAILY_EXPLORE = 1000
const MAX_EXPLORE_BATCH = 10
const GATHER_HOURS_PER_DAY = 6

// 三张地图（数值参考 RBNC 的 Map Model）
export const MAPS = [
  {
    id: '1-1', name: '荒原*遗古界', guardRotation: 1, duration: 15, maxTimes: MAX_DAILY_EXPLORE,
    rewards: [
      { mode: 'fixed', id: 'linkedCrystal', n: 5 },
      { mode: 'range', id: 'essence', min: 1, max: 2 },
      { mode: 'range', id: 'solventMatrix', min: 1, max: 3 },
      { mode: 'chance', id: 'solventMatrixT2', chance: 0.02 },
      { mode: 'chance', id: 'hpShard', chance: 0.15 },
      { mode: 'chance', id: 'attackShard', chance: 0.15 },
      { mode: 'chance', id: 'defenseShard', chance: 0.15 },
      { mode: 'chance', id: 'soulfulVine', chance: 0.3 },
      { mode: 'chance', id: 'bareStone', chance: 0.5 },
      { mode: 'chance', id: 'eqpAtk1', chance: 0.1 },
      { mode: 'chance', id: 'eqpDef1', chance: 0.1 }
    ],
    guardian: {
      name: '荒原*遗古界守卫', hp: 1000, maxHp: 1000, attack: 50, defense: 0, speed: 0, hit: 50, evasion: 0,
      traits: []
    },
    lord: {
      name: '领主 · Hydra', hp: 1e6, maxHp: 1e6, attack: 5e4, defense: 0, speed: 1e6, hit: 5e4, evasion: 0,
      lifesteal: 0.15, traits: ['吸血 15%']
    },
    lordReward: 'retri1',
    gather: { items: [{ id: 'solventMatrix', perHour: 30 }, { id: 'bareStone', perHour: 60 }] },
    shop: [
      { id: '1-1:solventMatrix', itemId: 'solventMatrix', count: 1, price: 25, stock: 99 },
      { id: '1-1:bareStone', itemId: 'bareStone', count: 1, price: 20, stock: 99 },
      { id: '1-1:hpShard', itemId: 'hpShard', count: 1, price: 30, stock: 99 },
      { id: '1-1:attackShard', itemId: 'attackShard', count: 1, price: 30, stock: 99 },
      { id: '1-1:defenseShard', itemId: 'defenseShard', count: 1, price: 30, stock: 99 },
      { id: '1-1:redSolutionT1', itemId: 'redSolutionT1', count: 1, price: 120, stock: 99 },
      { id: '1-1:orangeSolutionT1', itemId: 'orangeSolutionT1', count: 1, price: 120, stock: 99 },
      { id: '1-1:blueSolutionT1', itemId: 'blueSolutionT1', count: 1, price: 120, stock: 99 }
    ]
  },
  {
    id: '1-2', name: '荒原*灵识界', guardRotation: 2, duration: 15, maxTimes: MAX_DAILY_EXPLORE,
    rewards: [
      { mode: 'fixed', id: 'linkedCrystal', n: 7 },
      { mode: 'range', id: 'essence', min: 1, max: 2 },
      { mode: 'range', id: 'solventMatrix', min: 1, max: 3 },
      { mode: 'chance', id: 'solventMatrixT2', chance: 0.03 },
      { mode: 'chance', id: 'hpShard', chance: 0.2 },
      { mode: 'chance', id: 'attackShard', chance: 0.2 },
      { mode: 'chance', id: 'defenseShard', chance: 0.2 },
      { mode: 'chance', id: 'stellarOre', chance: 0.9 },
      { mode: 'chance', id: 'bareStone', chance: 0.4 },
      { mode: 'chance', id: 'eqpAtk1', chance: 0.15 },
      { mode: 'chance', id: 'eqpDef1', chance: 0.15 },
      { mode: 'chance', id: 'eqpAtk2', chance: 0.06 },
      { mode: 'chance', id: 'eqpDef2', chance: 0.06 }
    ],
    guardian: {
      name: '荒原*灵识界守卫', hp: 6000, maxHp: 6000, attack: 300, defense: 0, speed: 0, hit: 150, evasion: 0,
      counterAttack: 0.25, traits: ['闪避反击 25%']
    },
    lord: {
      name: '领主 · Hydra', hp: 12e5, maxHp: 12e5, attack: 6e4, defense: 0, speed: 12e5, hit: 6e4, evasion: 0,
      critChance: 0.2, critDamage: 0.5, traits: ['暴击 20%（伤害 ×2.0）']
    },
    lordReward: 'retri2',
    gather: { items: [{ id: 'stellarOre', perHour: 40 }, { id: 'soulfulVine', perHour: 40 }] },
    shop: [
      { id: '1-2:solventMatrixT2', itemId: 'solventMatrixT2', count: 1, price: 150, stock: 99 },
      { id: '1-2:stellarOre', itemId: 'stellarOre', count: 1, price: 40, stock: 99 },
      { id: '1-2:cardinalSolutionT1', itemId: 'cardinalSolutionT1', count: 1, price: 100, stock: 99 },
      { id: '1-2:cardinalSolutionT2', itemId: 'cardinalSolutionT2', count: 1, price: 500, stock: 99 },
      { id: '1-2:cardinalSolutionT3', itemId: 'cardinalSolutionT3', count: 1, price: 2500, stock: 99 }
    ]
  },
  {
    id: '1-3', name: '荒原*空明界', guardRotation: 3, duration: 15, maxTimes: MAX_DAILY_EXPLORE,
    rewards: [
      { mode: 'fixed', id: 'linkedCrystal', n: 9 },
      { mode: 'range', id: 'essence', min: 1, max: 2 },
      { mode: 'range', id: 'solventMatrix', min: 1, max: 4 },
      { mode: 'chance', id: 'solventMatrixT2', chance: 0.04 },
      { mode: 'chance', id: 'solventMatrixT3', chance: 0.01 },
      { mode: 'chance', id: 'hpShard', chance: 0.6 },
      { mode: 'chance', id: 'attackShard', chance: 0.1 },
      { mode: 'chance', id: 'defenseShard', chance: 0.1 },
      { mode: 'chance', id: 'stellarOre', chance: 0.2 },
      { mode: 'chance', id: 'bareStone', chance: 0.3 },
      { mode: 'chance', id: 'eqpAtk1', chance: 0.2 },
      { mode: 'chance', id: 'eqpDef1', chance: 0.2 },
      { mode: 'chance', id: 'eqpAtk2', chance: 0.1 },
      { mode: 'chance', id: 'eqpDef2', chance: 0.1 },
      { mode: 'chance', id: 'retri4', chance: 0.005 },
      { mode: 'chance', id: 'helloWorld', chance: 0.003 }
    ],
    guardian: {
      name: '荒原*空明界守卫', hp: 16000, maxHp: 16000, attack: 800, defense: 0, speed: 0, hit: 400, evasion: 0,
      thorns: 0.15, traits: ['荆棘反弹 15%']
    },
    lord: {
      name: '领主 · Hydra', hp: 14e5, maxHp: 14e5, attack: 7e4, defense: 0, speed: 14e5, hit: 7e4, evasion: 0,
      deepAttackRatio: 0.2, counterAttack: 0.2, traits: ['深度攻击 20%', '闪避反击 20%']
    },
    lordReward: 'retri3',
    gather: { items: [{ id: 'essence', perHour: 60 }, { id: 'linkedCrystal', perHour: 200 }] },
    shop: [
      { id: '1-3:solventMatrixT3', itemId: 'solventMatrixT3', count: 1, price: 500, stock: 99 },
      { id: '1-3:essence', itemId: 'essence', count: 1, price: 60, stock: 99 },
      { id: '1-3:greenSolutionT1', itemId: 'greenSolutionT1', count: 1, price: 150, stock: 99 },
      { id: '1-3:greenSolutionT2', itemId: 'greenSolutionT2', count: 1, price: 800, stock: 99 },
      { id: '1-3:greenSolutionT3', itemId: 'greenSolutionT3', count: 1, price: 4000, stock: 99 }
    ]
  }
]

export function mapById(id) { return MAPS.find((m) => m.id === id) || null }

// 地图解锁：mapProgress >= guardRotation - 1
export function mapUnlocked(s, id) {
  const m = mapById(id)
  if (!m) return false
  return (s.card.map.progress || 0) >= m.guardRotation - 1
}

export function todayKey() {
  const dt = new Date()
  return `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`
}

// 每日重置：探索次数、守卫/领主挑战次数、采集时长、商店库存与折扣
export function dailyReset(s) {
  const c = s.card
  c.day = todayKey()
  c.explore.used = Object.create(null)
  c.map.guardUsed = 0
  c.map.lordUsed = Object.create(null)
  c.map.gatherUsed = Object.create(null)
  c.shop.purchases = Object.create(null)
  c.shop.discount = Object.create(null)
  for (const m of MAPS) c.shop.discount[m.id] = Math.round((0.7 + Math.random() * 0.3) * 100) / 100
}

addPostTick((s) => {
  if (!s.unlock.cardinal) return
  if (!s.card.day) dailyReset(s)
  else if (s.card.day !== todayKey()) dailyReset(s)
})

// ---- 探索 ----
export function exploreRemain(s, mapId) {
  const m = mapById(mapId)
  if (!m) return 0
  return Math.max(0, m.maxTimes - (s.card.explore.used[mapId] || 0))
}

export function maxExploreBatch(s, mapId) {
  return Math.min(MAX_EXPLORE_BATCH, exploreRemain(s, mapId))
}

// 掷探索奖励（重复 mag 次）
export function rollRewards(map, mag) {
  const got = Object.create(null)
  for (let r = 0; r < mag; r++) {
    for (const e of map.rewards) {
      if (e.mode === 'fixed') got[e.id] = (got[e.id] || 0) + e.n
      else if (e.mode === 'range') {
        const n = Math.floor(Math.random() * (e.max - e.min + 1)) + e.min
        got[e.id] = (got[e.id] || 0) + n
      } else if (e.mode === 'chance' && Math.random() < e.chance) {
        got[e.id] = (got[e.id] || 0) + 1
      }
    }
  }
  return got
}

export function rewardsText(got) {
  const parts = []
  for (const [id, n] of Object.entries(got)) {
    if (n > 0) parts.push(`${itemName(id)}×${n}`)
  }
  return parts.join('、') || '空手而归'
}

export function startExplore(s, mapId, n = 1) {
  const m = mapById(mapId)
  if (!m || !mapUnlocked(s, mapId)) return { ok: false, msg: '地图尚未解锁' }
  if (s.card.explore.remain > 0) return { ok: false, msg: '正在探索中' }
  const left = exploreRemain(s, mapId)
  const cnt = Math.min(n, MAX_EXPLORE_BATCH, left)
  if (cnt <= 0) return { ok: false, msg: '今日探索次数已用完' }
  s.card.explore.used[mapId] = (s.card.explore.used[mapId] || 0) + cnt
  s.card.explore.mapId = mapId
  s.card.explore.mag = cnt
  s.card.explore.total = m.duration * cnt
  s.card.explore.remain = m.duration * cnt
  return { ok: true, msg: `开始探索 ${m.name}（${cnt} 次，耗时 ${m.duration * cnt} 秒）` }
}

// 探索计时与结算（离线也会推进并结算）
addProducer((s, _d, dt) => {
  if (!s.unlock.cardinal) return
  const ex = s.card.explore
  if (ex.remain <= 0) return
  ex.remain -= dt
  if (ex.remain > 1e-6) return
  ex.remain = 0
  const m = mapById(ex.mapId)
  const mag = ex.mag || 1
  if (!m) { ex.mapId = ''; ex.mag = 0; ex.total = 0; return }
  const got = rollRewards(m, mag)
  let lost = 0
  for (const [id, n] of Object.entries(got)) {
    if (n <= 0) continue
    const res = addItem(s, id, n)
    if (!res.ok) lost += res.remaining
  }
  s.card.stats.explores += mag
  ex.last = { mapId: m.id, mapName: m.name, mag, rewards: got }
  ex.mapId = ''
  ex.mag = 0
  ex.total = 0
  emit(EVT.TOAST, { text: `探索 ${m.name}（${mag} 次）完成：${rewardsText(got)}${lost > 0 ? '（背包已满，部分遗失）' : ''}`, cls: 'ms' })
})

// ---- 守卫 / 领主 ----
export function guardCleared(s, mapId) {
  const m = mapById(mapId)
  return !!m && (s.card.map.progress || 0) >= m.guardRotation
}

export function guardAttemptsLeft(s, mapId) {
  if (guardCleared(s, mapId)) return MAX_GUARD_ATTEMPTS
  return Math.max(0, MAX_GUARD_ATTEMPTS - (s.card.map.guardUsed || 0))
}

export function challengeGuard(s, mapId) {
  const m = mapById(mapId)
  if (!m || !mapUnlocked(s, mapId)) return { error: '地图尚未解锁' }
  const cleared = guardCleared(s, mapId)
  if (!cleared && (s.card.map.guardUsed || 0) >= MAX_GUARD_ATTEMPTS) return { error: '今日守卫挑战次数已用完' }
  if (!cleared) s.card.map.guardUsed = (s.card.map.guardUsed || 0) + 1
  const res = runBattle('玩家', battleStats(s), m.guardian.name, m.guardian, { maxTurns: 100 })
  if (res.winner === 'attacker') {
    s.card.stats.battlesWon++
    if (!cleared) {
      s.card.map.progress = Math.max(s.card.map.progress || 0, m.guardRotation)
      s.card.map.guardUsed = 0
      const next = MAPS.find((x) => x.guardRotation === m.guardRotation + 1)
      emit(EVT.TOAST, { text: `击败 ${m.name} 守卫！${next ? `解锁 ${next.name}` : '大基数世界全部通关'}`, cls: 'ms' })
      if (next) emit(EVT.UNLOCK, { name: next.name })
    }
  }
  return { map: m, kind: 'guard', ...res }
}

export function lordDefeated(s, mapId) {
  return !!(s.card.map.lord && s.card.map.lord[mapId])
}

export function lordAttemptsLeft(s, mapId) {
  return Math.max(0, MAX_LORD_ATTEMPTS - (s.card.map.lordUsed[mapId] || 0))
}

export function challengeLord(s, mapId) {
  const m = mapById(mapId)
  if (!m || !mapUnlocked(s, mapId)) return { error: '地图尚未解锁' }
  if ((s.card.map.lordUsed[mapId] || 0) >= MAX_LORD_ATTEMPTS) return { error: '今日领主挑战次数已用完' }
  s.card.map.lordUsed[mapId] = (s.card.map.lordUsed[mapId] || 0) + 1
  const res = runBattle('玩家', battleStats(s), m.lord.name, m.lord, { maxTurns: 100 })
  let reward = ''
  if (res.winner === 'attacker') {
    s.card.stats.battlesWon++
    if (!lordDefeated(s, mapId)) {
      s.card.map.lord[mapId] = true
      // 成为领主：守卫挑战进度清零（对应“其他挑战者进度清零”）
      s.card.map.guardUsed = 0
      if (m.lordReward && !s.card.map.lordGot[mapId]) {
        addItem(s, m.lordReward, 1)
        s.card.map.lordGot[mapId] = true
        reward = `，获得 ${itemName(m.lordReward)}`
      }
      emit(EVT.TOAST, { text: `击败 ${m.name} 的领主 Hydra，你成为了此界领主${reward}！采集点已开放。`, cls: 'ms' })
    } else {
      const bonus = 30 * m.guardRotation
      addItem(s, 'linkedCrystal', bonus)
      reward = `，获得 ${bonus} 共联晶体`
      emit(EVT.TOAST, { text: `再次击败 ${m.name} 领主${reward}`, cls: 'ms' })
    }
  }
  return { map: m, kind: 'lord', reward, ...res }
}

// ---- 商店 ----
export function shopDiscount(s, mapId) {
  const dsc = s.card.shop.discount[mapId]
  return dsc == null ? 1 : dsc
}

export function shopStockLeft(s, entry) {
  return Math.max(0, entry.stock - (s.card.shop.purchases[entry.id] || 0))
}

export function shopPrice(s, mapId, entry) {
  return Math.max(1, Math.ceil(entry.price * shopDiscount(s, mapId)))
}

export function buyShopItem(s, mapId, entryId) {
  const m = mapById(mapId)
  if (!m) return { ok: false, msg: '地图不存在' }
  const entry = m.shop.find((e) => e.id === entryId)
  if (!entry) return { ok: false, msg: '商品不存在' }
  if (shopStockLeft(s, entry) <= 0) return { ok: false, msg: '库存不足' }
  const cost = shopPrice(s, mapId, entry)
  if (countItem(s, 'linkedCrystal') < cost) return { ok: false, msg: '共联晶体不足' }
  if (!addItem(s, entry.itemId, entry.count)) return { ok: false, msg: '背包已满' }
  // 扣款放在入包之后：入包失败时不扣款
  removeItem(s, 'linkedCrystal', cost)
  s.card.shop.purchases[entryId] = (s.card.shop.purchases[entryId] || 0) + 1
  return { ok: true, msg: `购买 ${itemName(entry.itemId)} ×${entry.count}，消耗 ${cost} 共联晶体` }
}

// ---- 采集点（成为领主后开放；每日 6 小时）----
export function gatherLeft(s, mapId) {
  return Math.max(0, GATHER_HOURS_PER_DAY - (s.card.map.gatherUsed[mapId] || 0))
}

export function doGather(s, mapId, hours = 1) {
  const m = mapById(mapId)
  if (!m) return { ok: false, msg: '地图不存在' }
  if (!lordDefeated(s, mapId)) return { ok: false, msg: '需要先成为本界领主' }
  const left = gatherLeft(s, mapId)
  const h = Math.min(hours, left)
  if (h <= 0) return { ok: false, msg: '今日采集时间已用完' }
  const parts = []
  let lost = 0
  for (const it of m.gather.items) {
    const n = it.perHour * h
    const res = addItem(s, it.id, n)
    if (!res.ok) lost += res.remaining
    parts.push(`${itemName(it.id)}×${n}`)
  }
  s.card.map.gatherUsed[mapId] = (s.card.map.gatherUsed[mapId] || 0) + h
  return { ok: true, msg: `开采 ${h} 小时：${parts.join('、')}${lost > 0 ? '（背包已满，部分遗失）' : ''}` }
}
