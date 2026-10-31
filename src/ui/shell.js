// shell.js —— 整体页面骨架
import { el } from './dom.js'
import { onTickUI, getState } from '../core/engine.js'
import { mountNews } from './newsbar.js'
import { mountResourceBar } from './resourcebar.js'
import { mountResetBtns } from './resetbtns.js'
import { mountShell as mountTabs, switchTab } from './tabs.js'
import { on, EVT } from '../core/events.js'

export function mountShell(root) {
  root.innerHTML = ''
  const game = el('div', 'game')

  const header = el('header', 'topbar')
  const title = el('div', 'game-title', '')
  title.innerHTML = '大数之路 <small>RBN · Road of Big Number</small>'
  const newsBox = el('div', 'news-box')
  header.append(title, newsBox)

  const body = el('div', 'body')
  const sidebar = el('nav', 'sidebar')
  const mainWrap = el('section', 'main-wrap')
  const resBar = el('div', 'res-bar-wrap')
  const main = el('div', 'main')
  // 重置按钮固定在主界面右上角（与主界面标题同行）
  const resetWrap = el('div', 'reset-wrap')
  main.appendChild(resetWrap)
  mainWrap.append(resBar, main)
  body.append(sidebar, mainWrap)

  const toasts = el('div', 'toasts')

  game.append(header, body, toasts)
  root.appendChild(game)

  mountNews(newsBox)
  mountResourceBar(resBar)
  mountResetBtns(resetWrap)
  mountTabs(sidebar, main)

  // toast 显示
  on(EVT.TOAST, (payload) => {
    if (!payload || !payload.text) return
    const t = el('div', `toast ${payload.cls || ''}`)
    t.textContent = payload.text
    toasts.appendChild(t)
    setTimeout(() => {
      t.classList.add('fade')
      setTimeout(() => t.remove(), 1000)
    }, 4000)
  })

  // 设置：模糊 / 反色
  onTickUI((s) => {
    game.classList.toggle('blur-mode', !!s.meta.settings.blur)
    game.classList.toggle('invert-mode', !!s.meta.settings.invert)
  })

  const s = getState()
  switchTab(s.meta.activeTab)
}
