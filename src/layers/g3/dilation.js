// dilation.js —— 对数膨胀：快照平行宇宙、24 个升层升级、M-LD-1~6 里程碑
import { d, ONE, ZERO, tetr, max as nmax, ceil, log10 } from '../../core/bignum.js'
import { owned, get as getDef, nextCost } from '../../core/registry.js'
import { addContributor } from '../../core/derived.js'
import { addTransform, addPostTick, addAutoBuyer, buy } from '../../core/engine.js'
import { addExpGainModifier } from '../../core/resets.js'
import { addTab } from '../../ui/tabs.js'
import { registerWatcher } from '../../core/watchers.js'
import { el } from '../../ui/dom.js'
import { fmt } from '../../core/format.js'
import { encode, decode } from '../../core/save.js'
import { emit, EVT } from '../../core/events.js'

const U0_IDS = ['U0-1', 'U0-2', 'U0-3', 'U0-4']
const U1_IDS = ['U1-1', 'U1-2', 'U1-3', 'U1-4', 'U1-5', 'U1-6', 'U1-7', 'U1-8']
const U2_IDS = ['U2-1', 'U2-2', 'U2-3', 'U2-4', 'U2-5', 'U2-6', 'U2-7', 'U2-8', 'U2-9', 'U2-10', 'U2-11', 'U2-12']
const PRIME_KEYS = ['p2', 'p3', 'p5', 'p7', 'p11', 'p13', 'p17', 'p19']

export const ASC_EFFECTS = {
  'u0-1': 'U0-3 购买次数上限改为 1000；数值在指数塔削减后 ×(1+U0-3等级)^0.5',
  'u0-2': '每次购买 U0 系列升级使后继按钮指数 ×1.01',
  'u0-3': '后继（加法）运算指数 +0.1',
  'u0-4': '加法能量获取指数 +0.1',
  'u1-1': '使 u0-2 效果 ^1.5',
  'u1-2': '后继运算指数 +0.08',
  'u1-3': 'U0-1 的乘数指数 +(1+U1-3等级/2000)',
  'u1-4': 'u1-3、u1-7 购买次数上限改为 1000',
  'u1-5': '乘法挑战 1 效果上限延后至 0.325',
  'u1-6': '乘法挑战 1 效果上限延后至 0.4',
  'u1-7': 'U0-1 的乘数指数 +(1+U1-7等级/2000)',
  'u1-8': '乘法能量获取指数 +0.1',
  'u2-1': '后继运算指数 +0.06',
  'u2-2': '对数膨胀不清除质因数购买次数',
  'u2-3': 'u1 系列升级购买数量同样作用于升层后 u0-2 的效果（U0+U1）',
  'u2-4': '对数膨胀后保留 ceil(log(log(ME+10)+10)^0.9) 的乘法能量（膨胀外为 ME^0.1+1）',
  'u2-5': '数论研究 1 中 x、y 的指数 ×1.05',
  'u2-6': '每 10 个 p_n 免费赠送 1 个 p_(n+1)',
  'u2-7': 'U2-3、U2-11 购买次数上限改为 1000；U2-3、U2-7、U2-11 总等级使 U0-1 乘数指数 +(1+总等级/2000)',
  'u2-8': '每秒获得 1% 重置时可获得的指数能量',
  'u2-9': 'x 获取速度中的 u1 变成原来的 1.1 次方',
  'u2-10': 'τ1 减弱膨胀减少的指数塔层数',
  'u2-11': '膨胀中获得膨胀外最高数值的 log10',
  'u2-12': '指数能量获取 ^1.1'
}

// 升层购买价格 = 原升级价格与货币（u0→数值，u1→加法能量，u2→乘法能量）
const CURRENCY_NAME = { number: '数值', ae: '加法能量', me: '乘法能量' }
function ascPrice(s, id) {
  const def = getDef(id.toUpperCase())
  return { def, cost: nextCost(def, s), curr: def.curr(s) }
}

function ascIds() {
  return [...U0_IDS, ...U1_IDS, ...U2_IDS].map((id) => id.toLowerCase())
}

function snapshotSlice(s) {
  const up = {}
  for (const id of [...U0_IDS, ...U1_IDS, ...U2_IDS, ...PRIME_KEYS, 'apple3', 'apple4', 'apple5', 'apple6']) {
    up[id] = s.up[id] || 0
  }
  return {
    up,
    apples: JSON.parse(JSON.stringify(s.apples)),
    primesSec: s.primes.sec,
    number: s.res.number, ae: s.res.ae, me: s.res.me,
    runNumber: s.res.run.number, runAe: s.res.run.ae, runMe: s.res.run.me,
    chActive: s.ch.active
  }
}

function towerCut(v, y) {
  v = d(v)
  if (y <= 0 || v.lt(10)) return v
  const h = v.slog(10).sub(y).max(0)
  return tetr(10, h)
}

// u0-1：数值在指数塔削减后 ×(1+U0-3等级)^指数；
// u1-3 / u1-7 / u2-7 提升该指数
function u01Exponent(s) {
  let e = 0.5
  if (s.dil.asc['u1-3']) e += 1 + (s.up['U1-3'] || 0) / 2000
  if (s.dil.asc['u1-7']) e += 1 + (s.up['U1-7'] || 0) / 2000
  if (s.dil.asc['u2-7']) {
    const total = (s.up['U2-3'] || 0) + (s.up['U2-7'] || 0) + (s.up['U2-11'] || 0)
    e += 1 + total / 2000
  }
  return e
}

// 膨胀削减层数：数值/加法能量指数塔 -2 层，乘法能量 -1 层（“这个数的一半”）；
// u2-10（τ1）与 NT2-U4（m）可减弱削减，削减量不低于 0
function dilationCuts(s) {
  const tau1 = s.unlock.nt1 ? d(s.nt1.x).pow(2).mul(3 / (Math.PI * Math.PI)) : ONE
  let tauCut = 0
  if (s.dil.asc['u2-10'] && tau1.gt(1)) tauCut = Math.min(log10(tau1.add(10)).toNumber() / 100, 0.5)
  let nt2Cut = 0
  try { nt2Cut = nt2mod.dilationCut(s) } catch { /* NT2 未就绪 */ }
  return {
    yNum: Math.max(0, 2 - nt2Cut - tauCut),
    yMe: Math.max(0, 1 - nt2Cut / 2 - tauCut / 2)
  }
}

export function enterDilation(s) {
  if (s.dil.active || !s.unlock.dilation) return
  s.dil.snapshot = encode(snapshotSlice(s))
  s.stats.enterDil++

  // u2-4：进入时保留乘法能量（膨胀内公式，log 参数统一 +10，非有限值回退为 0）
  let keepMe = ZERO
  if (s.dil.asc['u2-4']) {
    const inner = log10(d(s.res.me).add(10))
    const outer = log10(inner.add(10)).pow(0.9)
    if (outer.isFinite()) keepMe = ceil(outer)
  }

  // 对数重置：清空第 0/1/2 层全部升级（含加粗）、苹果卡片与生效数（已组成等式永久保留）
  for (const id of [...U0_IDS, ...U1_IDS, ...U2_IDS]) s.up[id] = 0
  // 已组成的加法运算永久保留，重置只让生效数量归零
  s.apples.cards = [1, 2]
  s.apples.active = 0
  for (const v of [3, 4, 5, 6]) s.up[`apple${v}`] = 0
  if (!s.dil.asc['u2-2']) for (const p of PRIME_KEYS) s.up[p] = 0
  s.primes.sec = ZERO

  // 资源重置与存留（对数重置：数值/加法能量/乘法能量存量清零，削减只作用于获取量）
  s.res.number = ONE
  s.res.ae = ZERO
  s.res.me = nmax(keepMe, ZERO)
  s.res.run.number = ONE
  s.res.run.ae = ZERO
  s.res.run.me = ZERO

  // 已升层的升级在新一次膨胀开始时直接保留
  for (const id of ascIds()) if (s.dil.asc[id]) s.up[id.toUpperCase()] = 1

  s.ch.active = null
  s.stats.buyCountInCh3 = 0
  s.dil.active = true
  emit(EVT.TOAST, { text: '进入对数膨胀：给我空间、时间及对数，我就可以创造一个宇宙。' })
}

export function exitDilation(s) {
  if (!s.dil.active || !s.dil.snapshot) { s.dil.active = false; return }
  const snap = decode(s.dil.snapshot)
  const safe = (v, fallback) => { const x = d(v); return x.isNan() ? fallback : x }
  for (const [id, v] of Object.entries(snap.up)) s.up[id] = v
  s.apples = snap.apples
  s.primes.sec = safe(snap.primesSec, ZERO)
  s.res.number = safe(snap.number, ONE)
  s.res.ae = safe(snap.ae, ZERO)
  // u2-4：膨胀外乘法能量保底 ME^0.1+1
  const meSnap = safe(snap.me, ZERO)
  s.res.me = nmax(meSnap, s.dil.asc['u2-4'] ? d(meSnap).pow(0.1).add(1) : meSnap)
  s.res.run.number = safe(snap.runNumber, ONE)
  s.res.run.ae = safe(snap.runAe, ZERO)
  s.res.run.me = safe(snap.runMe, ZERO)
  s.ch.active = snap.chActive
  // 修复膨胀内可能被 log 升级污染成 NaN 的累计值/纪录
  for (const key of ['number', 'ae', 'me', 'ee', 'obs', 'comp']) {
    if (d(s.res.total[key]).isNan()) s.res.total[key] = ZERO
  }
  if (d(s.dil.record).isNan()) s.dil.record = ZERO
  s.dil.active = false
  s.dil.snapshot = null
}

function buyAsc(id) {
  const s = getS()
  if (!s.dil.active || s.dil.asc[id]) return
  const { cost: c, curr } = ascPrice(s, id)
  if (d(s.res[curr]).lt(c)) return
  s.res[curr] = d(s.res[curr]).sub(c)
  s.dil.asc[id] = true
  s.up[id.toUpperCase()] = Math.max(s.up[id.toUpperCase()] || 0, 1)
}

// ---- 膨胀内派生效果 ----
addContributor((der, s) => {
  const asc = (id) => !!s.dil.asc[id]
  // 指数加成
  if (asc('u0-3')) der.comp.addExpExtra += 0.1
  if (asc('u1-2')) der.comp.addExpExtra += 0.08
  if (asc('u2-1')) der.comp.addExpExtra += 0.06
  // u0-2：每个已购 U0 升级使指数 ×1.1
  if (asc('u0-2')) {
    const c0 = U0_IDS.filter((id) => owned(s, id) > 0).length
    der.comp.numPow = der.comp.numPow.mul(d(1.01).pow(c0))
  }
  if (asc('u0-4')) der.comp.aePow = der.comp.aePow.mul(1.1)
  if (asc('u1-8')) der.comp.mePow = der.comp.mePow.mul(1.1)
  // u2-11：膨胀外最高数值的 log10
  if (asc('u2-11') && s.dil.snapshot) {
    const peak = d(decode(s.dil.snapshot).number).add(10)
    const lp = log10(peak)
    if (lp.isFinite() && lp.gt(1)) der.comp.numMultExtra = der.comp.numMultExtra.mul(lp)
  }
  // u2-8：1% 重置预览指数能量（M-LD-4 时 100%）
  if (asc('u2-8')) {
    der.comp.eePassive += s.dil.ms['M-LD-4'] ? 1 : 0.01
  }
  // M-LD-7 / M-LD-8：数值获取数量 ^1000，再次 ^1000（累计 ^1,000,000）
  if (s.dil.ms['M-LD-7']) der.comp.numPow = der.comp.numPow.mul(1e30)
  if (s.dil.ms['M-LD-8']) der.comp.numPow = der.comp.numPow.mul("e1e6")
  // M-LD-4：自动 100% 乘法能量（与乘法重置同一公式）
  if (s.dil.ms['M-LD-4']) {
    der.comp.mePassive += 1
  }
}, 47)

// u2-12：指数能量获取 ^1.1（进入作者故意设置的发散阶段）
addExpGainModifier((s) => (s.dil.asc['u2-12'] ? d(1.1) : 1))

// 指数塔削减只作用于“增量”（获取量）：每秒产出先过塔削再入账，
// 存量在对数重置时清零后正常累积（否则 1e3/1e8 等膨胀里程碑在数学上不可达）；
// 注意 engine 只采纳变换后的负增量，正收益必须改写 der.gain 才能生效
addTransform((s, der, gains, dt) => {
  if (!s.dil.active) return
  const { yNum, yMe } = dilationCuts(s)
  const cutNum = towerCut(der.gain.number, yNum)
  const cutAe = towerCut(der.gain.ae, yNum)
  const cutMe = towerCut(der.gain.me, yMe)
  // u0-1：指数塔削减之后，数值产出 ×(1+U0-3等级)^(0.5+升层指数加成)
  const u01 = s.dil.asc['u0-1']
    ? d(1 + (s.up['U0-3'] || 0)).pow(u01Exponent(s))
    : ONE
  const numOut = cutNum.mul(u01)
  der.gain.number = numOut.div(10)
  der.gain.ae = cutAe
  der.gain.me = cutMe
  gains.number = numOut.mul(dt)
  gains.ae = cutAe.mul(dt)
  gains.me = cutMe.mul(dt)
})

// 膨胀内最高数值纪录
addPostTick((s) => {
  if (!s.dil.active) return
  if (d(s.res.number).gt(s.dil.record)) s.dil.record = d(s.res.number)
})

// ---- M-LD 里程碑 ----
const LD_MS = [
  ['M-LD-1', 1e3, '最大化和自动化购买指数升级的第 3 列'],
  ['M-LD-2', 1e8, '最大化和自动化购买棋盘购买项'],
  ['M-LD-3', 1e16, '最大化和自动化购买数论研究 2 购买项'],
  ['M-LD-4', 1e21, '自动获取 100% 重置时能获得的乘法能量和指数能量'],
  ['M-LD-5', 1e26, '基于计算数据加成生产的观测数据'],
  ['M-LD-6', 1e31, '最后一次改进指数能量获取公式 → log2(x)'],
  ['M-LD-7', 1e40, '数值获取数量 ^1e30'],
  ['M-LD-8', 1e60, '数值获取数量 ^1e1000000']
]
for (const [id, req, eff] of LD_MS) {
  registerWatcher({
    id,
    done: (s) => !!s.dil.ms[id],
    test: (s) => s.dil.active && d(s.res.number).gte(req),
    fire: (s) => { s.dil.ms[id] = true },
    toast: `对数膨胀里程碑 ${id}：${eff}`,
    cls: 'ms'
  })
}

// M-LD 自动化
addAutoBuyer((s) => {
  if (s.dil.ms['M-LD-1']) for (const id of ['U3-3', 'U3-7', 'U3-11', 'U3-15']) buy(id, 'max')
  if (s.dil.ms['M-LD-2']) boardMod.buySquaresMax(s)
  if (s.dil.ms['M-LD-3']) for (const def of nt2Mod.DEFS) buy(def.id, 'max')
})

// ---- 选项卡 ----
addTab({
  id: 'dilation', title: '对数膨胀', parent: 'g3', order: 4,
  show: (s) => owned(s, 'U3-12') > 0,
  mount(root) {
    root.insertAdjacentHTML('beforeend', `
      <h2>对数膨胀</h2>
      <div class="tab-quote">给我空间、时间及对数，我就可以创造一个宇宙。——伽利略</div>
      <div class="tab-hint">进入后进行一次对数重置：重置全部后继、加法、乘法升级（含加粗），数值/加法能量指数塔减去 2 层、乘法能量指数塔减去 1 层；退出后恢复。膨胀内购买的升级会“升层”并在以后的膨胀中保留。</div>`)
    const stateLine = el('div', 'kv', '')
    const enterBtn = el('button', 'special-btn', '进入对数膨胀')
    const exitBtn = el('button', 'btn', '退出对数膨胀')
    enterBtn.addEventListener('click', () => enterDilation(getS()))
    exitBtn.addEventListener('click', () => exitDilation(getS()))
    const actions = el('div', 'apple-actions')
    actions.append(enterBtn, exitBtn)
    root.append(stateLine, actions)

    root.appendChild(el('h3', '', '升层购买项（仅膨胀内可购买）'))
    const grid = el('div', 'ch-grid')
    const refs = ascIds().map((id) => {
      const card = el('div', 'buy-card')
      const title = el('div', 'buy-title', id)
      const desc = el('div', 'buy-desc', ASC_EFFECTS[id])
      const btn = el('button', 'buy-cost', '')
      btn.addEventListener('click', () => buyAsc(id))
      card.append(title, desc, btn)
      grid.appendChild(card)
      return { id, card, btn }
    })
    root.appendChild(grid)

    root.appendChild(el('h3', '', '膨胀里程碑'))
    const msGrid = el('div', 'ch-grid')
    const msRefs = LD_MS.map(([id, req, eff]) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${id} · ${fmt(req)} 膨胀内数值</div><div class="ch-record">${eff}</div>`
      msGrid.appendChild(card)
      return { id, card }
    })
    root.appendChild(msGrid)

    return function (s) {
      stateLine.innerHTML = `状态：${s.dil.active ? '<b style="color:var(--purple)">膨胀中</b>' : '正常'} ｜ 膨胀内最高数值纪录：${fmt(s.dil.record)}（膨胀外指数能量获取 ×纪录^0.5）`
      enterBtn.style.display = s.dil.active ? 'none' : ''
      exitBtn.style.display = s.dil.active ? '' : 'none'
      for (const { id, card, btn } of refs) {
        const ownedAsc = !!s.dil.asc[id]
        const { cost: c, curr } = ascPrice(s, id)
        card.classList.toggle('maxed', ownedAsc)
        card.classList.toggle('afford', s.dil.active && d(s.res[curr]).gte(c))
        btn.disabled = !s.dil.active || ownedAsc || d(s.res[curr]).lt(c)
        btn.textContent = ownedAsc ? '已升层' : `购买 · ${fmt(c)} ${CURRENCY_NAME[curr]}`
      }
      for (const { id, card } of msRefs) card.classList.toggle('done', !!s.dil.ms[id])
    }
  }
})

import { getState as getS } from '../../core/engine.js'
import * as boardMod from './board.js'
import * as nt2Mod from '../research/nt2.js'
