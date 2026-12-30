// g3/upgrades.js —— 第3层 · 指数升级子选项卡（含生活质量 QoL 网格）
import { d } from '../../core/bignum.js'
import { fmt } from '../../core/format.js'
import { registerMany, applyAutoMax } from '../../core/registry.js'
import { addAutoBuyer } from '../../core/engine.js'
import { addTab } from '../../ui/tabs.js'
import { mountBuyables } from '../../ui/purchasable.js'
import { el } from '../../ui/dom.js'
import { U3 } from './core.js'

// ---- 生活质量升级（5×5 网格，25 项；第 5 行各 5 点）----
// [id, 行, 列, 花费 QoL 点, 描述]
const QOL_META = [
  ['Uqol11', 1, 1, 1, '保持单次购买的后继升级（U0-1、U0-2）。'],
  ['Uqol12', 1, 2, 1, 'U0-3 的数量不会少于 10 个。'],
  ['Uqol13', 1, 3, 1, '指数重置不重置挑战 1 的奖励。'],
  ['Uqol14', 1, 4, 1, '自动最大购买 NT1-B1、NT1-B2。'],
  ['Uqol15', 1, 5, 1, '自动最大购买质因数 2、3、5、7。'],
  ['Uqol21', 2, 1, 1, '保持单次购买的加法升级和苹果卡片。'],
  ['Uqol22', 2, 2, 1, 'U1-3 的数量不会少于 10 个。'],
  ['Uqol23', 2, 3, 1, '指数重置不重置挑战 2 的奖励。'],
  ['Uqol24', 2, 4, 1, '自动最大购买 NT1-B3、NT1-B4。'],
  ['Uqol25', 2, 5, 1, '自动最大购买质因数 11、13、17、19。'],
  ['Uqol31', 3, 1, 1, '保持第 1 行单次购买的乘法升级（U2-1、U2-2、U2-4）。'],
  ['Uqol32', 3, 2, 1, 'U1-7 立即生效，无需加法重置。'],
  ['Uqol33', 3, 3, 1, '指数重置不重置挑战 3 的奖励。'],
  ['Uqol34', 3, 4, 1, '自动最大购买 NT1-B5、NT1-B6。'],
  ['Uqol35', 3, 5, 1, '乘法重置不重置质因数时间。'],
  ['Uqol41', 4, 1, 1, '保持 U2-9 并把它的效果变成 100%。'],
  ['Uqol42', 4, 2, 1, 'U0-3、U1-3、U1-7 的数量保持最大值。'],
  ['Uqol43', 4, 3, 1, '实时更新乘法挑战 4 的纪录为当前拥有乘法能量的 1/64 次方。'],
  ['Uqol44', 4, 4, 1, '自动最大购买 NT1-B7、NT1-B8。'],
  ['Uqol45', 4, 5, 1, '指数重置不重置质因数时间。'],
  ['Uqol51', 5, 1, 5, '【5 点】保持所有单次购买的乘法升级。'],
  ['Uqol52', 5, 2, 5, '【5 点】自动化 U2-3、U2-7。'],
  ['Uqol53', 5, 3, 5, '【5 点】实时更新乘法挑战 1、2、3 的纪录为当前拥有数值。'],
  ['Uqol54', 5, 4, 5, '【5 点】保持所有 NT1-U。'],
  ['Uqol55', 5, 5, 5, '【5 点】U2-11 的数量不低于 100 个。']
]

const QOL_IDS = new Set(QOL_META.map((m) => m[0]))
export function isQol(id) { return QOL_IDS.has(id) }

function rowFull(s, r) {
  return QOL_META.filter((m) => m[1] === r).every((m) => (s.up[m[0]] || 0) > 0)
}

// 可购判定：行门（1→3、2→4、3→5）+ 同列上一行
export function qolAvailable(s, id) {
  const meta = QOL_META.find((m) => m[0] === id)
  if (!meta) return false
  const [, r, c] = meta
  if ((s.up[id] || 0) > 0) return true
  if (r === 3 && !rowFull(s, 1)) return false
  if (r === 4 && !rowFull(s, 2)) return false
  if (r === 5 && !rowFull(s, 3)) return false
  if (r > 1) {
    const above = QOL_META.find((m) => m[1] === r - 1 && m[2] === c)[0]
    if ((s.up[above] || 0) === 0) return false
  }
  return true
}

const QOL_DEFS = QOL_META.map(([id, r, c, cost, desc]) => ({
  id,
  title: id.replace('Uqol', 'Uqol '),
  desc: () => desc,
  curr: () => 'qol',
  cost: () => cost,
  max: () => 1,
  canBuy: (s) => qolAvailable(s, id)
}))
registerMany(QOL_DEFS)

// ---- 自动化 ----
// 自动最大购买：QoL 格 → 购买项（闭式反函数直接设定等级）
const AUTO_MAX_MAP = {
  Uqol14: ['NT1-B1', 'NT1-B2'],
  Uqol15: ['p2', 'p3', 'p5', 'p7'],
  Uqol24: ['NT1-B3', 'NT1-B4'],
  Uqol25: ['p11', 'p13', 'p17', 'p19'],
  Uqol34: ['NT1-B5', 'NT1-B6'],
  Uqol44: ['NT1-B7', 'NT1-B8'],
  Uqol52: ['U2-3', 'U2-7', 'U2-11']
}
addAutoBuyer((s) => {
  for (const [qol, ids] of Object.entries(AUTO_MAX_MAP)) {
    if ((s.up[qol] || 0) > 0) for (const id of ids) applyAutoMax(s, id)
  }
})

// ---- 挂载到指数升级选项卡（U3 升级下方）----
function mountQol(root) {
  const wrap = el('div', 'qol-wrap')
  wrap.insertAdjacentHTML('beforeend',
    '<h3>生活质量升级（QoL）</h3><div class="tab-hint">第 1 行点满开启第 3 行，第 2 行点满开启第 4 行，第 3 行点满开启第 5 行；同列上一行点了才能点下一行。</div>')
  const update = mountBuyables(wrap, QOL_DEFS, { cols: 5, cls: 'qol-grid' })
  root.appendChild(wrap)
  return {
    wrap,
    update: (s, d) => {
      wrap.style.display = s.unlock.expUp ? '' : 'none'
      update(s, d)
    }
  }
}

// ---- 指数升级选项卡 ----
addTab({
  id: 'U3', title: '指数升级', parent: 'g3', order: 0,
  show: (s) => s.unlock.exp,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第3层 · 指数：步履维艰</h2><div class="tab-quote">人类最大的缺陷就在于我们能理解原子弹爆炸的巨大威力，却无法理解指数。——卡尔·萨根</div>')
    const info = el('div', '', '')
    root.appendChild(info)
    const updateU3 = mountBuyables(root, U3, { cols: 4 })
    const qol = mountQol(root)
    return (s, der) => {
      const eeTotal = d(s.res.total.ee)
      const eePow = d(1).add(eeTotal.mul(0.001).min(1))
      const trophy = s.unlock.firstExpTrophy ? 1.03 : 1
      info.innerHTML = `<div class="tab-text">指数能量：${fmt(s.res.ee)}（累计 ${fmt(eeTotal)}）| `
        + `生活质量点：${s.qol.points}（每次指数重置获得 3 点）| `
        + `累计指数能量使数值获取 ^${fmt(eePow)}（=1+min(1+0.001×累计指数能量,2)）`
        + (s.unlock.firstExpTrophy ? `，首次指数重置战利品再使数值获取^${fmt(trophy)}` : '')
        + '</div>'
      updateU3(s, der)
      qol.update(s, der)
    }
  }
})
