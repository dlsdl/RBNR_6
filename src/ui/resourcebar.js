// resourcebar.js —— 顶部资源格（数量 / 累计 / 速度），按策划案分组显示
// 0~3 层显示 4 种资源（数值/加法能量/乘法能量/指数能量）；
// 打破无限后（4~7 层）改显示 4 种资源（序数值/九头蛇能量/非递归能量/证明论能量）。
import { el, setText, show, addClasses } from './dom.js'
import { onTickUI } from '../core/engine.js'
import { fmt, fmtRate } from '../core/format.js'
import { fmtM, fmtMRate } from '../core/metanum.js'

const D_CELLS = [
  { key: 'number', name: '数值', cls: 'res-l0', show: (s) => !s.ord.broken },
  { key: 'ae', name: '加法能量', cls: 'res-l1', show: (s) => !s.ord.broken && s.unlock.add },
  { key: 'me', name: '乘法能量', cls: 'res-l2', show: (s) => !s.ord.broken && s.unlock.mult },
  { key: 'ee', name: '指数能量', cls: 'res-l3', show: (s) => !s.ord.broken && s.unlock.exp }
]

const M_CELLS = [
  {
    key: 'ord', name: '序数值', cls: 'res-l4', show: (s) => !!s.ord.broken,
    get: (s) => s.ord.value, totalOf: (s) => s.ord.total
  },
  {
    key: 'he', name: '九头蛇能量', cls: 'res-l5', show: (s) => !!s.unlock.hydra,
    get: (s) => s.he.energy, totalOf: (s) => s.he.total,
    charged: (s) => !!s.he.charged
  },
  {
    key: 'ne', name: '非递归能量', cls: 'res-l6', show: (s) => !!s.unlock.nonrec,
    get: (s) => s.ne.energy, totalOf: (s) => s.ne.total
  },
  {
    key: 'pe', name: '证明论能量', cls: 'res-l7', show: (s) => !!s.unlock.proof,
    get: (s) => s.pe.energy, totalOf: (s) => s.pe.total
  }
]

export function mountResourceBar(container) {
  const bar = el('div', 'res-bar')
  const dCells = D_CELLS.map((c) => {
    const cell = el('div', `res-cell ${c.cls}`)
    const name = el('div', 'res-name', c.name)
    const amount = el('div', 'res-amount', '0')
    const total = el('div', 'res-total', '累计 0')
    const rate = el('div', 'res-rate', '+0/秒')
    cell.append(name, amount, total, rate)
    bar.appendChild(cell)
    return { ...c, cell, nameEl: name, amount, total, rate }
  })
  const mCells = M_CELLS.map((c) => {
    const cell = el('div', `res-cell ${c.cls}`)
    const name = el('div', 'res-name', c.name)
    const amount = el('div', 'res-amount', '0')
    const total = el('div', 'res-total', '累计 0')
    const rate = el('div', 'res-rate', '+0/秒')
    cell.append(name, amount, total, rate)
    bar.appendChild(cell)
    return { ...c, cell, amount, total, rate }
  })
  container.appendChild(bar)

  onTickUI((s) => {
    for (const c of dCells) {
      const vis = c.show(s)
      show(c.cell, vis)
      if (!vis) continue
      const sc = (s.res.softcap && s.res.softcap[c.key]) || 0
      setText(c.nameEl, sc > 0 ? `${c.name}(受${sc}个软上限限制)` : c.name)
      setText(c.amount, fmt(s.res[c.key]))
      setText(c.total, `累计 ${fmt(s.res.total[c.key])}`)
      setText(c.rate, fmtRate(s.res.rate[c.key]))
    }
    for (const c of mCells) {
      const vis = c.show(s)
      show(c.cell, vis)
      if (!vis) continue
      setText(c.amount, fmtM(c.get(s)))
      setText(c.total, `累计 ${fmtM(c.totalOf ? c.totalOf(s) : 0)}`)
      setText(c.rate, fmtMRate(s.res.rate[c.key] || 0))
      if (c.charged) addClasses(c.cell, { 'res-charged': c.charged(s) })
    }
  })
}
