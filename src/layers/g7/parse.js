// proof/parse.js —— 第7层 · 解析子选项卡（7 个系统每 10 分钟轮换）
import { M, mmul, mpow, fmtM } from '../../core/metanum.js'
import { addProducer } from '../../core/engine.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { addOrdMult, addOrdExp, baseOf, ordV, peCumOrd } from '../../core/ordinal.js'
import { SYSTEMS, SYS_EFF, PE_NAME } from './core.js'

const ROTATE_MS = 10 * 60 * 1000

// 系统轮换（每 10 分钟）
addProducer((s) => {
  if (!s.unlock.proof) return
  if (!s.pe.parseAt) s.pe.parseAt = Date.now()
  const idx = Math.floor((Date.now() - s.pe.parseAt) / ROTATE_MS) % 7
  s.pe.parseIdx = idx
})

// ---- 解析效果 ----
addOrdMult((s) => {
  if (!s.unlock.proof) return M(1)
  let m = M(1)
  if (s.pe.parse[5] > 0) m = mmul(m, mpow(M('1e12'), s.pe.parse[5])) // Zω
  return m
})
addOrdExp((s) => {
  if (!s.unlock.proof) return 1
  return s.pe.parse[6] > 0 ? Math.pow(1.1, s.pe.parse[6]) : 1 // ZFC
})

addTab({
  id: 'proof', title: '解析', parent: 'g7', order: 0, show: (s) => s.unlock.proof,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>解析</h2><div class="tab-quote">人类对数字的探求绝非无所求的，每一步都使我们离绝对无穷更近。——鲁迪·拉克</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    root.appendChild(el('h3', '', '解析系统（每 10 分钟轮换）'))
    const grid = el('div', 'ch-grid')
    const refs = SYSTEMS.map((name, i) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">系统${i + 1}：${name}</div><div class="ch-record">${SYS_EFF[i]}</div>`
      grid.appendChild(card)
      return { i, card }
    })
    root.appendChild(grid)
    return (s) => {
      const b = baseOf(s)
      const total = s.pe.parse.reduce((a, x) => a + x, 0)
      info.innerHTML = `${PE_NAME}：<b>${fmtM(s.pe.energy)}</b> ｜ 生活质量水晶：<b>${s.pe.crystals}</b><br/>`
        + `本次证明论重置累计序数值：<b>${fmtM(peCumOrd(s))}</b><br/>`
        + `需求：序数 ε₀ = <b>${fmtM(ordV.epsilon0(b))}</b>（只能底数降到 4 后达到，当前底数 ${b}）｜ 累计解析成功 ${total} 次`
      for (const r of refs) {
        r.card.classList.toggle('active', r.i === s.pe.parseIdx)
        r.card.classList.toggle('done', s.pe.parse[r.i] >= 10)
        r.card.querySelector('.ch-record').innerHTML = `${SYS_EFF[r.i]}<br/>已成功 ${s.pe.parse[r.i]}/10 次${r.i === s.pe.parseIdx ? '（当前系统）' : ''}`
      }
    }
  }
})
