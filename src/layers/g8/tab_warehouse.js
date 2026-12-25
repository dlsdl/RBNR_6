// g8/tab_warehouse.js —— 第8层 · 基数：仓库与装备（背包 50 格 / 装备栏 12 格 / 物品详情与操作）
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState } from '../../core/engine.js'
import { emit, EVT } from '../../core/events.js'
import {
  ITEMS, QUALITY_COLORS, INV_SIZE, EQUIP_SIZE,
  itemDescLines, equipItem, unequipItem, useItem, sellItem, countItem
} from './items.js'

export function toastResult(r) {
  if (!r) return
  emit(EVT.TOAST, { text: r.msg || '', cls: r.ok ? 'ms' : '' })
}

addTab({
  id: 'warehouse', title: '仓库', parent: 'g8', order: 2,
  show: (s) => s.unlock.cardinal,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>仓库与装备</h2>'
      + '<div class="tab-hint">探索、商店、合成、采集获得的物品都会进入背包。装备可穿戴到 12 个装备栏中；'
      + '红色/橙色/蓝色溶液提升生命/攻击/防御，绿色溶液提升基数能量产能，基数溶液直接补充基数能量。</div>')

    const info = el('div', 'kv', '')
    root.appendChild(info)

    // 物品详情面板
    const detail = el('div', 'buy-card')
    detail.style.display = 'none'
    const detailBody = el('div', 'buy-desc', '')
    const rows = el('div', 'buy-row')
    const equipBtn = el('button', 'btn', '装备')
    const unequipBtn = el('button', 'btn', '卸下')
    const useBtn = el('button', 'btn', '使用')
    const sellBtn = el('button', 'btn', '出售 1')
    const sellAllBtn = el('button', 'btn', '出售全部')
    rows.append(equipBtn, unequipBtn, useBtn, sellBtn, sellAllBtn)
    detail.append(detailBody, rows)
    root.appendChild(detail)

    root.appendChild(el('h3', '', '装备栏（12 格）'))
    const eqGrid = el('div', 'eq-grid')
    const eqBtns = []
    for (let i = 0; i < EQUIP_SIZE; i++) {
      const b = el('button', 'inv-slot empty', '')
      b.addEventListener('click', () => { select({ kind: 'eq', idx: i }) })
      eqGrid.appendChild(b)
      eqBtns.push(b)
    }
    root.appendChild(eqGrid)

    root.appendChild(el('h3', '', '背包（50 格）'))
    const invGrid = el('div', 'inv-grid')
    const invBtns = []
    for (let i = 0; i < INV_SIZE; i++) {
      const b = el('button', 'inv-slot empty', '')
      b.addEventListener('click', () => { select({ kind: 'inv', idx: i }) })
      invGrid.appendChild(b)
      invBtns.push(b)
    }
    root.appendChild(invGrid)

    const usedInfo = el('div', 'kv', '')
    root.appendChild(usedInfo)

    let sel = null
    function select(next) {
      const s = getState()
      const slot = next.kind === 'inv' ? s.card.inv[next.idx] : s.card.equip[next.idx]
      sel = slot ? next : null
      renderDetail(s)
    }

    equipBtn.addEventListener('click', () => {
      if (!sel || sel.kind !== 'inv') return
      const s = getState()
      const r = equipItem(s, sel.idx)
      toastResult(r)
      if (r.ok) sel = null
      renderDetail(s)
    })
    unequipBtn.addEventListener('click', () => {
      if (!sel || sel.kind !== 'eq') return
      const s = getState()
      const r = unequipItem(s, sel.idx)
      toastResult(r)
      if (r.ok) sel = null
      renderDetail(s)
    })
    useBtn.addEventListener('click', () => {
      if (!sel || sel.kind !== 'inv') return
      const s = getState()
      const r = useItem(s, sel.idx)
      toastResult(r)
      if (!s.card.inv[sel.idx]) sel = null
      renderDetail(s)
    })
    sellBtn.addEventListener('click', () => {
      if (!sel || sel.kind !== 'inv') return
      const s = getState()
      const r = sellItem(s, sel.idx, 1)
      toastResult(r)
      if (!s.card.inv[sel.idx]) sel = null
      renderDetail(s)
    })
    sellAllBtn.addEventListener('click', () => {
      if (!sel || sel.kind !== 'inv') return
      const s = getState()
      const slot = s.card.inv[sel.idx]
      if (!slot) return
      const r = sellItem(s, sel.idx, slot.count)
      toastResult(r)
      sel = null
      renderDetail(s)
    })

    function renderDetail(s) {
      if (!sel) { detail.style.display = 'none'; return }
      const slot = sel.kind === 'inv' ? s.card.inv[sel.idx] : s.card.equip[sel.idx]
      if (!slot) { sel = null; detail.style.display = 'none'; return }
      const def = ITEMS[slot.id]
      if (!def) { sel = null; detail.style.display = 'none'; return }
      detail.style.display = ''
      const title = `<b style="color:${QUALITY_COLORS[def.quality] || ''}">${def.name}</b>`
      const lines = []
      lines.push(`${title} ｜ ${def.category}${slot.count > 1 ? ` ｜ 数量 ×${slot.count}` : ''}`)
      for (const n of def.notes || []) lines.push(`<span style="color:var(--dim)">${n}</span>`)
      for (const dline of itemDescLines(def, slot)) lines.push(dline)
      if (def.consumable && def.useCap) {
        lines.push(`已服用：${s.card.used[slot.id] || 0}/${def.useCap}`)
      }
      detailBody.innerHTML = lines.join('<br/>')
      const invSpace = s.card.inv.some((x) => x === null)
      const eqSpace = s.card.equip.some((x) => x === null)
      equipBtn.style.display = sel.kind === 'inv' && def.equipable ? '' : 'none'
      equipBtn.disabled = !eqSpace
      unequipBtn.style.display = sel.kind === 'eq' ? '' : 'none'
      unequipBtn.disabled = !invSpace
      useBtn.style.display = sel.kind === 'inv' && def.consumable ? '' : 'none'
      if (def.consumable && def.useCap) {
        useBtn.disabled = (s.card.used[slot.id] || 0) >= def.useCap
        useBtn.textContent = `使用（${s.card.used[slot.id] || 0}/${def.useCap}）`
      } else {
        useBtn.disabled = false
        useBtn.textContent = '使用'
      }
      const sellable = sel.kind === 'inv' && def.sellable !== false
      sellBtn.style.display = sellable ? '' : 'none'
      sellAllBtn.style.display = sellable && slot.count > 1 ? '' : 'none'
      if (sellable) {
        sellBtn.textContent = `出售 1（${def.sellPrice || 1} 共联晶体）`
        sellAllBtn.textContent = `出售全部（${(def.sellPrice || 1) * slot.count} 共联晶体）`
      }
    }

    function renderSlot(btn, slot, selected) {
      btn.classList.toggle('empty', !slot)
      btn.classList.toggle('sel', !!selected)
      if (!slot) { btn.textContent = ''; btn.title = ''; return }
      const def = ITEMS[slot.id]
      const label = def ? def.name : slot.id
      const txt = slot.count > 1 ? `${label}×${slot.count}` : label
      if (btn.textContent !== txt) btn.textContent = txt
      btn.title = label
      btn.style.color = def && def.quality !== undefined ? QUALITY_COLORS[def.quality] : ''
    }

    return function update(s) {
      const invUsed = s.card.inv.filter((x) => x !== null).length
      const eqUsed = s.card.equip.filter((x) => x !== null).length
      info.innerHTML = `共联晶体：<b>${countItem(s, 'linkedCrystal')}</b> ｜ 背包：<b>${invUsed}/${INV_SIZE}</b> ｜ 装备：<b>${eqUsed}/${EQUIP_SIZE}</b>`
      for (let i = 0; i < INV_SIZE; i++) {
        renderSlot(invBtns[i], s.card.inv[i], sel && sel.kind === 'inv' && sel.idx === i)
      }
      for (let i = 0; i < EQUIP_SIZE; i++) {
        renderSlot(eqBtns[i], s.card.equip[i], sel && sel.kind === 'eq' && sel.idx === i)
      }
      const parts = []
      for (const id of ['redSolutionT1', 'redSolutionT2', 'redSolutionT3', 'orangeSolutionT1', 'orangeSolutionT2', 'orangeSolutionT3',
        'blueSolutionT1', 'blueSolutionT2', 'blueSolutionT3', 'greenSolutionT1', 'greenSolutionT2', 'greenSolutionT3']) {
        const c = s.card.used[id] || 0
        if (c > 0) parts.push(`${ITEMS[id].name} ${c}/${ITEMS[id].useCap}`)
      }
      usedInfo.innerHTML = parts.length ? `已服用溶液：${parts.join(' ｜ ')}` : '尚未服用任何溶液。'
      renderDetail(s)
    }
  }
})
