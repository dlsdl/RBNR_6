// logarithm.js —— 对数运算：天文学家 / 对数表 / 观测数据 / 计算数据 / 4 条定律
import { d, ONE, ZERO, max as nmax, log10 as slog10, log as slog } from '../../core/bignum.js'
import { owned } from '../../core/registry.js'
import { addContributor } from '../../core/derived.js'
import { addPostTick, addAutoBuyer } from '../../core/engine.js'
import { addExpGainModifier } from '../../core/resets.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { fmt, fmtTime } from '../../core/format.js'
import { emit, EVT } from '../../core/events.js'

const LIFE_CAP_YEARS = 1.37e10 // 137 亿年
const LIFE_CAP_SEC = LIFE_CAP_YEARS * 365.25 * 86400

const LAWS = [
  {
    id: 0, name: '定律1 · 椭圆定律', req: 2000,
    text: '行星绕太阳运行的轨道是椭圆，太阳位于椭圆的一个焦点上。',
    effect: '运算速度 ×10、观测速度 ×5；天文学家/对数表价格底数 10→5。'
  },
  {
    id: 1, name: '定律2 · 面积定律', req: 40000,
    text: '行星与太阳的连线在相等时间内扫过相等的面积。',
    effect: '指数能量获取 ×log2(计算数据+1)。'
  },
  {
    id: 2, name: '定律3 · 周期定律', req: 1e6,
    text: '行星轨道半长轴的三次方与公转周期的平方成正比。',
    effect: '对数表和天文学家价格底数 -log(计算数据+1)^0.5（上限 -3，底数下限 2）。'
  },
  {
    id: 3, name: '定律4 · 万有引力定律', req: 1e10,
    text: '万有引力定律。',
    effect: '对数表加成改为 1+n^n；工作时长上限 137 亿年，超过部分提升计算底数。'
  }
]

export function activeAstronomers(s, now = Date.now()) {
  // 同一时间只保留一批在岗天文学家：旧存档的多批次取最大值，不再叠加
  let n = 0
  for (const b of s.astro.batches) {
    if (b.expireAt > now) n = Math.max(n, b.n)
  }
  return n
}

// 价格底数（定律1 →5；定律3 再降，上限 -3；底数下限 2）
// 下限必不可少：定律3 按数量级削减底数，不设下限时底数会跌破 1，
// 价格 base^(n²) 将趋近 0（天文学家/对数表几乎免费）
function priceBase(s) {
  let base = s.laws[0] ? 5 : 10
  if (s.laws[2]) {
    const cut = Math.min(Math.sqrt(Math.max(0, slog10(s.res.comp).toNumber())), 3)
    base *= Math.pow(10, -cut)
  }
  return Math.max(2, base)
}

// 雇佣 n 名天文学家价格
export function hireCost(s, n) {
  return d(priceBase(s)).pow(n * n)
}

// 对数表下一级价格
export function tableCost(s) {
  const k = s.astro.table + 2
  return d(priceBase(s)).pow(k * k * k)
}

// 工作时长（秒）
export function workLife(s) {
  const t = s.astro.table
  let mult = 1
  if (t > 0) mult = s.laws[3] ? (1 + Math.pow(t, t)) : (1 + Math.pow(t, Math.sqrt(t)))
  let life = 60 * mult
  if (s.board.ms['M-CB-15']) life *= 100
  return life
}

// 数据获取与计算效率
function dataRates(s) {
  const N = activeAstronomers(s) + s.astro.table
  const obsBase = s.board.ms['M-CB-12'] ? 2 : 1.5
  const compBase = obsBase
  let obs = N >= 1 ? d(10).mul(d(obsBase).pow(N - 1)) : ZERO
  let compAuto = N >= 1 ? d(5).mul(d(compBase).pow(N - 1)) : ZERO
  if (s.laws[0]) { obs = obs.mul(5); compAuto = compAuto.mul(10) }
  if (s.board.ms['M-CB-8']) obs = obs.mul(d(1).add(d(s.board.squares)))
  if (s.dil.ms['M-LD-5']) obs = obs.mul(slog(d(s.res.comp.add(2)), 2))
  // 膨胀内最高数值加成观测数据
  if (s.dil.active && s.dil.record.gt(1)) obs = obs.mul(s.dil.record.pow(0.5))
  // 定律4：超过 137 亿年部分每超 1 数量级计算底数 +0.1
  if (s.laws[3] && workLife(s) > LIFE_CAP_SEC) {
    const over = Math.floor(Math.log10(workLife(s) / LIFE_CAP_SEC))
    compAuto = d(5).mul(d(compBase + 0.1 * over).pow(Math.max(0, N - 1)))
  }
  return { obs, compAuto }
}

// 定律2：指数能量 ×log2(comp)
addExpGainModifier((s) => (s.laws[1] && d(s.res.comp).gt(2) ? slog(s.res.comp, 2) : 1))

// 定律1：运算速度 ×10
addContributor((der, s) => {
  if (!s.unlock.log) return
  if (s.laws[0]) der.comp.numMultExtra = der.comp.numMultExtra.mul(10)
  const { obs, compAuto } = dataRates(s)
  der.gain.obs = obs
  der.gain.comp = compAuto
}, 68)

// 批次过期
addPostTick((s) => {
  if (!s.unlock.log) return
  const now = Date.now()
  const before = s.astro.batches.length
  s.astro.batches = s.astro.batches.filter((b) => b.expireAt > now)
  if (s.astro.batches.length !== before) {
    /* 过期仅影响计数 */
  }
})

// 升级天 Uqol67：自动获取天文学家和对数表
addAutoBuyer((s) => {
  if (!s.unlock.log || !s.ord.days || !s.ord.days.Uqol67) return
  // 只在当前没有在岗天文学家时自动雇佣，避免每 tick 刷新导致重复雇佣/扣费
  if (activeAstronomers(s) === 0) hire(s)
  buyTable(s)
})

function hire(s) {
  // 基于当前指数能量计算可雇佣的最大数量；再次雇佣时刷新为最大数量而不是叠加
  const best = maxN(s)
  if (best === 0) return
  s.res.ee = d(s.res.ee).sub(hireCost(s, best))
  s.astro.batches = [{ n: best, expireAt: Date.now() + workLife(s) * 1000 }]
  s.stats.astronomerHired += best
  emit(EVT.TOAST, { text: `天文学家已刷新至 ${best} 名（工作 ${fmtTime(workLife(s))}）` })
}

function buyTable(s) {
  const c = tableCost(s)
  if (d(s.res.ee).lt(c)) return
  s.res.ee = d(s.res.ee).sub(c)
  s.astro.table++
}

function manualConvert(s) {
  const part = d(s.res.obs).mul(0.1)
  if (part.lte(0)) return
  s.res.obs = d(s.res.obs).sub(part)
  s.res.comp = d(s.res.comp).add(part)
  s.res.total.comp = d(s.res.total.comp).add(part)
}

function buyLaw(s, i) {
  const req = d(LAWS[i].req)
  if (s.laws[i] || d(s.res.comp).lt(req)) return
  s.res.comp = d(s.res.comp).sub(req)
  s.laws[i] = true
  emit(EVT.TOAST, { text: `证明：${LAWS[i].name}`, cls: 'ms' })
}

// ---- 选项卡 ----
addTab({
  id: 'logarithm', title: '对数运算', parent: 'g3', order: 3,
  show: (s) => owned(s, 'U3-8') > 0,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>对数运算</h2><div class="tab-quote">对数的发现，因其节省劳力而延长了天文学家的寿命。——拉普拉斯</div>')
    const info = el('div', 'kv', '')
    const hireBtn = el('button', 'special-btn', '')
    const tableBtn = el('button', 'btn', '')
    const convertBtn = el('button', 'btn', '手动转化 10% 观测数据 → 计算数据')
    hireBtn.addEventListener('click', () => hire(getS()))
    tableBtn.addEventListener('click', () => buyTable(getS()))
    convertBtn.addEventListener('click', () => manualConvert(getS()))
    const actions = el('div', 'apple-actions')
    actions.append(hireBtn, tableBtn, convertBtn)
    root.append(info, actions)

    root.appendChild(el('h3', '', '行星运动定律 / 万有引力定律'))
    const grid = el('div', 'ch-grid')
    const lawBtns = LAWS.map((L) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${L.name} · ${fmt(L.req)} 计算数据</div>
        <div class="ch-record">${L.text}</div><div class="ch-record">效果：${L.effect}</div>`
      const btn = el('button', 'btn', '证明定律')
      btn.addEventListener('click', () => buyLaw(getS(), L.id))
      card.appendChild(btn)
      grid.appendChild(card)
      return { L, card, btn }
    })
    root.appendChild(grid)

    return function (s) {
      const N = activeAstronomers(s)
      const { obs, compAuto } = dataRates(s)
      info.innerHTML = `在岗天文学家：${N} 名（工作时长 ${fmtTime(workLife(s))}）｜ 对数表等级：${s.astro.table}<br/>`
        + `观测数据：${fmt(s.res.obs)}（${fmt(obs)}/秒）｜ 计算数据：${fmt(s.res.comp)}（自动 ${fmt(compAuto)}/秒）`
      hireBtn.textContent = `雇佣天文学家（最多可雇 ${maxN(s)} 名 · ${fmt(hireCost(s, Math.max(1, maxN(s))))} EE）`
      hireBtn.disabled = maxN(s) === 0
      tableBtn.textContent = `改进对数表 → 等级 ${s.astro.table + 1}（${fmt(tableCost(s))} EE）`
      tableBtn.disabled = d(s.res.ee).lt(tableCost(s))
      convertBtn.disabled = d(s.res.obs).lte(0)
      for (const { L, card, btn } of lawBtns) {
        card.classList.toggle('done', !!s.laws[L.id])
        btn.disabled = !!s.laws[L.id] || d(s.res.comp).lt(L.req)
        btn.textContent = s.laws[L.id] ? '已证明' : `证明 · ${fmt(L.req)} 计算数据`
      }
    }
  }
})

function maxN(s) {
  const base = priceBase(s)
  let best = 0
  for (let n = 1; n <= 100; n++) {
    if (d(base).pow(n * n).lte(s.res.ee)) best = n
    else break
  }
  return best
}

import { getState as getS } from '../../core/engine.js'
