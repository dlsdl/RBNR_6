// g2/upgrades.js —— 第2层 · 乘法升级子选项卡
import { owned } from '../../core/registry.js'
import { requestReset, getState } from '../../core/engine.js'
import { addTab } from '../../ui/tabs.js'
import { mountBuyables } from '../../ui/purchasable.js'
import { el } from '../../ui/dom.js'
import { U2, DISCOUNT_CHOICES } from './core.js'

addTab({
  id: 'U2', title: '乘法升级', parent: 'g2', order: 0,
  show: (s) => s.unlock.mult,
  mount(root, s) {
    root.insertAdjacentHTML('beforeend',
      '<h2>第2层 · 乘法：知难而上</h2><div class="tab-quote">你学会了将一个数字乘以它本身，这“确实”是增大数字的一种有效的方法。——Hyp cos</div>')
    if (!s.unlock.multUp) {
      root.appendChild(el('div', 'tab-hint',
        '首次乘法重置后解锁乘法升级。乘法能量公式：floor(max(0, 本次累计加法能量/1e6-1000)^(1/10))。统计组建议：第一次至少 2 乘法能量。'))
    }

    // U2-1 降价选择
    const choiceWrap = el('div', 'panel-section')
    choiceWrap.appendChild(el('b', '', 'U2-1 降价选择（改变选择将触发乘法重置）：'))
    const choiceBtns = DISCOUNT_CHOICES.map((id) => {
      const b = el('button', 'btn choice-btn', id)
      b.addEventListener('click', () => {
        const st = getState()
        if (owned(st, 'U2-1') === 0) return
        const slots = st.unlock.firstExpTrophy ? 2 : 1
        const cur = st.u21.choices
        if (cur.includes(id)) return
        if (cur.length >= slots) cur.shift()
        cur.push(id)
        requestReset('mult')
      })
      choiceWrap.appendChild(b)
      return { id, b }
    })
    root.appendChild(choiceWrap)

    const update = mountBuyables(root, U2, { cols: 4 })
    return function (s2, d2) {
      for (const { id, b } of choiceBtns) {
        b.classList.toggle('chosen', s2.u21.choices.includes(id))
        b.disabled = owned(s2, 'U2-1') === 0
      }
      update(s2, d2)
    }
  }
})
