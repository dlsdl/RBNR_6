// g5/refine.js —— 第5层 · 精炼（到达 Laver 阶层的充能阶层 1 后解锁）
// 策划案：
//   · 精炼碎片：每秒生成 1.5^精炼等级 个（受 α/β/γ 元素加成）
//   · 阶层抽取：花费 100×(0.1+已抽取次数) 精炼碎片（受 ψ 元素价格除数影响），随机抽取一个精炼元素
//   · 精炼元素：6 种（α β γ χ ψ ω）× 6 稀有度（普通/罕见/稀有/史诗/传说/神话）
//     元素概率 α/β/γ/χ/ψ/ω = 26%/26%/26%/10%/10%/2%
//   · 精炼等级：初始 0，升到 1~10 级花费 10^(3×2^精炼等级) 序数值；更高等级花费待定
//   · 抽取稀有度：等级 L 时 普通 (10-L)/10、罕见 L/10（0 级 100% 普通；L>10 未定义，按 10 级处理）
//   · 精炼合成：5 个同元素同稀有度 → 尝试合成 1 个高一级稀有度同元素
//     成功率 普通→罕见 16%、罕见→稀有 8%、稀有→史诗 4%、史诗→传说 2%、传说→神话 1%；
//     失败随机返还 1~4 个元素
//   · 元素效果（每种元素每个稀有度计入上限 20 个；同种元素相加，不同种元素相乘）：
//     α β γ：精炼碎片获取 +5/10/20/50/100/250%
//     χ：第 4~7 层游戏速度 +5/10/20/50/100/250%
//     ψ：阶层抽取价格除数 +0.05/0.1/0.2/0.5/1/2.5
//     ω：使序数值进行 pow/tetr/pent/ω级/ω2级/ω3级 运算，参数为 1 + 对应 ω 元素数量 × 0.05
import { M, MONE, mpow, msub, mmul, fmtM } from '../../core/metanum.js'
import { d, ZERO } from '../../core/bignum.js'
import { addProducer, addTimeSpeed, getState as getS } from '../../core/engine.js'
import { addOrdMult } from '../../core/ordinal.js'
import { emit, EVT } from '../../core/events.js'
import { fmt } from '../../core/format.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'

// ---- 数据 ----
export const ELEMENTS = ['α', 'β', 'γ', 'χ', 'ψ', 'ω']
const ELEMENT_WEIGHTS = [26, 26, 26, 10, 10, 2]
export const RARITIES = ['普通', '罕见', '稀有', '史诗', '传说', '神话']
export const RARITY_COLORS = ['#f00', '#ff0', '#0f0', '#0ff', '#00f', '#f0f']
// α/β/γ 碎片加成、χ 速度加成、ψ 价格除数加成：+5/10/20/50/100/250%
export const RARITY_BONUS = [0.05, 0.1, 0.2, 0.5, 1, 2.5]
// 合成成功率：普通→罕见 … 传说→神话
export const COMBINE_CHANCE = [0.16, 0.08, 0.04, 0.02, 0.01]
export const CAP_PER_RARITY = 20
export const MAX_LEVEL = 10
// ω 元素各稀有度对应的序数值运算
const OMEGA_OPS = [
  { method: 'pow', label: 'pow' },
  { method: 'tetr', label: 'tetr' },
  { method: 'pent', label: 'pent' },
  { method: 'aperiote', label: 'ω级运算' },
  { method: 'aperioexpande', label: 'ω2级运算' },
  { method: 'aperioexplode', label: 'ω3级运算' }
]

function rst(s) {
  if (!s.refine) {
    s.refine = { level: 0, fragments: ZERO, draws: 0, els: Array.from({ length: 6 }, () => [0, 0, 0, 0, 0, 0]) }
  }
  return s.refine
}

// ---- 精炼等级 ----
export function refineLevelCost(level) {
  if (level >= MAX_LEVEL) return null // 更高等级花费待定
  return mpow(M(10), M(3 * Math.pow(2, level)))
}

export function canRefineLevelUp(s) {
  const r = rst(s)
  if (r.level >= MAX_LEVEL) return false
  return M(s.ord.value).gte(refineLevelCost(r.level))
}

export function refineLevelUp(s) {
  const r = rst(s)
  if (r.level >= MAX_LEVEL) return { ok: false, msg: '更高精炼等级的花费待定' }
  const cost = refineLevelCost(r.level)
  if (M(s.ord.value).lt(cost)) return { ok: false, msg: '序数值不足' }
  s.ord.value = msub(M(s.ord.value), cost)
  r.level += 1
  return { ok: true, msg: `精炼等级提升至 ${r.level}（碎片基础产量 ${Math.pow(1.5, r.level).toFixed(2)}/秒）` }
}

// ---- 元素计数与效果（每个稀有度计入上限 20）----
export function countOf(s, e, r) {
  const els = rst(s).els
  return Math.min(CAP_PER_RARITY, Math.max(0, (els[e] && els[e][r]) || 0))
}

export function elementBonus(s, e) {
  let b = 0
  for (let r = 0; r < 6; r++) b += countOf(s, e, r) * RARITY_BONUS[r]
  return b
}

// 精炼碎片获取倍率：α、β、γ 同种相加、不同种相乘
export function fragmentMult(s) {
  return (1 + elementBonus(s, 0)) * (1 + elementBonus(s, 1)) * (1 + elementBonus(s, 2))
}

export function fragmentRate(s) {
  const r = rst(s)
  return d(Math.pow(1.5, r.level)).mul(fragmentMult(s))
}

export function priceDivisor(s) {
  return 1 + elementBonus(s, 4)
}

// 阶层抽取花费：100×(0.1+已抽取次数) / 价格除数（写成 100×次数+10 避免浮点误差）
export function drawCost(s) {
  const r = rst(s)
  return d(100 * r.draws + 10).div(priceDivisor(s))
}

// 当前精炼等级下的稀有度概率（普通 / 罕见；等级 10 及以上 100% 罕见）
export function rarityChance(level) {
  const L = Math.max(0, Math.min(MAX_LEVEL, level))
  return { normal: 1 - L / 10, rare: L / 10 }
}

function rollElement() {
  const total = ELEMENT_WEIGHTS.reduce((a, b) => a + b, 0)
  let x = Math.random() * total
  for (let e = 0; e < ELEMENTS.length; e++) {
    if (x < ELEMENT_WEIGHTS[e]) return e
    x -= ELEMENT_WEIGHTS[e]
  }
  return ELEMENTS.length - 1
}

function rollRarity(level) {
  const { rare } = rarityChance(level)
  if (rare <= 0) return 0
  return Math.random() < rare ? 1 : 0
}

export function drawElement(s) {
  const r = rst(s)
  const cost = drawCost(s)
  if (d(r.fragments).lt(cost)) return { ok: false, msg: '精炼碎片不足' }
  r.fragments = d(r.fragments).sub(cost)
  const e = rollElement()
  const rr = rollRarity(r.level)
  r.els[e][rr] = (r.els[e][rr] || 0) + 1
  r.draws += 1
  return { ok: true, e, r: rr, msg: `抽取到：${RARITIES[rr]}元素 ${ELEMENTS[e]}` }
}

// 精炼合成：消耗 5 个同元素同稀有度，成功则 +1 高一级稀有度，失败随机返还 1~4 个
export function combineElement(s, e, rr) {
  const r = rst(s)
  if (rr < 0 || rr >= 5) return { ok: false, msg: '神话元素无法继续合成' }
  if ((r.els[e][rr] || 0) < 5) return { ok: false, msg: `需要 5 个${RARITIES[rr]}元素 ${ELEMENTS[e]}` }
  r.els[e][rr] -= 5
  if (Math.random() < COMBINE_CHANCE[rr]) {
    r.els[e][rr + 1] = (r.els[e][rr + 1] || 0) + 1
    return { ok: true, success: true, msg: `合成成功：获得 1 个${RARITIES[rr + 1]}元素 ${ELEMENTS[e]}` }
  }
  const back = Math.floor(Math.random() * 4) + 1
  r.els[e][rr] += back
  return { ok: true, success: false, back, msg: `合成失败：返还 ${back} 个${RARITIES[rr]}元素 ${ELEMENTS[e]}` }
}

// ---- ω 元素：序数值超运算加成（与 Hydra 模式的 ψ 加成同一通道，250ms 缓存）----
let _omegaCache = { at: 0, key: '', value: MONE }
export function omegaOrdMult(s, now = performance.now()) {
  if (!s.unlock.refine) return MONE
  const x = M(s.ord.value)
  if (x.lte(0)) return MONE
  let any = false
  for (let r = 0; r < 6; r++) if (countOf(s, 5, r) > 0) { any = true; break }
  if (!any) return MONE
  const key = `${fmtM(x, 4)}|${[0, 1, 2, 3, 4, 5].map((r) => countOf(s, 5, r)).join(',')}`
  if (now - _omegaCache.at < 250 && _omegaCache.key === key) return _omegaCache.value
  let v = MONE
  for (let r = 0; r < 6; r++) {
    const c = countOf(s, 5, r)
    if (c <= 0) continue
    const arg = M(1 + c * 0.05)
    try {
      const res = x[OMEGA_OPS[r].method](arg)
      if (res != null && !M(res).isNaN()) v = mmul(v, M(res))
    } catch { /* 忽略极端值 */ }
  }
  if (M(v).isNaN()) v = MONE
  _omegaCache = { at: now, key, value: v }
  return v
}

addOrdMult((s) => omegaOrdMult(s))

// ---- 生产 / 时间速度 ----
addProducer((s, _d, dt) => {
  if (!s.unlock.refine) return
  const r = rst(s)
  const rate = fragmentRate(s)
  if (rate.gt(0)) r.fragments = d(r.fragments).add(rate.mul(dt))
})

// χ：第 4~7 层游戏速度加成（与花园共用 engine 的全局时间速度通道）
addTimeSpeed((s) => (s.unlock.refine ? 1 + elementBonus(s, 3) : 1))

// ---- 界面辅助 ----
function pctTxt(x) {
  const v = x * 100
  return `${Math.round(v * 100) / 100}%`
}

function omegaDesc(s) {
  const active = []
  for (let r = 0; r < 6; r++) {
    const c = countOf(s, 5, r)
    if (c <= 0) continue
    active.push(`${RARITIES[r]}：${OMEGA_OPS[r].label}(序数值, ${1 + c * 0.05})`)
  }
  return active.length ? active.join('；') : '未生效（需要 ω 元素）'
}

function effectSummary(s, e) {
  if (e >= 0 && e <= 2) return `精炼碎片获取 +${pctTxt(elementBonus(s, e))}`
  if (e === 3) return `第4~7层游戏速度 +${pctTxt(elementBonus(s, 3))}（当前 ×${(1 + elementBonus(s, 3)).toFixed(2)}）`
  if (e === 4) return `阶层抽取价格除数 +${elementBonus(s, 4).toFixed(2)}（当前除数 ×${priceDivisor(s).toFixed(2)}）`
  return `序数值运算：${omegaDesc(s)}`
}

// ---- 选项卡 ----
addTab({
  id: 'refine', title: '精炼', parent: 'g5', order: 4,
  show: (s) => s.gb.count >= 2,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>精炼</h2><div class="tab-quote">精炼这个机制很神圣啊？——神圣你雷霆。</div>'
      + '<div class="tab-hint">到达 Laver 阶层的充能阶层 1 后解锁精炼。精炼碎片按秒生成，用于阶层抽取精炼元素；'
      + '元素按稀有度提供碎片、速度、抽取折扣与序数值运算加成（每种元素每个稀有度计入上限 20 个）。</div>')

    const lockHint = el('div', 'kv', '到达 Laver 阶层的充能阶层 1 后解锁精炼（第4层 · 序数 → Laver）。')
    root.appendChild(lockHint)

    const panel = el('div', '')
    root.appendChild(panel)

    const info = el('div', 'kv', '')
    const row = el('div', 'buy-row')
    const lvBtn = el('button', 'special-btn', '提升精炼等级')
    const drawBtn = el('button', 'special-btn', '阶层抽取')
    lvBtn.addEventListener('click', () => {
      const r = refineLevelUp(getS())
      emit(EVT.TOAST, { text: r.msg, cls: r.ok ? 'ms' : '' })
    })
    drawBtn.addEventListener('click', () => {
      const r = drawElement(getS())
      emit(EVT.TOAST, { text: r.msg, cls: r.ok ? 'ms' : '' })
    })
    row.append(lvBtn, drawBtn)
    panel.append(info, row)

    // 元素列表
    panel.appendChild(el('h3', '', '精炼元素（6 种 × 6 稀有度）'))
    const elGrid = el('div', 'buy-grid')
    elGrid.style.setProperty('--cols', '3')
    const elCards = ELEMENTS.map((sym, e) => {
      const card = el('div', 'buy-card')
      const title = el('div', 'buy-title', `${sym} 元素`)
      const counts = el('div', 'buy-desc', '')
      const eff = el('div', 'buy-desc', '')
      card.append(title, counts, eff)
      elGrid.appendChild(card)
      return { card, counts, eff }
    })
    panel.appendChild(elGrid)

    // 精炼合成
    panel.appendChild(el('h3', '', '精炼合成（5 个同元素同稀有度 → 尝试合成高一级稀有度，失败返还 1~4 个）'))
    const cbGrid = el('div', 'buy-grid')
    cbGrid.style.setProperty('--cols', '2')
    const cbCards = ELEMENTS.map((sym, e) => {
      const card = el('div', 'buy-card')
      const title = el('div', 'buy-title', `${sym} · 精炼合成`)
      const btns = []
      for (let rr = 0; rr < 5; rr++) {
        const btn = el('button', 'btn', '')
        btn.style.margin = '2px 4px 2px 0'
        btn.addEventListener('click', () => {
          const res = combineElement(getS(), e, rr)
          emit(EVT.TOAST, { text: res.msg, cls: res.success ? 'ms' : '' })
        })
        card.appendChild(btn)
        btns.push(btn)
      }
      cbGrid.appendChild(card)
      return { card, btns }
    })
    panel.appendChild(cbGrid)

    return function update(s) {
      const unlocked = !!s.unlock.refine
      lockHint.style.display = unlocked ? 'none' : ''
      panel.style.display = unlocked ? '' : 'none'
      if (!unlocked) return
      const r = rst(s)
      const cost = drawCost(s)
      const rate = fragmentRate(s)
      info.innerHTML = `精炼等级：<b>${r.level}</b>/${MAX_LEVEL} ｜ 精炼碎片：<b>${fmt(r.fragments)}</b>（+${fmt(rate)}/秒） ｜ 已抽取次数：<b>${r.draws}</b><br/>`
        + `下次阶层抽取花费：<b>${fmt(cost)}</b> 精炼碎片 ｜ 抽取价格除数：<b>×${priceDivisor(s).toFixed(2)}</b> ｜ 碎片倍率：<b>×${fragmentMult(s).toFixed(2)}</b>`

      if (r.level >= MAX_LEVEL) {
        lvBtn.textContent = '精炼等级已达 10 级（更高等级花费待定）'
        lvBtn.disabled = true
      } else {
        const lc = refineLevelCost(r.level)
        lvBtn.textContent = `提升精炼等级 → ${r.level + 1}（需求 ${fmtM(lc)} 序数值）`
        lvBtn.disabled = !canRefineLevelUp(s)
      }
      drawBtn.textContent = `阶层抽取（花费 ${fmt(cost)} 精炼碎片）`
      drawBtn.disabled = d(r.fragments).lt(cost)

      for (let e = 0; e < 6; e++) {
        const card = elCards[e]
        const parts = []
        for (let rr = 0; rr < 6; rr++) {
          const n = (r.els[e] && r.els[e][rr]) || 0
          parts.push(`<span style="color:${RARITY_COLORS[rr]}">${RARITIES[rr]} ${n}</span>`)
        }
        card.counts.innerHTML = parts.join(' ｜ ')
        card.eff.innerHTML = effectSummary(s, e)

        for (let rr = 0; rr < 5; rr++) {
          const n = (r.els[e] && r.els[e][rr]) || 0
          const b = cbCards[e].btns[rr]
          b.textContent = `${RARITIES[rr]}×5 → ${RARITIES[rr + 1]}（${Math.round(COMBINE_CHANCE[rr] * 100)}%）｜ 当前 ${n}`
          b.disabled = n < 5
        }
      }
    }
  }
})
