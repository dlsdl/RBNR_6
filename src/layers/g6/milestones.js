// nonrec/milestones.js —— 第6层 · 非递归里程碑子选项卡
import { fmtM } from '../../core/metanum.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { baseOf, ordV, neCumOrd } from '../../core/ordinal.js'
import { M6, NE_NAME } from './core.js'

addTab({
  id: 'nonrec-ms', title: '非递归里程碑', parent: 'g6', order: 0, show: (s) => s.unlock.nonrec,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>非递归里程碑</h2><div class="tab-quote">新的理念，等于新的世界。——《逐光:启航》</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    const msGrid = el('div', 'ch-grid')
    const msRefs = M6.map(([id, req, eff]) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${id} · 非递归重置 ${req} 次</div><div class="ch-record">${eff}</div>`
      msGrid.appendChild(card)
      return { id, req, card }
    })
    root.appendChild(msGrid)
    return (s) => {
      const b = baseOf(s)
      info.innerHTML = `${NE_NAME(s)}：<b>${fmtM(s.ne.energy)}</b> ｜ 非递归重置次数：<b>${s.ne.resets}</b><br/>`
        + `非递归理论：<b>${fmtM(s.ne.theo)}</b> ｜ 本次非递归重置累计序数值：<b>${fmtM(neCumOrd(s))}</b><br/>`
        + `需求：序数 ω^ω^ω = <b>${fmtM(ordV.omegaOmegaOmega(b))}</b>（底数 ${b}）`
      for (const r of msRefs) r.card.classList.toggle('done', s.ne.resets >= r.req)
    }
  }
})
