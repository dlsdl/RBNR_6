// stats.js —— 选项卡：统计
import { el, setText } from './dom.js'
import { addTab } from './tabs.js'
import { fmt, fmtTime } from '../core/format.js'
import { fmtM } from '../core/metanum.js'
import { ACH_DATA } from '../data/achievements.js'

const QUOTE = '统计学家的工作，就是把数不清的东西数清楚。——无名氏'

function mount(root) {
  root.insertAdjacentHTML('beforeend',
    `<h2>统计</h2><div class="tab-quote">${QUOTE}</div>`)
  const grid = el('div', 'stats-grid')
  root.appendChild(grid)

  const rows = [
    { name: '游戏时间', get: (s) => fmtTime(s.meta.playtime) },
    { name: '存档次数', get: (s) => String(s.meta.saveCount) },
    { name: '成就', get: (s) => `${ACH_DATA.filter((a) => s.ach[a.id]).length} / ${ACH_DATA.length}` },
    { name: '加法重置', get: (s) => String(s.stats.reset.add) },
    { name: '乘法重置', get: (s) => String(s.stats.reset.mult) },
    { name: '指数重置', get: (s) => String(s.stats.reset.exp) },
    { name: '非递归重置', get: (s) => String(s.ne.resets) },
    { name: '果报次数', get: (s) => String(s.gb.count) },
    { name: '到达无限次数', get: (s) => String(s.ord.inf) },
    { name: '累计数值', get: (s) => fmt(s.res.total.number) },
    { name: '累计加法能量', get: (s) => fmt(s.res.total.ae) },
    { name: '累计乘法能量', get: (s) => fmt(s.res.total.me) },
    { name: '累计指数能量', get: (s) => fmt(s.res.total.ee) },
    { name: '累计观测数据', get: (s) => fmt(s.res.total.obs) },
    { name: '累计计算数据', get: (s) => fmt(s.res.total.comp) },
    { name: '累计九头蛇能量', get: (s) => fmtM(s.he.total), hidden: (s) => !s.unlock.hydra },
    { name: '累计砍蛇次数', get: (s) => fmtM(s.he.chopsTotal), hidden: (s) => !s.unlock.hydraGame },
    { name: '解析成功总次数', get: (s) => String(s.pe.parse.reduce((a, b) => a + b, 0)), hidden: (s) => !s.unlock.proof },
    { name: '研究5 引理证明', get: (s) => `${s.nt5.lem.filter(Boolean).length} / 5`, hidden: (s) => !s.unlock.nt5 }
  ]

  const cells = rows.map((r) => {
    const cell = el('div', 'stat-cell')
    const name = el('div', 'stat-name', r.name)
    const val = el('div', 'stat-val', '0')
    cell.append(name, val)
    grid.appendChild(cell)
    return { r, cell, val }
  })

  return function update(s) {
    for (const c of cells) {
      const vis = c.r.hidden ? !c.r.hidden(s) : true
      c.cell.style.display = vis ? '' : 'none'
      if (vis) setText(c.val, c.r.get(s))
    }
  }
}

addTab({ id: 'stats', title: '统计', parent: 'misc', order: 2, mount })
