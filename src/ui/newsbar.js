// newsbar.js —— 滚动新闻栏（白字黑底，单条文字从右向左连续滚过；整条滚完再换下一条）
import { el, show } from './dom.js'
import { onTickUI, getState } from '../core/engine.js'
import { NEWS_DATA } from '../data/news.js'

export function mountNews(container) {
  const wrap = el('div', 'news-wrap')
  const text = el('span', 'news-text', '') // 始终只有一条
  wrap.appendChild(text)
  container.appendChild(wrap)

  let current = null
  let anim = null

  function available(s) {
    return NEWS_DATA.filter((n) => !n.unlocked || n.unlocked(s))
  }
  function pick(s) {
    const pool = available(s)
    if (!pool.length) return null
    let n = pool[Math.floor(Math.random() * pool.length)]
    if (pool.length > 1) {
      let guard = 0
      while (n === current && guard++ < 10) n = pool[Math.floor(Math.random() * pool.length)]
    }
    return n
  }

  // 一条新闻从容器右缘进入、完整滚到左缘外；结束瞬间（屏幕已空）换下一条
  function playNext() {
    const s = getState()
    if (!s || !s.meta.news.enabled) return
    current = pick(s)
    if (!current) return
    text.innerHTML = current.text
    requestAnimationFrame(() => {
      const cw = wrap.clientWidth
      const w = text.offsetWidth
      if (anim) anim.cancel()
      anim = text.animate(
        [
          { transform: `translateX(${cw}px)` },
          { transform: `translateX(${-w}px)` }
        ],
        { duration: Math.max(6000, (cw + w) * 18), iterations: 1, easing: 'linear' }
      )
      anim.onfinish = () => playNext()
    })
  }

  onTickUI((s) => {
    if (!s.meta.news.enabled) { show(wrap, false); return }
    show(wrap, true)
    if (!anim || anim.playState === 'finished') playNext()
  })
  window.addEventListener('resize', () => { if (current) playNext() })

  playNext()
}
