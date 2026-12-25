// g8/crafting.js —— 第8层 · 基数：合成配方与合成队列
// 参考 RBNC：三阶溶剂基质 + 红/橙/蓝碎片、灵藤、闪星矿、荒石等材料，合成五色溶液与特殊产物。
// 同一时间只能进行一项合成；合成耗时按秒累计（离线也会完成）。
import { addProducer } from '../../core/engine.js'
import { emit, EVT } from '../../core/events.js'
import { ITEMS, itemName, countItem, addItem, removeItem, hasRoomFor } from './items.js'

export const RECIPES = [
  // 一阶溶液（RBNC 原配方）
  { id: 'redSolutionT1', name: '一阶红色溶液', level: 0, time: 10, materials: [{ id: 'solventMatrix', n: 5 }, { id: 'hpShard', n: 4 }, { id: 'soulfulVine', n: 2 }], result: { id: 'redSolutionT1', n: 1 }, unlocked: () => true },
  { id: 'orangeSolutionT1', name: '一阶橙色溶液', level: 0, time: 10, materials: [{ id: 'solventMatrix', n: 5 }, { id: 'attackShard', n: 4 }, { id: 'bareStone', n: 3 }], result: { id: 'orangeSolutionT1', n: 1 }, unlocked: () => true },
  { id: 'blueSolutionT1', name: '一阶蓝色溶液', level: 0, time: 10, materials: [{ id: 'solventMatrix', n: 5 }, { id: 'defenseShard', n: 4 }, { id: 'stellarOre', n: 4 }], result: { id: 'blueSolutionT1', n: 1 }, unlocked: () => true },
  { id: 'greenSolutionT1', name: '一阶绿色溶液', level: 0, time: 10, materials: [{ id: 'solventMatrix', n: 5 }, { id: 'essence', n: 10 }, { id: 'stellarOre', n: 3 }, { id: 'bareStone', n: 3 }], result: { id: 'greenSolutionT1', n: 1 }, unlocked: () => true },
  // 二阶 / 三阶溶液（基数等级 10 / 20 解锁；RBNC 只给出绿色高阶配方，其余按同阶扩展）
  { id: 'redSolutionT2', name: '二阶红色溶液', level: 10, time: 15, materials: [{ id: 'solventMatrixT2', n: 5 }, { id: 'hpShard', n: 10 }, { id: 'soulfulVine', n: 5 }], result: { id: 'redSolutionT2', n: 1 }, unlocked: (s) => s.card.level >= 10 },
  { id: 'orangeSolutionT2', name: '二阶橙色溶液', level: 10, time: 15, materials: [{ id: 'solventMatrixT2', n: 5 }, { id: 'attackShard', n: 10 }, { id: 'bareStone', n: 6 }], result: { id: 'orangeSolutionT2', n: 1 }, unlocked: (s) => s.card.level >= 10 },
  { id: 'blueSolutionT2', name: '二阶蓝色溶液', level: 10, time: 15, materials: [{ id: 'solventMatrixT2', n: 5 }, { id: 'defenseShard', n: 10 }, { id: 'stellarOre', n: 8 }], result: { id: 'blueSolutionT2', n: 1 }, unlocked: (s) => s.card.level >= 10 },
  { id: 'greenSolutionT2', name: '二阶绿色溶液', level: 10, time: 11, materials: [{ id: 'solventMatrix', n: 10 }, { id: 'essence', n: 100 }, { id: 'stellarOre', n: 9 }, { id: 'bareStone', n: 9 }], result: { id: 'greenSolutionT2', n: 1 }, unlocked: (s) => s.card.level >= 10 },
  { id: 'redSolutionT3', name: '三阶红色溶液', level: 20, time: 20, materials: [{ id: 'solventMatrixT3', n: 5 }, { id: 'hpShard', n: 20 }, { id: 'soulfulVine', n: 10 }], result: { id: 'redSolutionT3', n: 1 }, unlocked: (s) => s.card.level >= 20 },
  { id: 'orangeSolutionT3', name: '三阶橙色溶液', level: 20, time: 20, materials: [{ id: 'solventMatrixT3', n: 5 }, { id: 'attackShard', n: 20 }, { id: 'bareStone', n: 12 }], result: { id: 'orangeSolutionT3', n: 1 }, unlocked: (s) => s.card.level >= 20 },
  { id: 'blueSolutionT3', name: '三阶蓝色溶液', level: 20, time: 20, materials: [{ id: 'solventMatrixT3', n: 5 }, { id: 'defenseShard', n: 20 }, { id: 'stellarOre', n: 16 }], result: { id: 'blueSolutionT3', n: 1 }, unlocked: (s) => s.card.level >= 20 },
  { id: 'greenSolutionT3', name: '三阶绿色溶液', level: 20, time: 12, materials: [{ id: 'solventMatrix', n: 15 }, { id: 'essence', n: 1000 }, { id: 'stellarOre', n: 27 }, { id: 'bareStone', n: 27 }], result: { id: 'greenSolutionT3', n: 1 }, unlocked: (s) => s.card.level >= 20 },
  // 最终精炼产物与阿列夫级装备
  { id: 'refine', name: '宇宙源晶', level: 100, time: 30, materials: [{ id: 'essence', n: 500 }, { id: 'solventMatrixT3', n: 3 }, { id: 'stellarOre', n: 50 }], result: { id: 'refine', n: 1 }, unlocked: (s) => s.card.level >= 100 },
  { id: 'helloWorld', name: '你好，世界', level: 100, time: 40, materials: [{ id: 'refine', n: 1 }, { id: 'essence', n: 1000 }, { id: 'solventMatrixT3', n: 5 }], result: { id: 'helloWorld', n: 1 }, unlocked: (s) => s.card.level >= 100 }
]

export function recipeById(id) { return RECIPES.find((r) => r.id === id) || null }

// 配方材料是否齐备
export function canCraft(s, recipe) {
  if (!recipe) return false
  return recipe.materials.every((m) => countItem(s, m.id) >= m.n)
}

// 开始合成：扣除材料并占用合成队列
export function startCraft(s, recipeId) {
  const recipe = recipeById(recipeId)
  if (!recipe) return { ok: false, msg: '配方不存在' }
  if (!recipe.unlocked(s)) return { ok: false, msg: '配方尚未解锁' }
  if (s.card.craft.remain > 0) return { ok: false, msg: '正在合成中' }
  if (!canCraft(s, recipe)) return { ok: false, msg: '材料不足' }
  if (!hasRoomFor(s, recipe.result.id, recipe.result.n)) return { ok: false, msg: '背包已满' }
  for (const m of recipe.materials) removeItem(s, m.id, m.n)
  s.card.craft = { id: recipe.id, remain: recipe.time, total: recipe.time }
  return { ok: true, msg: `开始合成：${recipe.name}（${recipe.time} 秒）` }
}

// 合成进度（离线同样推进）
addProducer((s, _d, dt) => {
  if (!s.unlock.cardinal) return
  const job = s.card.craft
  if (!job || job.remain <= 0) return
  job.remain -= dt
  if (job.remain > 1e-6) return
  const recipe = recipeById(job.id)
  job.id = ''
  job.remain = 0
  job.total = 0
  if (!recipe) return
  const res = addItem(s, recipe.result.id, recipe.result.n)
  s.card.stats.crafted++
  if (res.ok) {
    emit(EVT.TOAST, { text: `合成完成：${recipe.name} ×${recipe.result.n}`, cls: 'ms' })
  } else {
    emit(EVT.TOAST, { text: `合成完成，但背包已满，${itemName(recipe.result.id)} 丢失了！` })
  }
})

export { ITEMS }
