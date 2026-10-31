// ordbuyables.js —— 第4层及以后购买卡片网格（MetaNum 定价版 mountBuyables）
import { el, setText, show, addClasses } from './dom.js'
import * as ob from '../core/ordbuy.js'
import { fmtM, M } from '../core/metanum.js'
import { cnfText, baseOf } from '../core/ordinal.js'

export function mountOrdBuyables(root, defs, opts = {}) {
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
    cost.addEventListener('click', (e) => ob.buy(def.id, e.shiftKey ? 'max' : 'one'))
    maxBtn.addEventListener('click', () => ob.buy(def.id, 'max'))
    const row = el('div', 'buy-row')
    row.append(cost, maxBtn)
    card.append(head, desc, row)
    if (def.bold) title.classList.add('bold-title')
    grid.appendChild(card)
    return { def, card, title, lvl, desc, cost, maxBtn }
  })
  root.appendChild(grid)

  return function update(s) {
    for (const r of refs) {
      const def = r.def
      const unlocked = ob.isUnlocked(def, s)
      show(r.card, unlocked)
      if (!unlocked) continue
      const owned = ob.owned(s, def.id)
      const max = def.max ? def.max(s) : 1
      const left = ob.roomLeft(def, s)
      setText(r.lvl, max === Infinity ? `已购 ${owned}` : `${owned} / ${max}`)
      r.desc.innerHTML = typeof def.desc === 'function' ? def.desc(s) : (def.desc || '')
      if (left <= 0) {
        setText(r.cost, '已购满')
        r.cost.disabled = true
        r.maxBtn.style.display = 'none'
        r.card.classList.add('maxed')
      } else {
        r.card.classList.remove('maxed')
        const c = ob.nextPrice(def, s)
        // 序数值定价的升级统一显示为“……序数”
        const key = def.curr(s)
        const cname = key === 'ord' ? '序数' : ob.currName(key)
        let ptext
        if (key === 'ord') {
          // 序数定价一律按实际价格生成康托尔标准型，随等级/底数实时更新
          ptext = def.priceOverride ? def.priceOverride(s) : cnfText(c, baseOf(s))
        } else {
          ptext = def.priceText ? def.priceText(s) : fmtM(c)
          // 纯数字价格也统一走 format-metanum（不显示 a^b 形式）
          if (/^[0-9.eE+-]+$/.test(String(ptext))) ptext = fmtM(c)
        }
        // 价格里含 ω 的 <sup> 上标，必须用 innerHTML（setText 会把标签当纯文本）
        r.cost.innerHTML = `购买 · ${ptext} ${cname}`
        const custom = def.canBuy ? def.canBuy(s) : true
        const cur = ob.CURRENCIES[key]
        const afford = cur ? M(cur.get(s)).gte(c) : false
        r.cost.disabled = !afford || !custom
        addClasses(r.card, { afford: afford && custom, locked: !custom })
        const showMax = def.allowMax ? def.allowMax(s) : !!def.geo
        r.maxBtn.style.display = showMax ? '' : 'none'
      }
    }
  }
}
