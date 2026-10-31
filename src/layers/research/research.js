// research/research.js —— 数论研究选项卡（[-] (n/9) [+] 翻页）
import { el, setText, clear } from '../../ui/dom.js'
import { addTab } from '../../ui/tabs.js'
import { getState } from '../../core/engine.js'
import { getPage } from './pages.js'

const TOTAL_PAGES = 9

const LOCKED_TEXT = {
  1: '到达 1.157e77 数值后永久解锁「研究1 · 欧拉函数」',
  2: '到达 2.004e19728 数值后永久解锁「研究2 · 有理逼近」'
}

function mount(root) {
  const s = getState()
  const pager = el('div', 'nt-pager')
  const minus = el('button', 'btn mini', '-')
  const label = el('span', 'nt-label', '')
  const plus = el('button', 'btn mini', '+')
  pager.append(minus, label, plus)
  const quote = el('div', 'tab-quote', '在数论中，往往小学生都能理解的问题才是最困难的。——大老李')
  const content = el('div', 'nt-content')
  root.append(pager, quote, content)

  let currentPage = null
  let currentUpdate = null

  function render() {
    const p = s.meta.ntPage
    setText(label, `数论研究(${p}/${TOTAL_PAGES})`)
    clear(content)
    currentPage = p
    currentUpdate = null
    const page = getPage(p)
    if (page && page.show(s)) {
      currentUpdate = page.mount(content, s) || null
    } else {
      content.appendChild(el('div', 'nt-locked', LOCKED_TEXT[p] || `研究${p}：尚未开放`))
    }
  }

  minus.addEventListener('click', () => {
    if (s.meta.ntPage > 1) { s.meta.ntPage--; render() }
  })
  plus.addEventListener('click', () => {
    if (s.meta.ntPage < TOTAL_PAGES) {
      s.meta.ntPage++
      if (s.meta.ntPage === 9 && !s.unlock.nt1) s.stats.ntPeek9 = true
      render()
    }
  })

  render()
  return function update(s, d) {
    // 若在本面板外解锁/上锁了当前页，重建内容
    const page = getPage(currentPage)
    const shouldShow = page && page.show(s)
    if ((shouldShow && !currentUpdate) || (!shouldShow && currentUpdate)) render()
    if (currentUpdate) currentUpdate(s, d)
  }
}

addTab({ id: 'research', title: '数论研究', order: 0, mount })
