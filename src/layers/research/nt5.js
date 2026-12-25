// research/nt5.js —— 研究5 · 良序性（第6~7层解锁：完成 1 次非递归挑战6）
// 推演能量：点击获得（NT5-B1 加成）、每秒自动点击（NT5-B2）、指数升级（B3/B4/U3）。
// 第2页：证明 prss 的良序性（引理1~5）——第1次果报的前置条件之一。
// 第3页：证明 BMS 的良序性（引理1~5）——第2次果报的前置条件之一。
// 第4~5页：iblp / FOS 的良序性（果报后内容，占位）。
import { M, MZERO, MONE, mpow, mmul, madd, msub, fmtM } from '../../core/metanum.js'
import { registerMany, owned, buy as ordBuy } from '../../core/ordbuy.js'
import { addProducer, addAutoBuyer, getState } from '../../core/engine.js'
import { getState as getS } from '../../core/engine.js'
import { addOrdMult, addOrdExp } from '../../core/ordinal.js'
import { registerPage } from './pages.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { el, setText } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { PRSS_PROOF, BMS_PROOF, IBLP_PROOF } from './nt5-proof.js'

const LEMMAS = [
  { id: 'L1', cost: '1e4', name: '引理1', reward: '推演能量获取 ×10。' },
  { id: 'L2', cost: '1e12', name: '引理2', reward: '九头蛇溶液加成推演能量获取。' },
  { id: 'L3', cost: '1e36', name: '引理3', reward: 'NT5-B3 和 NT5-B4 的 0.05 变成 0.1。' },
  { id: 'L4', cost: '1e108', name: '引理4', reward: '序数值获得速度 ^1.2。' },
  { id: 'L5', cost: '1e308', name: '引理5', reward: '推演能量获得速度 ^1.5。' }
]

// 第3页：BMS 的良序性（第2次果报前置）
const BMS_LEMMAS = [
  { cost: '1e2466', name: '引理1', reward: '压缩九头蛇能量获取 ×30000。' },
  { cost: '1e20000', name: '引理2', reward: 'Hydra模式 ψ 效果增加（p系列产量 ×2）。' },
  { cost: '1e150000', name: '引理3', reward: 'UNOCF 第五效果 ×30000。' },
  { cost: 'e1e6', name: '引理4', reward: 'NT5-B5 和 NT5-B6 的价格变为原来的 0.5 次方。' },
  { cost: 'e1e8', name: '引理5', reward: '大幅增加 BMS 维度速度（×1e6）。' }
]

// 第4页：iblp 的良序性（推演能量需求与奖励暂为占位）
const IBLP_LEMMAS = ['引理1', '引理2', '引理3', '引理4', '引理5']

// ---- 购买项（推演能量定价） ----
const DEFS = [
  { id: 'NT5-B1', title: 'NT5-B1', curr: () => 'ded', max: () => Infinity, desc: '点击获得的推演能量增加（等级^指数）。', geo: { base: () => M(1), rate: 2 }, unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-B2', title: 'NT5-B2', curr: () => 'ded', max: () => Infinity, desc: '每秒自动点击（等级^指数）次获得推演能量按钮。', geo: { base: () => M(1), rate: 3 }, unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-B3', title: 'NT5-B3', curr: () => 'ded', max: () => Infinity, desc: '每级使 NT5-B1 和 NT5-B2 的指数 +0.05（B5 提升增量，B6 降低价格）。', geo: { base: () => M(1), rate: (s) => Math.pow(1000, Math.pow(0.8, owned(s, 'NT5-B6')) || 1) }, unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-B4', title: 'NT5-B4', curr: () => 'ded', max: () => Infinity, desc: '每级使 NT5-U1 的指数 +0.05（B5 提升增量，B6 降低价格）。', geo: { base: () => M(1), rate: (s) => Math.pow(1e10, Math.pow(0.8, owned(s, 'NT5-B6')) || 1) }, unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-B5', title: 'NT5-B5', curr: () => 'ded', max: () => Infinity, desc: '每级使 NT5-B3 和 NT5-B4 的指数增加量 +0.01。（第1次果报解锁）', priceText: (s) => fmtM(bUpPrice('1e100', s)), price: (s) => bUpPrice('1e100', s), unlocked: (s) => s.unlock.nt5 && s.gb.count >= 1 },
  { id: 'NT5-B6', title: 'NT5-B6', curr: () => 'ded', max: () => Infinity, desc: '每级使 NT5-B3 和 NT5-B4 的价格 ^0.8。（第1次果报解锁）', priceText: (s) => fmtM(bUpPrice('1e1000', s)), price: (s) => bUpPrice('1e1000', s), unlocked: (s) => s.unlock.nt5 && s.gb.count >= 1 },
  { id: 'NT5-U1', title: 'NT5-U1', curr: () => 'ded', max: () => 1, desc: '非递归能量加成推演能量获取 ×log(非递归能量+10)^指数。', priceText: () => '5e6', price: () => M('5e6'), unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-U2', title: 'NT5-U2', curr: () => 'ded', max: () => 1, desc: '你可以同时购买 3 列非递归研究树的第 5-7 行。', priceText: () => '1e8', price: () => M('1e8'), unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-U3', title: 'NT5-U3', curr: () => 'ded', max: () => 1, desc: 'NT5-B1 和 NT5-B2 的指数增加 1。', priceText: () => '5e9', price: () => M('5e9'), unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-U4', title: 'NT5-U4', curr: () => 'ded', max: () => 1, desc: '自动最大化购买 NT5-B1~4。', priceText: () => '1e16', price: () => M('1e16'), unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-U5', title: 'NT5-U5', curr: () => 'ded', max: () => 1, desc: '累计非递归定理加成推演能量获取。', priceText: () => '1e45', price: () => M('1e45'), unlocked: (s) => s.unlock.nt5 },
  { id: 'NT5-U6', title: 'NT5-U6', curr: () => 'ded', max: () => 1, desc: '本次非递归时间加成非递归能量获取。', priceText: () => '1e160', price: () => M('1e160'), unlocked: (s) => s.unlock.nt5 }
]
registerMany(DEFS)

// B5/B6 价格：base^(等级²)，BMS 引理4 再开 0.5 次方
function bUpPrice(baseStr, s) {
  const lv = owned(s, baseStr === '1e1000' ? 'NT5-B6' : 'NT5-B5')
  let p = mpow(M(baseStr), lv * lv)
  if (s.nt5.bmsLem && s.nt5.bmsLem[3]) p = mpow(p, 0.5)
  return p
}

// ---- 推演能量获取 ----
function bStep(s, base) {
  return (s.nt5.lem[2] ? 0.1 : 0.05) + 0.01 * owned(s, 'NT5-B5')
}
function bExp(s, base) {
  let e = base
  e += owned(s, 'NT5-B3') * bStep(s)
  if (s.nt5.u['NT5-U3']) e += 1
  return e
}

export function dedGainPerClick(s) {
  let g = Math.pow(Math.max(1, owned(s, 'NT5-B1')), bExp(s, 1))
  if (s.nt5.u['NT5-U1']) {
    const ne = s.ne.energy.toNumber()
    g *= Math.pow(Math.log10(Math.max(10, ne + 10)), 1 + owned(s, 'NT5-B4') * bStep(s))
  }
  if (s.nt5.u['NT5-U5']) g *= Math.max(1, s.ne.theo.toNumber())
  if (s.nt5.lem[0]) g *= 10 // 引理1
  if (s.nt5.lem[1]) g *= Math.max(1, Math.log10(s.he.dil.solution.toNumber() + 10)) // 引理2
  if (s.pe && s.pe.parse[3] > 0) { // Π₂-CA₀：推演能量获取 ^1.1^成功次数
    const p = Math.pow(1.1, s.pe.parse[3])
    const r = Math.pow(g, p)
    if (isFinite(r)) g = r
  }
  return g
}

export function gainDed(s, amount) {
  s.nt5.ded = madd(s.nt5.ded, amount)
}

// 每秒自动点击（NT5-B2）
addProducer((s, _d, dt) => {
  if (!s.unlock.nt5) return
  const per = Math.pow(Math.max(0, owned(s, 'NT5-B2')), bExp(s, 1))
  if (per > 0) gainDed(s, per * dedGainPerClick(s) * dt)
})

// 引理5：推演能量获得速度 ^1.5（在 per-click 之上再乘）
addProducer((s, _d, dt) => {
  if (!s.unlock.nt5 || !s.nt5.lem[4]) return
  // 通过提升自动点击产出近似实现 ^1.5：每秒额外补足 (1.5-1) 倍自动点击产出
  const per = Math.pow(Math.max(0, owned(s, 'NT5-B2')), bExp(s, 1))
  if (per > 0) gainDed(s, per * dedGainPerClick(s) * dt * 0.5)
})

// 自动最大化购买 NT5-B1~4（NT5-U4）
addAutoBuyer((s) => {
  if (!s.unlock.nt5 || !s.nt5.u['NT5-U4']) return
  for (const id of ['NT5-B1', 'NT5-B2', 'NT5-B3', 'NT5-B4']) ordBuy(id, 'max')
}, false)

// ---- 引理（第3页：BMS 的良序性） ----
function proveBmsLemma(s, i) {
  if (s.nt5.bmsLem[i]) return
  const cost = M(BMS_LEMMAS[i].cost)
  if (s.nt5.ded.lt(cost)) return
  s.nt5.ded = msub(s.nt5.ded, cost)
  s.nt5.bmsLem[i] = true
  emit(EVT.TOAST, { text: `证明了 BMS ${BMS_LEMMAS[i].name}：${BMS_LEMMAS[i].reward}`, cls: 'ms' })
}

// ---- 引理（第2页：prss 的良序性） ----
function proveLemma(s, i) {
  if (s.nt5.lem[i]) return
  if (s.nt5.ded.lt(LEMMAS[i].cost)) return
  s.nt5.ded = msub(s.nt5.ded, LEMMAS[i].cost)
  s.nt5.lem[i] = true
  emit(EVT.TOAST, { text: `证明了${LEMMAS[i].name}：${LEMMAS[i].reward}`, cls: 'ms' })
}

// 引理4：序数值获得速度 ^1.2
addOrdExp((s) => (s.unlock.nt5 && s.nt5.lem[3] ? 1.2 : 1))

// 研究5加成：序数值增加速度 ×推演能量
addOrdMult((s) => (s.unlock.nt5 && s.nt5.ded.gt(1) ? s.nt5.ded : M(1)))

// 可翻到的页数：前 2 页（无 / prss）；BMS / iblp / FOS 随果报次数解锁
function maxPage(s) {
  return Math.min(5, 2 + (s.gb.count || 0))
}

// ---- 页面 ----
const PAGE_TITLES = ['无', 'prss的良序性', 'BMS的良序性', 'iblp的良序性', 'FOS的良序性']

// ---- 证明文本（KaTeX 渲染 $...$ 行内公式与独立公式块） ----
const KATEX_OPT = { throwOnError: false, strict: 'ignore', trust: true }

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function renderText(s) {
  let out = ''
  let last = 0
  const re = /\$([^$\n]+?)\$/g
  let m
  while ((m = re.exec(s))) {
    out += escapeHtml(s.slice(last, m.index))
    out += katex.renderToString(m[1], KATEX_OPT)
    last = m.index + m[0].length
  }
  out += escapeHtml(s.slice(last))
  return out.replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>')
}

function renderProofBlocks(parent, blocks) {
  const doc = el('div', 'proof-doc')
  for (const b of blocks) {
    if (b.t === 'math') {
      const div = el('div', 'proof-math')
      div.innerHTML = katex.renderToString(b.s, { ...KATEX_OPT, displayMode: true })
      doc.appendChild(div)
    } else {
      doc.appendChild(el('div', 'proof-p', renderText(b.s)))
    }
  }
  parent.appendChild(doc)
}

function mountProofText(parent, proof, defTitle) {
  parent.appendChild(el('h3', '', '证明文本'))
  const def = el('div', 'proof-section')
  def.appendChild(el('h4', '', defTitle))
  renderProofBlocks(def, proof.def)
  parent.appendChild(def)
  for (const L of proof.lemmas) {
    const sec = el('div', 'proof-section')
    sec.appendChild(el('h4', '', L.title))
    renderProofBlocks(sec, L.body)
    parent.appendChild(sec)
  }
}

registerPage(5, {
  show: (s) => s.unlock.nt5,
  mount(root) {
    root.insertAdjacentHTML('beforeend', `
      <h2>研究5 · 良序性</h2>
      <div class="nt-formula">
        你有……推演能量，序数值增加速度 ×……推演能量（引理4：^1.2）。<br/>
        翻页证明各个记号的良序性；<b>第1次果报</b>需要证明 prss 的良序性（5 个引理）并到达记号极限。
      </div>`)
    const pager = el('div', 'nt-pager')
    const minus = el('button', 'btn mini', '-')
    const label = el('span', 'nt-label', '')
    const plus = el('button', 'btn mini', '+')
    pager.append(minus, label, plus)
    const content = el('div', 'nt-content')
    root.append(pager, content)
    const st = getS()
    let page = Math.min(st.nt5.page || 1, maxPage(st))
    const render = () => {
      st.nt5.page = page
      setText(label, `当前证明中：${PAGE_TITLES[page - 1]}（${page}/5）`)
      content.innerHTML = ''
      if (page === 1) {
        const btn = el('button', 'special-btn', '获得 1 推演能量')
        btn.addEventListener('click', () => gainDed(st, dedGainPerClick(st)))
        const info = el('div', 'kv', '')
        content.append(btn, info)
        content.appendChild(el('h3', '', '购买项'))
        const update = mountOrdBuyables(content, DEFS, { cols: 4 })
        const infoUpdate = (s) => {
          info.innerHTML = `推演能量：<b>${fmtM(s.nt5.ded)}</b> ｜ 每次点击：<b>${fmtM(dedGainPerClick(s))}</b>`
            + ` ｜ 每秒自动点击：<b>${fmtM(Math.pow(Math.max(0, owned(s, 'NT5-B2')), bExp(s, 1)))}</b> 次`
          update(s)
        }
        infoUpdate(st)
        content._update = infoUpdate
      } else if (page === 2) {
        const info = el('div', 'kv', '')
        content.appendChild(info)
        const grid = el('div', 'ch-grid')
        const refs = LEMMAS.map((L, i) => {
          const card = el('div', 'ch-card')
          card.innerHTML = `<div class="buy-title">${L.name} · ${L.cost} 推演能量</div><div class="ch-record">奖励：${L.reward}</div>`
          const btn = el('button', 'btn', '证明')
          btn.addEventListener('click', () => proveLemma(st, i))
          card.appendChild(btn)
          grid.appendChild(card)
          return { i, card, btn }
        })
        content.appendChild(grid)
        mountProofText(content, PRSS_PROOF, 'prss 的定义（前置文本）')
        const lemUpdate = (s) => {
          const done = s.nt5.lem.filter(Boolean).length
          info.innerHTML = `prss 良序性证明进度：<b>${done}/5</b> ｜ 推演能量：${fmtM(s.nt5.ded)}`
          for (const r of refs) {
            const has = s.nt5.lem[r.i]
            r.card.classList.toggle('done', has)
            r.btn.disabled = has || s.nt5.ded.lt(LEMMAS[r.i].cost)
            r.btn.textContent = has ? '已证明' : '证明'
          }
        }
        lemUpdate(st)
        content._update = lemUpdate
      } else if (page === 3) {
        const info = el('div', 'kv', '')
        content.appendChild(info)
        const grid = el('div', 'ch-grid')
        const refs = BMS_LEMMAS.map((L, i) => {
          const card = el('div', 'ch-card')
          card.innerHTML = `<div class="buy-title">${L.name} · ${L.cost} 推演能量</div><div class="ch-record">奖励：${L.reward}</div>`
          const btn = el('button', 'btn', '证明')
          btn.addEventListener('click', () => proveBmsLemma(st, i))
          card.appendChild(btn)
          grid.appendChild(card)
          return { i, card, btn }
        })
        content.appendChild(grid)
        mountProofText(content, BMS_PROOF, 'BMS 的定义（前置文本）')
        const bmsUpdate = (s) => {
          const done = s.nt5.bmsLem.filter(Boolean).length
          info.innerHTML = `BMS 良序性证明进度：<b>${done}/5</b> ｜ 推演能量：${fmtM(s.nt5.ded)}<br/>`
            + '证明全部 5 个引理后，到达 BMS 记号极限 4{ω^ω}4 即可进行第2次果报。'
          for (const r of refs) {
            const has = s.nt5.bmsLem[r.i]
            r.card.classList.toggle('done', has)
            r.btn.disabled = has || s.nt5.ded.lt(M(BMS_LEMMAS[r.i].cost))
            r.btn.textContent = has ? '已证明' : '证明'
          }
        }
        bmsUpdate(st)
        content._update = bmsUpdate
      } else if (page === 4) {
        const info = el('div', 'kv', '')
        content.appendChild(info)
        const grid = el('div', 'ch-grid')
        for (const name of IBLP_LEMMAS) {
          const card = el('div', 'ch-card')
          card.innerHTML = `<div class="buy-title">${name} · 推演能量需求：占位</div><div class="ch-record">奖励：占位</div>`
          const btn = el('button', 'btn', '待开放')
          btn.disabled = true
          card.appendChild(btn)
          grid.appendChild(card)
        }
        content.appendChild(grid)
        mountProofText(content, IBLP_PROOF, 'iblp 的定义（前置文本）')
        const iblpUpdate = (s) => {
          const done = (s.nt5.iblpLem || []).filter(Boolean).length
          info.innerHTML = `iblp 良序性证明进度：<b>${done}/5</b> ｜ 推演能量：${fmtM(s.nt5.ded)}<br/>`
            + '推演能量需求与奖励内容暂为占位，待后续设计。'
        }
        iblpUpdate(st)
        content._update = iblpUpdate
      } else {
        content.appendChild(el('div', 'nt-locked', `${PAGE_TITLES[page - 1]}：果报后开放（后续内容仍在开发中）。`))
        content._update = null
      }
    }
    minus.addEventListener('click', () => { if (page > 1) { page--; render() } })
    plus.addEventListener('click', () => { const s = getS(); if (page < maxPage(s)) { page++; render() } })
    render()
    return (s) => { if (content._update) content._update(s) }
  }
})

// 完成 1 次非递归挑战6 后解锁数论研究5（nonrec.js 的挑战完成处调用）
export function unlockNt5(s) {
  if (s.unlock.nt5) return
  s.unlock.nt5 = true
  emit(EVT.UNLOCK, { name: '数论研究5' })
}
