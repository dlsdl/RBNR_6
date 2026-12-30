// help.js —— 杂项子选项卡：帮助（每个游戏层级一页，可翻页）
import { el, setText } from './dom.js'
import { addTab } from './tabs.js'

const PAGES = [
  {
    title: '第0层 · 后继：众里寻数',
    lines: [
      '初始数值为 1，购买后继升级开始自动生成数值。',
      'U0-1 每秒生成 1 数值；U0-2 / U0-3 提升生成倍率与购买上限。',
      '攒到 1000 数值购买 U0-4，解锁第1层加法。',
      '本游戏没有手动点击产出，所有资源都会自动增长。'
    ]
  },
  {
    title: '第1层 · 加法：嗜数成癖',
    lines: [
      '加法重置把本次重置内累计的数值转化为加法能量（floor(x/1000)），并重置第0层。',
      '首次加法重置解锁加法升级：提升数值生成、保留部分升级、把后继升级为加法运算。',
      'U1-4 解锁苹果：组成加法等式可以增强加法运算的效果。',
      'U1-8（1e9 加法能量）解锁第2层乘法。'
    ]
  },
  {
    title: '第2层 · 乘法：知难而上',
    lines: [
      '乘法重置把本次重置内累计的加法能量转化为乘法能量，并重置第0~1层。',
      '乘法升级强化各层产出、提供自动购买，并解锁质因数。',
      '质因数：8 个素数各可无限购买，其倍率随时间成长并提升数值获取。',
      'U2-8 解锁乘法挑战（完成挑战获得永久增益）；U2-12 解锁第3层指数。'
    ]
  },
  {
    title: '第3层 · 指数：步履维艰',
    lines: [
      '指数重置把本次重置内累计的乘法能量转化为指数能量与生活质量点，并重置第0~2层和数论研究1。',
      '指数升级强化各层产出，并解锁棋盘、对数运算与对数膨胀等系统。',
      '生活质量（QoL）升级提供自动化与升级保留效果。',
      'U3-16 解锁奇点生成器，通向第4层序数。'
    ]
  },
  {
    title: '第4层 · 序数：超越无限',
    lines: [
      '启动奇点生成器并首次到达无限后，进入序数层。',
      '循环选项卡包含果报、奇点能量、序数表示、升级天与打破无限。',
      '序数到达 ω^ω 后可进行九头蛇重置，进入第5层。',
      '升级天提供永久加成；打破无限后第0~3层与数论研究1~2 冻结。'
    ]
  },
  {
    title: '第5层 · 九头蛇：力破万法',
    lines: [
      '九头蛇重置把本次重置累计获得的序数值转化为九头蛇能量，并重置第4层（循环除外）与数论研究3。',
      '九头蛇引擎有四段重置：转生 → 飞升 → 超越 → 轮回，各自提供乘数或指数。',
      '九头蛇升级解锁自动化与更强的序数值增速。',
      '砍蛇游戏与稀释提供额外资源；序数到达 ω^ω^ω 后可进行非递归重置。'
    ]
  },
  {
    title: '第6层 · 非递归：长路无间',
    lines: [
      '非递归重置把本次重置累计获得的序数值转化为非递归能量，并重置第4~5层（循环除外）与数论研究3~4。',
      '非递归里程碑随重置次数解锁自动化、升级保留与稀释。',
      '非递归升级与研究树长期提升产出（NRT1~3 产出非递归理论）。',
      '非递归挑战共 6 个；序数达到 ε₀ 后可进入第7层证明论。'
    ]
  },
  {
    title: '第7层 · 证明论：渺无人踪',
    lines: [
      '证明论重置把本次重置累计获得的序数值转化为证明论能量，并重置第4~6层（循环除外）与数论研究3~4。',
      '解析：7 个系统轮流开启，每次非递归重置尝试解析，成功提供永久增益。',
      '证明论里程碑与生活质量水晶升级提供长期强化。',
      '解锁果报（序数-循环选项卡）：重置第4~7层，并依次解锁新内容。'
    ]
  }
]

function mount(root) {
  root.appendChild(el('h2', '', '帮助'))
  root.appendChild(el('div', 'tab-quote', '按层级翻阅玩法说明。'))

  const nav = el('div', 'help-nav')
  const prev = el('button', 'btn', '上一页')
  const indicator = el('div', 'help-indicator', '')
  const next = el('button', 'btn', '下一页')
  nav.append(prev, indicator, next)
  root.appendChild(nav)

  const page = el('div', 'help-page')
  root.appendChild(page)

  let idx = 0
  function render() {
    const p = PAGES[idx]
    page.innerHTML = `<h3>${p.title}</h3><ul>${p.lines.map((l) => `<li>${l}</li>`).join('')}</ul>`
    setText(indicator, `第 ${idx + 1} / ${PAGES.length} 页`)
    prev.disabled = idx === 0
    next.disabled = idx === PAGES.length - 1
  }
  prev.addEventListener('click', () => { if (idx > 0) { idx--; render() } })
  next.addEventListener('click', () => { if (idx < PAGES.length - 1) { idx++; render() } })
  render()
}

addTab({ id: 'help', title: '帮助', parent: 'misc', order: 5, mount })
