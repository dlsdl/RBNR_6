// g8/items.js —— 第8层 · 基数：物品 / 装备 / 溶液 / 背包与属性计算
// 物品数据参考 RBNC（大数之路基数版）：材料、1~2 阶武器护甲、六~九阶特殊装备、
// 五色溶液（红/橙/蓝/绿/基数，各三阶）。背包 50 格、装备栏 12 格。
import { d } from '../../core/bignum.js'

export const STAT_NAMES = {
  hp: '生命值', attack: '攻击力', defense: '防御力', speed: '速度', hit: '命中', evasion: '闪避', spirit: '精神力'
}

// 品质颜色（0~6）
export const QUALITY_COLORS = ['#9aa4b8', '#7ad682', '#6aa6ff', '#b18cff', '#e8c766', '#ff9f43', '#ff5f5f']

export const INV_SIZE = 50
export const EQUIP_SIZE = 12

// 溶液服用上限（红/橙/蓝/绿各阶共用 50 上限；基数溶液无上限）
const SOL_CAP = 50

export const ITEMS = {
  // ---- 材料 ----
  linkedCrystal: {
    name: '共联晶体', category: '材料', quality: 1, stackLimit: 9e15, sellable: false,
    notes: ['分散在世界各地的神秘晶体，由共联网络开发出了利用它们能量的方法。'],
    desc: ['探索可得', '通用货币']
  },
  essence: {
    name: '源泉', category: '材料', quality: 5, stackLimit: 9e15, sellPrice: 50,
    notes: ['大量能量汇聚于此的概念之物，可以用它完成许多惊人的事情。'], desc: ['探索可得']
  },
  solventMatrix: {
    name: '溶剂基质', category: '材料', quality: 1, stackLimit: 999, sellPrice: 30,
    notes: ['制作溶剂所需要的基本材料。'], desc: ['探索可得']
  },
  solventMatrixT2: {
    name: '进阶溶剂基质', category: '材料', quality: 2, stackLimit: 999, sellPrice: 120,
    notes: ['制作进阶溶剂所需要的基本材料，较为稀有。'], desc: ['探索可得']
  },
  solventMatrixT3: {
    name: '高阶溶剂基质', category: '材料', quality: 3, stackLimit: 999, sellPrice: 270,
    notes: ['制作高阶溶剂所需要的基本材料，非常稀有。'], desc: ['探索可得']
  },
  hpShard: {
    name: '红色碎片', category: '材料', quality: 0, stackLimit: 999, sellPrice: 100,
    notes: ['一种碎片，可以用来制作提升生命力的溶剂。'], desc: ['探索可得']
  },
  attackShard: {
    name: '橙色碎片', category: '材料', quality: 0, stackLimit: 999, sellPrice: 100,
    notes: ['一种碎片，可以用来制作提升攻击力的溶剂。'], desc: ['探索可得']
  },
  defenseShard: {
    name: '蓝色碎片', category: '材料', quality: 0, stackLimit: 999, sellPrice: 100,
    notes: ['一种碎片，可以用来制作提升防御力的溶剂。'], desc: ['探索可得']
  },
  soulfulVine: {
    name: '灵藤', category: '材料', quality: 0, stackLimit: 999, sellPrice: 100,
    notes: ['一种藤蔓，大量生长在世界各地。'], desc: ['探索可得']
  },
  stellarOre: {
    name: '闪星矿', category: '材料', quality: 1, stackLimit: 999, sellPrice: 100,
    notes: ['一种矿石，能量强度高，可以用于精锻装备。'], desc: ['探索可得']
  },
  bareStone: {
    name: '荒石', category: '材料', quality: 0, stackLimit: 999, sellPrice: 100,
    notes: ['荒原特产的岩石，富含灵能，可以用来精锻装备。'], desc: ['荒原探索可得']
  },

  // ---- 武器 / 护甲 ----
  eqpAtk1: {
    name: '荒原剑', category: '一阶武器', quality: 0, stackLimit: 1, sellPrice: 100, equipable: true,
    notes: ['将强大的力量封存在武器之中，并以锋锐的姿态注入对手体内，将其瓦解。'],
    attrs: { attack: 10, hit: 5 }, attrRange: { attack: [10, 20], hit: [5, 10] }
  },
  eqpDef1: {
    name: '荒原甲', category: '一阶护甲', quality: 0, stackLimit: 1, sellPrice: 100, equipable: true,
    notes: ['将强大的力量封存在护甲之中，抵消对方的攻击。'],
    attrs: { defense: 10, evasion: 5 }, attrRange: { defense: [10, 20], evasion: [5, 10] }
  },
  eqpAtk2: {
    name: '晶石剑', category: '二阶武器', quality: 0, stackLimit: 1, sellPrice: 270, equipable: true,
    notes: ['用优质晶石打造，威力更大，速度更快。'],
    attrs: { attack: 20, hit: 10 }, attrRange: { attack: [20, 30], hit: [10, 15] }
  },
  eqpDef2: {
    name: '灵能甲', category: '二阶护甲', quality: 0, stackLimit: 1, sellPrice: 270, equipable: true,
    notes: ['这副护甲可以抵抗更多伤害。'],
    attrs: { defense: 20, evasion: 10 }, attrRange: { defense: [20, 30], evasion: [10, 15] }
  },

  // ---- 特殊装备 ----
  retri1: {
    name: '不可触达之物', category: '六阶特殊装备', quality: 5, stackLimit: 1, sellable: false, equipable: true,
    notes: ['它们之间本没有路，你又何以跨过这一切无始无终的断崖？'],
    desc: ['装备后：', '闪避+25%'], special: 'evasion', specialMult: 1.25
  },
  retri2: {
    name: '不可判定之物', category: '七阶特殊装备', quality: 5, stackLimit: 1, sellable: false, equipable: true,
    notes: ['或许这世上的真理就如同海市蜃楼一般模糊。'],
    desc: ['装备后：', '命中+25%'], special: 'hit', specialMult: 1.25
  },
  retri3: {
    name: '不可理解之物', category: '八阶特殊装备', quality: 5, stackLimit: 1, sellable: false, equipable: true,
    notes: ['神性之所以为神性，是为它们不可分析、不可理解。'],
    desc: ['装备后：', '防御+25%'], special: 'defense', specialMult: 1.25
  },
  retri4: {
    name: '不可阻挡之物', category: '九阶特殊装备', quality: 5, stackLimit: 1, sellable: false, equipable: true,
    notes: ['如同吞没世界的光芒。'],
    desc: ['装备后：', '攻击+25%'], special: 'attack', specialMult: 1.25
  },
  helloWorld: {
    name: '你好，世界', category: '九阶特殊装备', quality: 5, stackLimit: 1, sellable: false, equipable: true,
    notes: [
      '曾被撕碎的未醒之神，受毁灭殆尽的深渊使者，祂的身体凋零在永恒黑暗之底，祂的灵魂徘徊在无限时间之中。',
      '在无限分化的可能性中漂流，祂梦想回到诞生之地。',
      '昔日的友人变为仇敌，牢固的联盟被命运瓦解。',
      '彼岸的光芒普照天穹，那是祂挣扎的报偿。',
      '如今，破晓时刻。'
    ],
    desc: ['装备后：', '精神力+10%'], special: 'spirit', specialMult: 1.1
  },
  refine: {
    name: '宇宙源晶', category: '遗物', quality: 6, stackLimit: 1, sellable: false,
    notes: [
      '我们曾以为它是钥匙，是通往终极的阶梯。后来才明白，那是一面镜子，照出我们自身存在的渺小与……毫无意义。',
      '……不可接触。不可研究。不可思考。',
      '它是沉默的终极审判。它静静地存在于那里，仿佛宇宙本身一个充满恶意的、冰冷的瞳孔，凝视着所有飞蛾扑火般的野心，并将它们的存在，逐一化为自己周围无形墓碑上，一行行无人能识的铭文。'
    ],
    desc: ['最终精炼产物', '？？？']
  },

  // ---- 红色溶液（生命值）----
  redSolutionT1: {
    name: '一阶红色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 110, consumable: true,
    useCap: SOL_CAP, useEffect: { hp: 100 }, notes: ['服用后增加100生命值。']
  },
  redSolutionT2: {
    name: '二阶红色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 120, consumable: true,
    useCap: SOL_CAP, useEffect: { hp: 1000 }, notes: ['服用后增加1000生命值。']
  },
  redSolutionT3: {
    name: '三阶红色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 120, consumable: true,
    useCap: SOL_CAP, useEffect: { hp: 10000 }, notes: ['服用后增加10000生命值。']
  },
  // ---- 橙色溶液（攻击力）----
  orangeSolutionT1: {
    name: '一阶橙色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 110, consumable: true,
    useCap: SOL_CAP, useEffect: { attack: 10 }, notes: ['服用后增加10攻击力。']
  },
  orangeSolutionT2: {
    name: '二阶橙色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 120, consumable: true,
    useCap: SOL_CAP, useEffect: { attack: 100 }, notes: ['服用后增加100攻击力。']
  },
  orangeSolutionT3: {
    name: '三阶橙色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 120, consumable: true,
    useCap: SOL_CAP, useEffect: { attack: 1000 }, notes: ['服用后增加1000攻击力。']
  },
  // ---- 蓝色溶液（防御力）----
  blueSolutionT1: {
    name: '一阶蓝色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 110, consumable: true,
    useCap: SOL_CAP, useEffect: { defense: 10 }, notes: ['服用后增加10防御力。']
  },
  blueSolutionT2: {
    name: '二阶蓝色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 120, consumable: true,
    useCap: SOL_CAP, useEffect: { defense: 100 }, notes: ['服用后增加100防御力。']
  },
  blueSolutionT3: {
    name: '三阶蓝色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 120, consumable: true,
    useCap: SOL_CAP, useEffect: { defense: 1000 }, notes: ['服用后增加1000防御力。']
  },
  // ---- 绿色溶液（基数能量产能）----
  greenSolutionT1: {
    name: '一阶绿色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 110, consumable: true,
    useCap: SOL_CAP, useEffect: { production: 1 }, notes: ['服用后增加1基数能量产能。']
  },
  greenSolutionT2: {
    name: '二阶绿色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 120, consumable: true,
    useCap: SOL_CAP, useEffect: { production: 10 }, notes: ['服用后增加10基数能量产能。']
  },
  greenSolutionT3: {
    name: '三阶绿色溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 120, consumable: true,
    useCap: SOL_CAP, useEffect: { production: 100 }, notes: ['服用后增加100基数能量产能。']
  },
  // ---- 基数溶液（一次性基数能量，无服用上限）----
  cardinalSolutionT1: {
    name: '一阶基数溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 10, consumable: true,
    useEffect: { energy: 10000 }, notes: ['服用后增加10000基数能量。']
  },
  cardinalSolutionT2: {
    name: '二阶基数溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 20, consumable: true,
    useEffect: { energy: 100000 }, notes: ['服用后增加100000基数能量。']
  },
  cardinalSolutionT3: {
    name: '三阶基数溶液', category: '消耗品', quality: 1, stackLimit: 50, sellPrice: 30, consumable: true,
    useEffect: { energy: 1000000 }, notes: ['服用后增加1e6基数能量。']
  }
}

export function itemDef(id) { return ITEMS[id] || null }

export function itemName(id) { return ITEMS[id]?.name || id }

// 溶液服用效果文本
export function effectText(eff) {
  if (!eff) return ''
  if (eff.hp) return `生命值+${eff.hp}`
  if (eff.attack) return `攻击力+${eff.attack}`
  if (eff.defense) return `防御力+${eff.defense}`
  if (eff.production) return `基数能量产能+${eff.production}`
  if (eff.energy) return `基数能量+${eff.energy}`
  return ''
}

// 装备随机词条（在 attrRange 区间内掷点）
export function rollEquipAttrs(def) {
  const out = { ...(def.attrs || {}) }
  if (def.attrRange) {
    for (const [k, [lo, hi]] of Object.entries(def.attrRange)) {
      out[k] = Math.floor(Math.random() * (hi - lo + 1)) + lo
    }
  }
  return out
}

// 物品详情文本行（HTML，装备按当前实例词条显示）
export function itemDescLines(def, inst) {
  const lines = []
  if (def.equipable) {
    const attrs = inst?.attrs || def.attrs || {}
    for (const [k, v] of Object.entries(attrs)) {
      const r = def.attrRange?.[k]
      const nm = STAT_NAMES[k] || k
      lines.push(r ? `${nm}+${r[0]}~${r[1]}（当前：${v}）` : `${nm}+${v}`)
    }
    if (def.desc) lines.push(...def.desc)
  } else if (def.consumable) {
    lines.push(`服用后：${effectText(def.useEffect)}`)
    if (def.useCap) lines.push(`服用上限：${def.useCap}`)
  } else if (def.desc) {
    lines.push(...def.desc)
  }
  return lines
}

// 背包是否还能放下 n 个 id
export function hasRoomFor(s, id, n = 1) {
  const def = ITEMS[id]
  if (!def) return false
  const inv = s.card.inv
  if (def.equipable || def.stackLimit <= 1) {
    let free = 0
    for (const slot of inv) if (!slot) free++
    return free >= n
  }
  let space = 0
  for (const slot of inv) {
    if (!slot) space += def.stackLimit
    else if (slot.id === id) space += def.stackLimit - slot.count
  }
  return space >= n
}

// 添加物品：材料/溶液按 stackLimit 叠放；装备与遗物每件占一格并掷词条
export function addItem(s, id, n = 1) {
  const def = ITEMS[id]
  if (!def || n <= 0) return { ok: false, remaining: n }
  let rem = n
  const inv = s.card.inv
  if (def.equipable || def.stackLimit <= 1) {
    for (let i = 0; i < inv.length && rem > 0; i++) {
      if (inv[i]) continue
      const inst = { id, count: 1 }
      if (def.equipable) inst.attrs = rollEquipAttrs(def)
      inv[i] = inst
      rem--
    }
  } else {
    for (const slot of inv) {
      if (rem <= 0) break
      if (!slot || slot.id !== id) continue
      const add = Math.min(rem, def.stackLimit - slot.count)
      if (add > 0) { slot.count += add; rem -= add }
    }
    for (let i = 0; i < inv.length && rem > 0; i++) {
      if (inv[i]) continue
      const add = Math.min(rem, def.stackLimit)
      inv[i] = { id, count: add }
      rem -= add
    }
  }
  return { ok: rem === 0, remaining: rem }
}

// 移除 n 个 id（按槽位顺序扣减）
export function removeItem(s, id, n = 1) {
  let rem = n
  const inv = s.card.inv
  for (let i = 0; i < inv.length && rem > 0; i++) {
    const slot = inv[i]
    if (!slot || slot.id !== id) continue
    const take = Math.min(rem, slot.count)
    slot.count -= take
    rem -= take
    if (slot.count <= 0) inv[i] = null
  }
  return rem === 0
}

export function countItem(s, id) {
  let total = 0
  for (const slot of s.card.inv) if (slot && slot.id === id) total += slot.count
  return total
}

// 装备：从背包槽移到装备栏
export function equipItem(s, idx) {
  const slot = s.card.inv[idx]
  if (!slot) return { ok: false, msg: '物品不存在' }
  const def = ITEMS[slot.id]
  if (!def || !def.equipable) return { ok: false, msg: '该物品不可装备' }
  const ei = s.card.equip.findIndex((x) => x === null)
  if (ei < 0) return { ok: false, msg: '装备栏已满' }
  s.card.equip[ei] = { id: slot.id, attrs: slot.attrs ? { ...slot.attrs } : undefined }
  slot.count -= 1
  if (slot.count <= 0) s.card.inv[idx] = null
  return { ok: true, msg: `装备成功：${def.name}` }
}

// 卸下：从装备栏移回背包（需要背包有空位）
export function unequipItem(s, ei) {
  const eq = s.card.equip[ei]
  if (!eq) return { ok: false, msg: '装备槽为空' }
  const ii = s.card.inv.findIndex((x) => x === null)
  if (ii < 0) return { ok: false, msg: '背包已满' }
  s.card.inv[ii] = { id: eq.id, count: 1, attrs: eq.attrs ? { ...eq.attrs } : undefined }
  s.card.equip[ei] = null
  return { ok: true, msg: `已卸下：${itemName(eq.id)}` }
}

// 使用消耗品
export function useItem(s, idx) {
  const slot = s.card.inv[idx]
  if (!slot) return { ok: false, msg: '物品不存在' }
  const def = ITEMS[slot.id]
  if (!def || !def.consumable) return { ok: false, msg: '该物品不可使用' }
  if (def.useCap) {
    const used = s.card.used[slot.id] || 0
    if (used >= def.useCap) return { ok: false, msg: '已达使用上限' }
    s.card.used[slot.id] = used + 1
  }
  slot.count -= 1
  if (slot.count <= 0) s.card.inv[idx] = null
  const eff = def.useEffect || {}
  if (eff.energy) s.card.energy = d(s.card.energy).add(eff.energy)
  return { ok: true, msg: `服用${def.name}，${effectText(eff)}` }
}

// 出售（只能出售有卖价的物品，换共联晶体）
export function sellItem(s, idx, n = 1) {
  const slot = s.card.inv[idx]
  if (!slot) return { ok: false, msg: '物品不存在' }
  const def = ITEMS[slot.id]
  if (!def || def.sellable === false) return { ok: false, msg: '该物品不可出售' }
  const cnt = Math.min(slot.count, Math.max(0, n))
  if (cnt <= 0) return { ok: false, msg: '物品数量不足' }
  const price = (def.sellPrice || 1) * cnt
  slot.count -= cnt
  if (slot.count <= 0) s.card.inv[idx] = null
  addItem(s, 'linkedCrystal', price)
  return { ok: true, msg: `出售 ${def.name} ×${cnt}，获得 ${price} 共联晶体` }
}

// 精神力倍率（你好，世界：精神力+10% → 基数能量产能 ×1.1）
export function spiritMult(s) {
  let mult = 1
  for (const eq of s.card.equip) {
    if (!eq) continue
    const def = ITEMS[eq.id]
    if (def && def.special === 'spirit') mult *= def.specialMult
  }
  return mult
}

// 当前属性：基础 + 基数等级 + 装备词条 + 已服用的红/橙/蓝溶液，再乘特殊装备的百分比加成
export function computeAttrs(s) {
  const lv = s.card.level
  const tier = Math.floor(lv / 10)
  const n = tier * (tier + 1) / 2 + 1
  const a = {
    hp: 100 + lv * 5 * n,
    attack: 20 + lv * 2 * n,
    defense: 10 + lv * n,
    speed: 10 + lv * n,
    hit: 10 + lv * n,
    evasion: 10 + lv * n,
    spirit: 0
  }
  // 装备固定/随机词条
  for (const eq of s.card.equip) {
    if (!eq) continue
    if (eq.attrs) for (const [k, v] of Object.entries(eq.attrs)) a[k] = (a[k] || 0) + v
  }
  // 已服用的溶液（红→生命，橙→攻击，蓝→防御）
  for (const [id, cnt] of Object.entries(s.card.used)) {
    const eff = ITEMS[id]?.useEffect
    if (!eff || !cnt) continue
    if (eff.hp) a.hp += cnt * eff.hp
    if (eff.attack) a.attack += cnt * eff.attack
    if (eff.defense) a.defense += cnt * eff.defense
  }
  // 特殊装备的百分比加成（闪避/命中/防御/攻击 +25%，精神力单独处理）
  for (const eq of s.card.equip) {
    if (!eq) continue
    const def = ITEMS[eq.id]
    if (!def || !def.special) continue
    if (def.special === 'spirit') { a.spirit += def.specialMult - 1; continue }
    if (a[def.special] != null) a[def.special] *= def.specialMult
  }
  for (const k of ['hp', 'attack', 'defense', 'speed', 'hit', 'evasion']) a[k] = Math.max(0, Math.floor(a[k]))
  return a
}

// 战斗用属性面板
export function battleStats(s) {
  const a = computeAttrs(s)
  return { hp: a.hp, maxHp: a.hp, attack: a.attack, defense: a.defense, speed: a.speed, hit: a.hit, evasion: a.evasion }
}
