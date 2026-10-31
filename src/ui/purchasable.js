// purchasable.js —— 由 def 列表生成购买卡片网格（DOM 一次构建，每帧只刷文本/class）
import { el, setText, show, addClasses } from './dom.js'
import { buy } from '../core/engine.js'
import * as reg from '../core/registry.js'
import { fmt } from '../core/format.js'
import { d } from '../core/bignum.js'

const CURRENCY_NAME = {
  number: '数值', ae: '加法能量', me: '乘法能量', ee: '指数能量',
  obs: '观测数据', comp: '计算数据', qol: '生活质量点'
}

export function mountBuyables(root, defs, opts = {}) {
  const grid = el('div', `buy-grid ${opts.cls || ''}`)
  grid.style.setProperty('--cols', opts.cols || 4)

  const refs = defs.map((def) => {
    const card = el('div', 'buy-card')
    const head = el('div', 'buy-head')
    const title = el('span', 'buy-title', def.title || def.id)
    const lvl = el('span', 'buy-lvl', '')
    head.append(title, lvl)
    const desc = el('div', 'buy-desc')
    const cost = el('button', 'buy-cost')
    const maxBtn = el('button', 'buy-max', '最大')
    cost.addEventListener('click', (e) => buy(def.id, e.shiftKey ? 'max' : 'one'))
    maxBtn.addEventListener('click', () => buy(def.id, 'max'))
    const row = el('div', 'buy-row')
    row.append(cost, maxBtn)
    card.append(head, desc, row)
    if (def.bold) title.classList.add('bold-title')
    grid.appendChild(card)
    return { def, card, title, lvl, desc, cost, maxBtn }
  })

  root.appendChild(grid)

  return function update(s, der) {
    for (const r of refs) {
      const def = r.def
      const unlocked = reg.isUnlocked(def, s, der)
      show(r.card, unlocked)
      if (!unlocked) continue
      const owned = reg.owned(s, def.id)
      const max = reg.maxOf(def, s)
      const left = reg.roomLeft(def, s)
      setText(r.lvl, def.lvlText ? def.lvlText(s) : (max === Infinity ? `已购 ${owned}` : `${owned} / ${max}`))
      r.desc.innerHTML = typeof def.desc === 'function' ? def.desc(s, der) : (def.desc || '')
      if (left <= 0) {
        setText(r.cost, '已购满')
        r.cost.disabled = true
        r.maxBtn.style.display = 'none'
        r.card.classList.add('maxed')
      } else {
        r.card.classList.remove('maxed')
        const c = reg.nextCost(def, s)
        const ckey = def.curr(s)
        setText(r.cost, `购买 · ${fmt(c)} ${CURRENCY_NAME[ckey] || ckey}`)
        const custom = def.canBuy ? def.canBuy(s, der) : true
        const afford = d(s.res[ckey] ?? (ckey === 'qol' ? s.qol.points : 0)).gte(c)
        r.cost.disabled = !afford || !custom
        addClasses(r.card, { afford: afford && custom, locked: !custom })
        const showMax = def.allowMax ? def.allowMax(s, der) : false
        r.maxBtn.style.display = showMax ? '' : 'none'
      }
    }
  }
}
