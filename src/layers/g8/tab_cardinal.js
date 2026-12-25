// g8/tab_cardinal.js —— 第8层 · 基数：基数主选项卡（等级 / 能量 / 秒产 / 大基数阶梯 / 属性）
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState } from '../../core/engine.js'
import { fmt, fmtRate } from '../../core/format.js'
import { emit, EVT } from '../../core/events.js'
import { LADDER, MAX_LEVEL, ladderOf, levelCost, cardinalRate, canUpgradeCardinal, upgradeCardinal } from './core.js'
import { computeAttrs, STAT_NAMES } from './items.js'

addTab({
  id: 'cardinal', title: '基数', parent: 'g8', order: 1,
  show: (s) => s.unlock.cardinal,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第8层 · 基数：初识真我</h2>'
      + '<div class="tab-quote">哪位酒店经理会愿意打理一家不可数无穷大的酒店呢？即使有无限的工资？——真理元素</div>'
      + '<div class="tab-hint">第二次启动奇点生成器后解锁。基数能量按秒产持续积累（含离线），消耗能量提升等级；'
      + '等级决定所处的大基数阶梯位置，并提升角色六项属性。</div>')

    const info = el('div', 'kv', '')
    const upBtn = el('button', 'special-btn', '升级')
    upBtn.addEventListener('click', () => {
      const s = getState()
      if (upgradeCardinal(s)) {
        const lo = ladderOf(s.card.level)
        emit(EVT.TOAST, { text: `基数等级提升至 ${s.card.level}（${lo.name} · ${lo.sub}阶）`, cls: 'ms' })
      }
    })
    root.append(info, upBtn)

    root.appendChild(el('h3', '', '角色属性'))
    const attrBox = el('div', 'kv', '')
    root.appendChild(attrBox)

    root.appendChild(el('h3', '', '大基数阶梯（第 1—20 级）'))
    const grid = el('div', 'ch-grid')
    grid.style.gridTemplateColumns = 'repeat(5, minmax(0, 1fr))'
    const cells = LADDER.map((L, i) => {
      const card = el('div', 'ch-card', `<div class="buy-title">${i + 1}. ${L.symbol} ${L.name}</div>`)
      grid.appendChild(card)
      return card
    })
    root.appendChild(grid)

    return function update(s) {
      const lv = s.card.level || 0
      const lo = ladderOf(lv)
      const cost = levelCost(lv)
      const rate = cardinalRate(s)
      const maxed = lv >= MAX_LEVEL
      info.innerHTML = `当前阶梯：<b>${lo.symbol} ${lo.name}</b> · 第 <b>${lo.sub}</b>/10 阶 ｜ 基数等级：<b>${lv}</b>/${MAX_LEVEL}<br/>`
        + `基数能量：<b>${fmt(s.card.energy)}</b> ｜ 秒产：<b>${fmtRate(rate)}</b>`
      if (maxed) {
        upBtn.textContent = '已达大基数阶梯之巅（I0 · 伊卡洛斯）'
        upBtn.disabled = true
      } else {
        upBtn.textContent = `升级 → 等级 ${lv + 1}（需求 ${fmt(cost)} 基数能量）`
        upBtn.disabled = !canUpgradeCardinal(s)
      }
      const a = computeAttrs(s)
      attrBox.innerHTML = ['hp', 'attack', 'defense', 'speed', 'hit', 'evasion', 'spirit'].map((k) => {
        const v = k === 'spirit' ? `${(a.spirit * 100).toFixed(0)}%` : fmt(a[k])
        return `${STAT_NAMES[k]}：<b>${v}</b>`
      }).join(' ｜ ')

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i]
        cell.classList.toggle('done', i <= lo.index)
        cell.style.borderColor = i === lo.index ? 'var(--gold)' : ''
      }
    }
  }
})
