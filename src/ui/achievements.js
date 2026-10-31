// achievements.js —— 选项卡：成就（多元并呈）
import { el, setText } from './dom.js'
import { addTab } from './tabs.js'
import { getState } from '../core/engine.js'
import { ACH_DATA } from '../data/achievements.js'

function mount(root) {
  const head = el('h2', '', '')
  const hint = el('div', 'tab-hint', '我们都很为你骄傲。——饼干点击作者 Orteil')
  const grid = el('div', 'ach-grid')
  root.append(head, hint, grid)

  const cards = ACH_DATA.map((a) => {
    const card = el('div', 'ach-card')
    const t = el('div', 'ach-title', '')
    const d = el('div', 'ach-desc', '')
    card.append(t, d)
    grid.appendChild(card)
    return { a, card, t, d }
  })

  return function update(s) {
    let got = 0
    for (const { a, card, t, d } of cards) {
      const earned = !!s.ach[a.id]
      if (earned) got++
      card.classList.toggle('earned', earned)
      if (earned || !a.hidden) {
        setText(t, a.title)
        setText(d, a.desc || '')
      } else {
        setText(t, '???')
        setText(d, '隐藏成就')
      }
    }
    setText(head, `成就（${got}/${cards.length}）`)
  }
}

addTab({ id: 'achievements', title: '成就', parent: 'misc', order: 1, mount })
