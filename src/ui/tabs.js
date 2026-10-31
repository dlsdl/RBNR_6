// tabs.js —— 选项卡注册表（侧边栏树）
// t = { id, title, parent, order, show(s)->bool, mount(root,s)->update(s,d) }
import { el, clear, show } from './dom.js'
import { getState, onTickUI } from '../core/engine.js'

const tabs = new Map()
let sidebarEl = null
let mainEl = null
const mounted = new Map() // id -> {root, update}

export function addTab(t) {
  tabs.set(t.id, t)
  rebuildNav()
  return t
}

export function getTab(id) { return tabs.get(id) }

// 循环选项卡的“隐藏 0~3 层”开关：隐藏第0~3层的组与子选项卡
function hiddenByToggle(s, t) {
  if (!s.meta.settings.hide03 || !t) return false
  const ln = layerOf(t.parent ? tabs.get(t.parent) : t)
  return ln !== null && ln <= 3
}

function isTabVisible(s, t) {
  if (!t) return false
  if (t.show && !t.show(s)) return false
  return !hiddenByToggle(s, t)
}

function visibleTabs(s) {
  return [...tabs.values()].filter((t) => isTabVisible(s, t))
}

export function switchTab(id) {
  const s = getState()
  const t = tabs.get(id)
  if (!isTabVisible(s, t)) return
  s.meta.activeTab = id
  // 隐藏全部已挂载面板
  for (const [tid, m] of mounted) m.root.classList.toggle('active', tid === id)
  // 懒挂载
  if (!mounted.has(id)) {
    const root = el('div', 'tab-panel')
    root.dataset.tab = id
    const ln = layerOf(t.parent ? tabs.get(t.parent) : t)
    if (ln !== null) root.dataset.layer = String(ln)
    const update = t.mount(root, s)
    mounted.set(id, { root, update: update || (() => {}) })
    mainEl.appendChild(root)
  }
  mounted.get(id).root.classList.add('active')
  refreshNav()
}

// 选项卡所属层级：组 id 形如 g0~g7；子选项卡继承父组
function layerOf(t) {
  if (!t) return null
  const m = /^g(\d)$/.exec(t.id || '')
  return m ? Number(m[1]) : null
}

function refreshNav() {
  const s = getState()
  const active = s.meta.activeTab
  for (const link of document.querySelectorAll('[data-tablink]')) {
    // 组标题（data-group）不随子选项卡高亮
    const isActive = link.dataset.tablink === active && !link.dataset.group
    link.classList.toggle('active', isActive)
  }
}

function rebuildNav() {
  if (!sidebarEl) return
  const s = getState()
  clear(sidebarEl)
  const vis = visibleTabs(s)
  // 侧边栏：顶级项 + 分隔线 + 子项（对齐策划案布局）
  const tops = vis.filter((t) => !t.parent).sort((a, b) => a.order - b.order)
  for (const t of tops) {
    const kids = vis.filter((k) => k.parent === t.id).sort((a, b) => a.order - b.order)
    // 有子项的组标题点击 → 进入第一个子项；无子项 → 进入自己
    const target = kids.length ? kids[0].id : t.id
    const link = makeLink(kids.length ? { ...t, id: `__group_${t.id}`, target } : t,
      kids.length ? 'nav-item nav-top' : 'nav-item nav-top nav-top-solo')
    // 组标题仅作跳转入口：子选项卡激活时组标题不高亮（独立顶级页如数论研究除外）
    if (kids.length) link.dataset.group = '1'
    const ln = layerOf(t)
    if (ln !== null) link.classList.add(`nav-l${ln}`)
    sidebarEl.appendChild(link)
    sidebarEl.appendChild(el('div', 'nav-sep'))
    for (const k of kids) {
      const kl = makeLink(k, 'nav-item nav-sub')
      const kn = layerOf(t)
      if (kn !== null) kl.classList.add(`nav-l${kn}`)
      sidebarEl.appendChild(kl)
    }
  }
  refreshNav()
}

function makeLink(t, cls) {
  const a = el('a', cls, t.title)
  a.href = 'javascript:void(0)'
  a.dataset.tablink = t.target || t.id
  a.addEventListener('click', () => switchTab(t.target || t.id))
  return a
}

export function mountShell(sidebar, main) {
  sidebarEl = sidebar
  mainEl = main
  rebuildNav()
  // 每帧刷新可见性（解锁后出现新选项卡）并更新当前面板
  onTickUI((s, d) => {
    const vis = visibleTabs(s)
    // 期望存在的 data-tablink 集合：有子项的组→首个子项；无子项顶级→自己；其余→自己
    const expected = new Set()
    for (const t of vis) {
      if (t.parent) continue
      const kids = vis.filter((k) => k.parent === t.id)
      expected.add(kids.length ? kids[0].id : t.id)
    }
    for (const t of vis) if (t.parent) expected.add(t.id)
    const actual = new Set([...document.querySelectorAll('[data-tablink]')].map((a) => a.dataset.tablink))
    let needRebuild = expected.size !== actual.size
    if (!needRebuild) for (const id of expected) if (!actual.has(id)) { needRebuild = true; break }
    if (needRebuild) rebuildNav()
    refreshNav()
    const activeT = tabs.get(s.meta.activeTab)
    const activeVisible = isTabVisible(s, activeT)
    const cur = mounted.get(s.meta.activeTab)
    if (cur && activeVisible) {
      try { cur.update(s, d) } catch (e) { console.error('[tab update]', s.meta.activeTab, e) }
    } else if (activeVisible) {
      switchTab(s.meta.activeTab)
    } else {
      const tops = vis.filter((t) => !t.parent).sort((a, b) => a.order - b.order)
      const first = tops.find((t) => vis.some((k) => k.parent === t.id)) || tops[0]
      const target = first ? (vis.find((k) => k.parent === first.id) || first).id : null
      if (target) switchTab(target)
    }
  })
}
