// g8/tab_crafting.js —— 第8层 · 基数：合成选项卡
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState } from '../../core/engine.js'
import { emit, EVT } from '../../core/events.js'
import { RECIPES, canCraft, startCraft, recipeById } from './crafting.js'
import { itemName, countItem } from './items.js'

addTab({
  id: 'crafting', title: '合成', parent: 'g8', order: 3,
  show: (s) => s.unlock.cardinal,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>合成</h2>'
      + '<div class="tab-hint">用探索、商店、采集点获得的材料合成溶液与装备。同一时间只能进行一项合成，'
      + '合成按秒计时（离线也会完成）。</div>')
    const jobInfo = el('div', 'kv', '')
    root.appendChild(jobInfo)

    const grid = el('div', 'buy-grid')
    grid.style.setProperty('--cols', '3')
    const refs = RECIPES.map((r) => {
      const card = el('div', 'buy-card')
      const title = el('div', 'buy-title', `${r.name} <span class="buy-lvl">${r.time} 秒</span>`)
      const desc = el('div', 'buy-desc', '')
      const btn = el('button', 'buy-cost', '合成')
      btn.addEventListener('click', () => {
        const s = getState()
        const res = startCraft(s, r.id)
        emit(EVT.TOAST, { text: res.msg, cls: res.ok ? 'ms' : '' })
      })
      card.append(title, desc, btn)
      grid.appendChild(card)
      return { r, card, desc, btn }
    })
    root.appendChild(grid)

    return function update(s) {
      const job = s.card.craft
      if (job && job.remain > 0) {
        const r = recipeById(job.id)
        jobInfo.innerHTML = `正在合成：<b>${r ? r.name : job.id}</b> ｜ 剩余 <b>${Math.max(0, job.remain).toFixed(1)}</b> 秒`
      } else {
        jobInfo.innerHTML = '合成队列空闲。'
      }
      const busy = job && job.remain > 0
      for (const { r, card, desc, btn } of refs) {
        const unlocked = r.unlocked(s)
        if (!unlocked) {
          desc.innerHTML = `<span style="color:var(--dim)">达到基数等级 ${r.level} 解锁</span>`
          card.classList.remove('afford')
          card.classList.add('locked')
          btn.disabled = true
          btn.textContent = '未解锁'
          continue
        }
        const mats = r.materials.map((m) => {
          const have = countItem(s, m.id)
          const ok = have >= m.n
          return `<span style="color:${ok ? 'var(--green)' : 'var(--red)'}">${itemName(m.id)} ${have}/${m.n}</span>`
        }).join('、')
        desc.innerHTML = `材料：${mats}<br/>产物：${itemName(r.result.id)} ×${r.result.n}`
        const ok = !busy && canCraft(s, r)
        card.classList.toggle('afford', ok)
        card.classList.toggle('locked', !ok)
        btn.disabled = !ok
        btn.textContent = busy ? '合成中…' : '合成'
      }
    }
  }
})
