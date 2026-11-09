// proof/garden.js —— 第7层 · 花园（果报1次后解锁 / M7-5 开放）
// 资源：想法、熵、灵感；生成器产想法与熵，熵抬高生成器价格并使序数获取 ^tetr(10,熵+1)
import { M, MZERO, MONE, madd, msub, mmul, mpow, mln, mtetr, mlog10, mToNum, fmtM } from '../../core/metanum.js'
import { registerMany, owned, buy as ordBuy } from '../../core/ordbuy.js'
import { addProducer, addAutoBuyer, addTimeSpeed, getState } from '../../core/engine.js'
import { addOrdMult } from '../../core/ordinal.js'
import { addTab } from '../../ui/tabs.js'
import { el, show } from '../../ui/dom.js'
import { mountOrdBuyables } from '../../ui/ordbuyables.js'
import { emit, EVT } from '../../core/events.js'
import { oracleBonus, addWish } from './oracle.js'

// 名称 / 基础价格（想法）/ 每秒产量（想法与熵）
const GEN = [
  ['弦', '1e-12', '1e-10'],
  ['夸克', '1e-10', '2e-8'],
  ['核子', '1e-8', '4e-6'],
  ['原子', '1e-6', '8e-4'],
  ['分子', '1e-4', '1.6e-1'],
  ['氨基酸', '1', '1e4'],
  ['脱氧核糖核酸', '1e3', '3e7'],
  ['原核细胞', '1e7', '1e12'],
  ['真核细胞', '1e12', '3e17'],
  ['多细胞生物', '1e18', '1e24']
].map(([name, cost, prod]) => ({ name, cost: M(cost), prod: M(prod) }))
const GUP_MULT = [5, 25, 150, 1000]
const GUP_EFFECT = [2, 3, 4, 5]

function isOpen(s) { return s.gb.count >= 1 && s.unlock.garden }
function gcd(s, i) {
  if (s.up['ATC2']) return MZERO
  return mmul(GEN[i].cost, mln(madd(s.garden.entropy, Math.E)))
}
export function genPrice(s, i) {
  const p = mmul(gcd(s, i), mpow(1 + 0.1 * s.gb.count, s.garden.gens[i]))
  return s.up['ATC1'] ? mmul(p, 0.5) : p
}
function gupPrice(s, i, k) {
  let p = mmul(gcd(s, i), GUP_MULT[k])
  return s.up['ATC1'] ? mmul(p, 0.5) : p
}

function buyGen(s, i, auto = false) {
  if (!isOpen(s)) return
  if (i >= 5 && !s.up['G-ST1']) return
  const p = genPrice(s, i)
  if (s.garden.ideas.lt(p)) return
  s.garden.ideas = msub(s.garden.ideas, p)
  s.garden.gens[i]++
  if (auto) addWish(s, 0.1)
}
function buyGup(s, i, k, auto = false) {
  if (!isOpen(s) || (i >= 5 && !s.up['G-ST1']) || s.garden.gens[i] <= 0 || s.garden.gup[i][k]) return
  const p = gupPrice(s, i, k)
  if (s.garden.ideas.lt(p)) return
  s.garden.ideas = msub(s.garden.ideas, p)
  s.garden.gup[i][k] = 1
  if (auto) addWish(s, 1)
}

// ---- 倍率 ----
function lsMult(s) {
  let m = 1
  const LS = [1e0, 250, 7500, 6e5, 5e7, 1e11, 1e15]
  const V = [1, 2, 2, 2, 2, 2.5, 2.5]
  for (let i = 1; i <= 6; i++) if (s.up[`G-LS${i}`]) m *= V[i]
  return m
}
function iMult(s) {
  let m = 1
  for (let i = 1; i <= 6; i++) if (s.up[`G-I${i}`]) m *= [0, 2, 3, 4, 5, 6, 7][i]
  return m
}
function eMult(s) {
  let m = 1
  for (let i = 1; i <= 6; i++) if (s.up[`G-E${i}`]) m *= [0, 2, 3, 4, 5, 6, 7][i]
  return m
}
function burstExp(s) {
  let e = 0.25
  for (let i = 1; i <= 6; i++) if (s.up[`G-INS${i}`]) e = [0, 0.275, 0.3, 0.325, 0.35, 0.375, 0.4][i]
  return e
}
function numOrCap(m) {
  const n = mToNum(m)
  return isFinite(n) ? n : 1e300
}
function localSpeed(s) {
  const insp = numOrCap(s.garden.insp)
  let speed = lsMult(s)
  if (insp > 0) speed *= 1 + Math.pow(insp, 0.2)
  speed *= 1 + oracleBonus(s, 4)
  return speed
}
function ideaMult(s) {
  let m = iMult(s) * (1 + oracleBonus(s, 3))
  for (let i = 0; i < 4; i++) m *= 1 + [0.01, 0.02, 0.03, 0.04][i] * s.garden.mult[i]
  if (s.up['G-ILOG']) m *= Math.log10(numOrCap(s.garden.totalIdeas) + 1) + 1
  return m
}
function entropyMult(s) {
  let m = eMult(s) * (1 + oracleBonus(s, 3))
  if (s.up['G-ELOG']) m *= Math.log10(numOrCap(s.garden.totalEntropy) + 1) + 1
  return m
}

// ---- 生产 / 等级 ----
addProducer((s, _d, dt) => {
  if (!isOpen(s)) return
  const speed = localSpeed(s)
  // 总想法决定花园等级（购买 START 后开放）
  const started = !!s.up['G-START']
  let lv = 0
  if (started) {
    lv = 1
    for (let n = 1; n <= 10; n++) {
      if (s.garden.totalIdeas.gte(mpow(1000, n - 4))) lv = n
    }
  }
  s.garden.level = lv
  let ideas = MZERO
  let entropy = MZERO
  for (let i = 0; i < 10; i++) {
    if (i >= 5 && !s.up['G-ST1']) continue
    let per = GEN[i].prod
    for (let k = 0; k < 4; k++) if (s.garden.gup[i][k]) per = mmul(per, GUP_EFFECT[k])
    const n = s.garden.gens[i]
    if (n > 0) {
      ideas = madd(ideas, mmul(per, n))
      entropy = madd(entropy, mmul(per, n))
    }
  }
  const ideaGain = mmul(mmul(ideas, ideaMult(s)), speed * dt)
  const entGain = mmul(mmul(entropy, entropyMult(s)), speed * dt)
  if (ideaGain.gt(0)) {
    s.garden.ideas = madd(s.garden.ideas, ideaGain)
    s.garden.totalIdeas = madd(s.garden.totalIdeas, ideaGain)
  }
  if (entGain.gt(0)) {
    s.garden.entropy = madd(s.garden.entropy, entGain)
    s.garden.totalEntropy = madd(s.garden.totalEntropy, entGain)
  }
  if (started) {
    const inspGain = mmul(mpow(2, lv), speed * dt)
    s.garden.insp = madd(s.garden.insp, inspGain)
  }
})

// 花园等级：使 4~7 层游戏速度 ×2^等级
addTimeSpeed((s) => (isOpen(s) && s.up['G-START'] ? Math.pow(2, s.garden.level) : 1))

// 熵：使序数值获取 ×tetr(10,熵+1)
addOrdMult((s) => {
  if (!isOpen(s) || s.garden.entropy.lte(0)) return MONE
  return mtetr(10, madd(s.garden.entropy, 1))
})

// ---- 自动购买 ----
addAutoBuyer((s) => {
  if (!isOpen(s)) return
  if (s.up['G-ATB1']) for (let i = 0; i < 5; i++) buyGen(s, i, true)
  if (s.up['G-ATB2']) for (let i = 5; i < 10; i++) buyGen(s, i, true)
  if (s.up['G-ATU1']) for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) buyGup(s, i, k, true)
  if (s.up['G-ATU2']) for (let i = 5; i < 10; i++) for (let k = 0; k < 4; k++) buyGup(s, i, k, true)
}, false)

// ---- 灵感升级 ----
const PREREQ = {
  'G-ST1': 'G-START',
  'G-LS2': 'G-LS1', 'G-LS3': 'G-LS2', 'G-LS4': 'G-LS3', 'G-LS5': 'G-LS4', 'G-LS6': 'G-LS5',
  'G-I2': 'G-I1', 'G-I3': 'G-I2', 'G-I4': 'G-I3', 'G-I5': 'G-I4', 'G-I6': 'G-I5',
  'G-E2': 'G-E1', 'G-E3': 'G-E2', 'G-E4': 'G-E3', 'G-E5': 'G-E4', 'G-E6': 'G-E5',
  'G-INS2': 'G-INS1', 'G-INS3': 'G-INS2', 'G-INS4': 'G-INS3', 'G-INS5': 'G-INS4', 'G-INS6': 'G-INS5'
}
const UPG = [
  ['G-START', 0, '进行一次灵感爆发后解锁花园等级。'],
  ['G-ST1', 1, '解锁花园生成器 6-10 及其升级。'],
  ['G-LS1', 250, '花园速度 ×2。'], ['G-LS2', 7500, '花园速度 ×2。'], ['G-LS3', 6e5, '花园速度 ×2。'],
  ['G-LS4', 5e7, '花园速度 ×2。'], ['G-LS5', 1e11, '花园速度 ×2.5。'], ['G-LS6', 1e15, '花园速度 ×2.5。'],
  ['G-I1', 1, '生成器想法产量 ×2。'], ['G-I2', 50, '生成器想法产量 ×3。'], ['G-I3', 450, '生成器想法产量 ×4。'],
  ['G-I4', 1350, '生成器想法产量 ×5。'], ['G-I5', 1e4, '生成器想法产量 ×6。'], ['G-I6', 1e5, '生成器想法产量 ×7。'],
  ['G-E1', 5, '生成器熵产量 ×2。'], ['G-E2', 450, '生成器熵产量 ×3。'], ['G-E3', 3000, '生成器熵产量 ×4。'],
  ['G-E4', 1e5, '生成器熵产量 ×5。'], ['G-E5', 1e6, '生成器熵产量 ×6。'], ['G-E6', 1e7, '生成器熵产量 ×7。'],
  ['G-INS1', 250, '灵感获取基于想法的指数变成 0.275。'], ['G-INS2', 1.5e4, '指数变成 0.3。'],
  ['G-INS3', 3.5e6, '指数变成 0.325。'], ['G-INS4', 2e8, '指数变成 0.35。'],
  ['G-INS5', 7e11, '指数变成 0.375。'], ['G-INS6', 1e14, '指数变成 0.4。'],
  ['G-ATB1', 2000, '自动购买花园生成器 1-5。'], ['G-ATB2', 1e7, '自动购买花园生成器 6-10。'],
  ['G-ATU1', 4000, '自动购买花园生成器 1-5 相关升级。'], ['G-ATU2', 2e7, '自动购买花园生成器 6-10 相关升级。'],
  ['G-ATC1', 1e10, '购买生成器和升级只花费 1/2 的想法。'], ['G-ATC2', 1e15, '购买生成器和升级不花费想法。'],
  ['G-ILOG', 1e4, '想法获取数量 ×(log₁₀(想法总量+1)+1)。'], ['G-ELOG', 1e4, '熵获取数量 ×(log₁₀(熵总量+1)+1)。']
]
const UP_DEFS = UPG.map(([id, cost, desc]) => ({
  id, title: id.slice(2), curr: () => 'insp', max: () => 1, desc: `${desc}（${fmtM(M(cost))} 灵感）`,
  price: () => M(cost), priceText: () => fmtM(M(cost)),
  unlocked: (s) => s.gb.count >= 1 && s.unlock.garden,
  canBuy: (s) => {
    if (id !== 'G-START' && !s.up['G-START']) return false
    if (id === 'G-START') return s.garden.bursts >= 1
    const req = PREREQ[id]
    return req ? s.up[req] > 0 : true
  }
}))
registerMany(UP_DEFS)

// ---- 选项卡 ----
addTab({
  id: 'garden', title: '花园', parent: 'g7', order: 2,
  show: (s) => s.gb.count >= 1,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>花园</h2><div class="tab-quote">花园生成器会生产想法和熵，熵使价格乘以 ln(e+熵)，并使序数值获取 ×tetr(10,熵+1)。</div>')
    const lock = el('div', 'tab-hint', '花园需要证明论里程碑 M7-5（解析成功 8 次）后开放。')
    root.appendChild(lock)
    const body = el('div', '')
    root.appendChild(body)
    const info = el('div', 'kv', '')
    const convertBtn = el('button', 'btn', '投入全部证明论能量（1 PE → 1e-12 想法）')
    convertBtn.addEventListener('click', () => {
      const s = getState()
      if (!isOpen(s) || s.pe.energy.lt(1)) return
      const gain = mmul(s.pe.energy, 1e-12)
      s.pe.energy = MZERO
      s.garden.ideas = madd(s.garden.ideas, gain)
      s.garden.totalIdeas = madd(s.garden.totalIdeas, gain)
    })
    body.append(info, convertBtn)
    body.appendChild(el('h3', '', '生成器'))
    const grid = el('div', 'ch-grid')
    grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(260px, 1fr))'
    const genRefs = GEN.map((g, i) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${i + 1}. ${g.name}</div><div class="ch-record"></div>`
      const buy = el('button', 'btn', '购买')
      buy.addEventListener('click', () => buyGen(getState(), i))
      card.appendChild(buy)
      const ups = GUP_MULT.map((_, k) => {
        const b = el('button', 'btn mini', `升级${k + 1}`)
        b.addEventListener('click', () => buyGup(getState(), i, k))
        card.appendChild(b)
        return b
      })
      grid.appendChild(card)
      return { i, g, card, record: card.querySelector('.ch-record'), buy, ups }
    })
    body.appendChild(grid)
    const burstBtn = el('button', 'special-btn', '灵感爆发')
    burstBtn.addEventListener('click', () => {
      const s = getState()
      if (!isOpen(s) || s.garden.ideas.lt(1)) return
      const gain = mpow(s.garden.ideas, burstExp(s))
      s.garden.insp = madd(s.garden.insp, gain)
      s.garden.ideas = MZERO
      s.garden.entropy = MZERO
      s.garden.gens = new Array(10).fill(0)
      s.garden.gup = Array.from({ length: 10 }, () => [0, 0, 0, 0])
      s.garden.bursts++
      emit(EVT.TOAST, { text: `灵感爆发：获得 ${fmtM(gain)} 灵感能量。`, cls: 'ms' })
    })
    body.appendChild(burstBtn)
    body.appendChild(el('h3', '', '想法倍增器'))
    const multGrid = el('div', 'buy-grid')
    multGrid.style.setProperty('--cols', '4')
    const multRefs = [10, 100, 1e4, 1e8].map((base, i) => {
      const card = el('div', 'buy-card')
      card.innerHTML = `<div class="buy-title">想法倍增器 ${i + 1}</div><div class="buy-desc">想法产量 ×(1+${(0.01 * (i + 1)).toFixed(2)}×等级)</div>`
      const btn = el('button', 'buy-cost', '购买')
      btn.addEventListener('click', () => {
        const s = getState()
        if (!isOpen(s)) return
        const price = mpow(base * Math.pow(1 + 0.1 * s.gb.count, s.garden.mult[i]), 1)
        if (s.garden.insp.lt(price)) return
        s.garden.insp = msub(s.garden.insp, price)
        s.garden.mult[i]++
      })
      card.appendChild(btn)
      multGrid.appendChild(card)
      return { i, base, card, btn }
    })
    body.appendChild(multGrid)
    body.appendChild(el('h3', '', '灵感升级'))
    const up1 = mountOrdBuyables(body, UP_DEFS.slice(0, 8), { cols: 4 })
    const up2 = mountOrdBuyables(body, UP_DEFS.slice(8, 20), { cols: 4 })
    const up3 = mountOrdBuyables(body, UP_DEFS.slice(20), { cols: 4 })

    return (s) => {
      const open = isOpen(s)
      show(lock, !open)
      show(body, open)
      if (!open) return
      const need = 1 // 仅为显示
      info.innerHTML = `想法：<b>${fmtM(s.garden.ideas)}</b>（累计 ${fmtM(s.garden.totalIdeas)}）｜ `
        + `熵：<b>${fmtM(s.garden.entropy)}</b> ｜ 灵感能量：<b>${fmtM(s.garden.insp)}</b><br/>`
        + `花园等级：<b>${s.garden.level}</b> ｜ 本地速度 ×${fmtM(localSpeed(s))} ｜ 4~7层速度 ×${Math.pow(2, s.garden.level)}<br/>`
        + `想法产量倍率 ×${fmtM(ideaMult(s))} ｜ 熵产量倍率 ×${fmtM(entropyMult(s))} ｜ 生成器价格 ×ln(e+熵)=${fmtM(mln(madd(s.garden.entropy, Math.E)))}`
      convertBtn.disabled = s.pe.energy.lt(1)
      for (const r of genRefs) {
        const unlocked = r.i < 5 || s.up['G-ST1']
        r.card.style.display = unlocked ? '' : 'none'
        if (!unlocked) continue
        r.record.innerHTML = `数量：<b>${s.garden.gens[r.i]}</b> ｜ 基础产量 ${fmtM(r.g.prod)}/秒<br/>`
          + `价格：${fmtM(genPrice(s, r.i))} 想法`
        r.buy.disabled = s.garden.ideas.lt(genPrice(s, r.i))
        for (let k = 0; k < 4; k++) {
          r.ups[k].disabled = s.garden.gens[r.i] <= 0 || s.garden.gup[r.i][k] || s.garden.ideas.lt(gupPrice(s, r.i, k))
          r.ups[k].textContent = s.garden.gup[r.i][k] ? '已购' : `升级${k + 1}(${fmtM(gupPrice(s, r.i, k))})`
        }
      }
      const burstGain = s.garden.ideas.gte(1) ? mpow(s.garden.ideas, burstExp(s)) : MZERO
      burstBtn.disabled = s.garden.ideas.lt(1)
      burstBtn.textContent = `灵感爆发（获得 ${fmtM(burstGain)} 灵感）`
      for (const r of multRefs) {
        const price = mpow(r.base * Math.pow(1 + 0.1 * s.gb.count, s.garden.mult[r.i]), 1)
        r.btn.disabled = s.garden.insp.lt(price)
        r.btn.innerHTML = `购买 · ${fmtM(price)}（等级 ${s.garden.mult[r.i]}）`
      }
      up1(s); up2(s); up3(s)
    }
  }
})
