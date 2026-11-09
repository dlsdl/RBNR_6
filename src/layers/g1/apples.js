// apples.js —— 苹果小游戏：组成 □+□=□（15 组等式，每组使加法指数 +0.03）
import { d } from '../../core/bignum.js'
import { registerMany, owned } from '../../core/registry.js'
import { addTab } from '../../ui/tabs.js'
import { mountBuyables } from '../../ui/purchasable.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'

const CARD_COST = { 3: 500, 4: 4000, 5: 64000, 6: 1e6 }

const CARD_DEFS = [3, 4, 5, 6].map((v) => ({
  id: `apple${v}`,
  title: `${v} 个苹果`,
  desc: `花费加法能量获得“${v} 个苹果”卡片（卡片可重复使用）。`,
  curr: () => 'ae',
  cost: () => d(CARD_COST[v]),
  max: () => 1,
  unlocked: (s) => owned(s, 'U1-4') > 0,
  onBuy: (s) => {
    if (!s.apples.cards.includes(v)) {
      s.apples.cards.push(v)
      s.apples.cards.sort((a, b) => a - b)
    }
    activateApples(s)
  }
}))
registerMany(CARD_DEFS)

// 已组成的加法运算永久保留；重置只让“生效数量”归零
export function resetApples(s) {
  s.apples.cards = [1, 2]
  s.apples.active = 0
  for (const v of [3, 4, 5, 6]) s.up[`apple${v}`] = 0
}

// 已组成等式中，两个操作数都有对应卡片的才能生效
function eligibleCount(s) {
  const cards = new Set(s.apples.cards)
  let n = 0
  for (const k of Object.keys(s.apples.done)) {
    const [a, b] = k.split(',').map(Number)
    if (cards.has(a) && cards.has(b)) n++
  }
  return n
}

// 获得 U1-4 或购买苹果卡片后，让已有卡片对应的所有已组成等式生效
export function activateApples(s) {
  s.apples.active = eligibleCount(s)
}

addTab({
  id: 'apples', title: '苹果', parent: 'g1', order: 1,
  show: (s) => owned(s, 'U1-4') > 0,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>苹果</h2><div class="tab-quote">问小孩 3+4 是几，小孩说不知道，但是知道 3+4=4+3，因为整数与整数加法构成了阿贝尔群——著名的法国数学笑话</div>')

    // 等式组装区（点击框选中/清空，再点卡片放入，交互逻辑见下方）
    const eqWrap = el('div', 'apple-eq')
    const slots = [0, 1, 2].map((i) => {
      const slot = el('button', 'apple-slot', '□')
      eqWrap.appendChild(slot)
      if (i === 0) eqWrap.appendChild(el('span', 'apple-op', '+'))
      if (i === 1) eqWrap.appendChild(el('span', 'apple-op', '='))
      return slot
    })
    const fill = [null, null, null]
    let selected = 0 // 当前选中的框（点击卡片会放入此框）
    function renderSlots() {
      slots.forEach((slot, i) => {
        slot.textContent = fill[i] === null ? '□' : String(fill[i])
        slot.classList.toggle('selected', i === selected)
      })
    }

    const cardBar = el('div', 'apple-cards')
    const progress = el('div', 'apple-progress', '')
    const doneList = el('div', 'apple-done', '')
    const submit = el('button', 'btn', '组成加法运算')
    const clear = el('button', 'btn', '清空')

    // 点击框：选中；再次点击已填入的框则清空该框
    slots.forEach((slot, i) => slot.addEventListener('click', () => {
      selected = i
      if (fill[i] !== null) fill[i] = null
      renderSlots()
    }))
    // 点击卡片：放入当前选中的框，然后自动选中下一个空框
    function clickCard(v) {
      fill[selected] = v
      renderSlots()
      const nextEmpty = fill.findIndex((x) => x === null)
      if (nextEmpty >= 0) { selected = nextEmpty; renderSlots() }
    }
    function refreshDone(s) {
      const keys = Object.keys(s.apples.done).sort()
      const cards = new Set(s.apples.cards)
      progress.textContent = `已组成 ${keys.length} / 15 个加法运算（永久保留）｜ 当前生效 ${s.apples.active || 0} 个（每个使加法指数 +0.03）`
      doneList.innerHTML = keys
        .map((k) => {
          const [a, b] = k.split(',')
          const on = cards.has(+a) && cards.has(+b)
          return `<span class="apple-chip${on ? '' : ' off'}">${a}+${b}=${+a + +b}</span>`
        })
        .join('')
    }
    submit.addEventListener('click', () => {
      const s = stateLazy()
      if (fill.some((x) => x === null)) return
      const [a, b, c] = fill
      if (a + b !== c) {
        eqWrap.classList.add('bad')
        setTimeout(() => eqWrap.classList.remove('bad'), 400)
        return
      }
      const key = `${a},${b}`
      if (s.apples.done[key]) return
      s.apples.done[key] = 1
      s.apples.active = eligibleCount(s)
      fill[0] = fill[1] = fill[2] = null
      renderSlots()
      refreshDone(s)
      emit(EVT.TOAST, { text: `组成：${a}+${b}=${c}` })
    })
    clear.addEventListener('click', () => { fill.fill(null); renderSlots() })

    root.appendChild(el('div', 'panel-section', '<b>先点击一个方框选中它，再点击苹果卡片放入（卡片可重复使用），组成正确的加法公式：</b>'))
    renderSlots()
    root.appendChild(eqWrap)
    root.appendChild(cardBar)
    root.appendChild(el('div', 'apple-actions', ''))
    root.querySelector('.apple-actions').append(submit, clear)
    root.appendChild(progress)
    root.appendChild(doneList)
    root.appendChild(el('h3', '', '购买苹果卡片'))
    const buyUpdate = mountBuyables(root, CARD_DEFS, { cols: 4 })

    let lastCardsSig = ''
    return function update(s, der) {
      // 卡片按钮仅在卡片集合变化时重建（每帧 innerHTML 重建会吞掉 click）
      const sig = s.apples.cards.join(',')
      if (sig !== lastCardsSig) {
        lastCardsSig = sig
        cardBar.innerHTML = ''
        for (const v of s.apples.cards) {
          const b = el('button', 'apple-card', `${v}`)
          b.title = `${v} 个苹果`
          b.addEventListener('click', () => clickCard(v))
          cardBar.appendChild(b)
        }
      }
      refreshDone(s)
      buyUpdate(s, der)
    }
  }
})

// 延迟取 state（mount 闭包里用）
import { getState as stateLazy } from '../../core/engine.js'
