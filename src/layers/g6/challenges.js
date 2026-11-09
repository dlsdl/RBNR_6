// nonrec/challenges.js —— 第6层 · 非递归挑战子选项卡（NRC1 解锁）
import { M, mpow, mmul, fmtM } from '../../core/metanum.js'
import { addProducer, getState } from '../../core/engine.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'
import { baseOf, addOrdMult } from '../../core/ordinal.js'
import { unlockNt5 } from '../research/nt5.js'

const CH_TARGETS = ['ω^ω²', 'ω^(ω²×2)', 'ω^ω³', 'ω^(ω³×2)', 'ω^ω^ω']

function chTargetVal(s, i) {
  const b = baseOf(s)
  switch (i) {
    case 0: return mpow(M(b), mpow(M(b), 2))
    case 1: return mpow(M(b), mmul(mpow(M(b), 2), 2))
    case 2: return mpow(M(b), mpow(M(b), 3))
    case 3: return mpow(M(b), mmul(mpow(M(b), 3), 2))
    default: return mpow(M(b), mpow(M(b), M(b)))
  }
}

const NRC_DESC = [
  '突变：稀释等级被锁定在 [10, 1+完成次数, 10, 10, 10, 9, 1, 0, 0]。',
  '能量折叠：九头蛇能量获取公式中的指数上限锁定在 log₁₀(非递归能量+10)/1000，获取数量上限锁定在 (非递归能量+1)。',
  '强化稀释：溶剂1的底数变成 20，溶剂3的时间除以 5。',
  '反转研究：始终拥有前 3 行非递归研究且效果反转。',
  '对数运算：九头蛇溶液获取公式变成 log₁₀(原来的公式+10)。',
  '极端束缚：不能获取九头蛇溶液。完成 1 次后解锁数论研究5：良序性。'
]

function enterNrc(s, i) {
  if (!s.unlock.nonrec) return
  s.ne.chActive = i
  emit(EVT.TOAST, { text: `进入非递归挑战${i}。达到目标序数值即完成 1 次（每完成 1 次序数值/九头蛇能量/非递归能量获取 ×2）。` })
}

// 挑战完成判定（序数值达到目标）
addProducer((s) => {
  if (!s.ne.chActive) return
  const i = s.ne.chActive - 1
  if (s.ne.ch[i] >= 5) return
  if (s.ord.value.gte(chTargetVal(s, i))) {
    s.ne.ch[i]++
    emit(EVT.TOAST, { text: `非递归挑战${i + 1} 完成第 ${s.ne.ch[i]} 次！获取 ×2。`, cls: 'ms' })
    if (i === 5 && s.ne.ch[5] >= 1) unlockNt5(s) // 完成 1 次挑战6 解锁数论研究5
    if (s.ne.ch[i] >= 5) s.ne.chActive = null
  }
})

// 挑战完成奖励：获取 ×2
addOrdMult((s) => {
  if (!s.unlock.nonrec) return M(1)
  const total = s.ne.ch.reduce((a, b) => a + b, 0)
  return total > 0 ? mpow(M(2), total) : M(1)
})

// 非递归 · 挑战（购买研究树 NRC1 后解锁）
addTab({
  id: 'nonrec-ch', title: '非递归挑战', parent: 'g6', order: 3,
  show: (s) => s.unlock.nonrec && !!s.ne.tree['NRC1'],
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>非递归挑战</h2><div class="tab-quote">新的理念，等于新的世界。——《逐光:启航》</div>')
    const info = el('div', 'kv', '')
    root.appendChild(info)
    const chGrid = el('div', 'ch-grid')
    const chRefs = [1, 2, 3, 4, 5, 6].map((i) => {
      const card = el('div', 'ch-card')
      const title = el('div', 'buy-title', `非递归挑战${i}`)
      const desc = el('div', 'ch-record', '')
      const rec = el('div', 'ch-record', '')
      const btn = el('button', 'btn', '进入挑战')
      btn.addEventListener('click', () => enterNrc(getState(), i))
      card.append(title, desc, rec, btn)
      chGrid.appendChild(card)
      return { i, card, desc, rec, btn }
    })
    root.appendChild(chGrid)
    return (s) => {
      info.innerHTML = `非递归重置次数：<b>${s.ne.resets}</b> ｜ 当前挑战：<b>${s.ne.chActive ? s.ne.chActive : '无'}</b>`
      for (const r of chRefs) {
        const unlockId = ['NRC1', 'NRC2', 'NRC3', 'NRC4', 'NRC5', 'NRC6'][r.i - 1]
        const unlocked = !!s.ne.tree[unlockId]
        r.card.style.display = unlocked ? '' : 'none'
        if (!unlocked) continue
        const done = s.ne.ch[r.i - 1]
        r.desc.innerHTML = NRC_DESC[r.i - 1]
        r.rec.textContent = `完成 ${done}/5 ｜ 目标序数值：${fmtM(chTargetVal(s, r.i - 1))}（${CH_TARGETS[r.i - 1]}）`
        r.btn.disabled = done >= 5
        r.btn.textContent = done >= 5 ? '已完成' : `进入（第 ${done + 1} 次）`
      }
    }
  }
})
