// engine.js —— 游戏主循环、钱包、购买事务、各类 hook 注册
import { d, ZERO, ONE, TEN } from './bignum.js'
import { defaultState } from './state.js'
import { loadGame, saveGame, offlineSeconds } from './save.js'
import { computeDerived, softcap } from './derived.js'
import { pollWatchers } from './watchers.js'
import { applyTimeFrag } from './timefrag.js'
import { performReset } from './resets.js'
import * as reg from './registry.js'
import { bindOrdBuyState } from './ordbuy.js'
import { TICK_DT, AUTOSAVE_INTERVAL, WATCHER_INTERVAL } from './constants.js'

let state = null
let lastDerived = null
const uiHooks = []
let saveTimer = 0
let watchTimer = 0
let lastNow = 0

const producers = []      // (s, d, dt) 研究链增长等
const transforms = []     // (s, d, gains, dt) 对数膨胀指数塔削减等
const postTicks = []      // (s, d, dt) 纪录、天文学家批次过期
const autoBuyers = []     // (s, d) 自动化购买
const timeSpeeds = []     // (s) -> 全局时间倍率（花园等级等）

export function addProducer(fn) { producers.push(fn) }
export function addTransform(fn) { transforms.push(fn) }
export function addPostTick(fn) { postTicks.push(fn) }
// skipFrozen=false 的自动化在第0~3层冻结后继续运行（第4层及以后的系统）
export function addAutoBuyer(fn, skipFrozen = true) { fn.skipFrozen = skipFrozen; autoBuyers.push(fn) }
export function addTimeSpeed(fn) { timeSpeeds.push(fn) }

export function getState() { return state }
export function getDerived() { return lastDerived }
export function onTickUI(fn) { uiHooks.push(fn) }
export function requestReset(type, opts) {
  if (!state) return
  performReset(state, type, lastDerived, opts)
}

// ---- 钱包 ----
function moneyOf(s, key) {
  if (key === 'qol') return d(s.qol.points)
  return d(s.res[key])
}
function spendMoney(s, key, amount) {
  amount = d(amount)
  if (key === 'qol') { s.qol.points = Math.max(0, s.qol.points - amount.toNumber()); return }
  s.res[key] = d(s.res[key]).sub(amount)
}

// ---- 购买 ----
export function buy(id, mode = 'one') {
  const s = state
  const def = reg.get(id)
  if (!def) return
  // 打破无限后第0~3层（含 QoL / 质因数 / 苹果 / 数论研究1~2）保持最大已获得状态
  if (s.ord && s.ord.frozen && /^(U[0-3]-|Uqol|p\d+|apple\d+|NT[12]-)/.test(id)) return
  if (def.unlocked && !def.unlocked(s, lastDerived)) return
  if (reg.roomLeft(def, s) <= 0) return
  if (def.canBuy && !def.canBuy(s, lastDerived)) return
  const key = def.curr(s)
  const money = moneyOf(s, key)
  const n = mode === 'max'
    ? reg.maxAfford(def, s, money)
    : (reg.nextCost(def, s).lte(money) ? 1 : 0)
  if (n <= 0) return
  const cost = reg.sumCost(def, s, reg.owned(s, id), n)
  if (moneyOf(s, key).lt(cost)) return
  spendMoney(s, key, cost)
  s.up[id] = reg.owned(s, id) + n
  if (def.onBuy) def.onBuy(s, n, lastDerived)
  // 挑战3惩罚钩子
  if (s.ch.active === 2 && d(s.res.number).gt(0)) {
    s.stats.buyCountInCh3 += 0.5 * n
  }
}

// ---- 入账 ----
const FLOORS = { number: ONE, ae: ZERO, me: ZERO, ee: ZERO, obs: ZERO, comp: ZERO }
export function credit(s, key, amount) {
  amount = d(amount)
  s.res[key] = d(s.res[key]).add(amount)
  if (key in s.res.run) s.res.run[key] = d(s.res.run[key]).add(amount)
  if (key in s.res.total) s.res.total[key] = d(s.res.total[key]).add(amount)
  // 不低于初始值
  if (d(s.res[key]).lt(FLOORS[key])) s.res[key] = FLOORS[key]
}

// ---- 启动 / 循环 ----
export function start() {
  state = loadGame() || defaultState()
  bindOrdBuyState(state)
  const off = offlineSeconds(state)
  state.meta.lastTick = Date.now()
  if (off > 10) applyOffline(off)

  lastNow = performance.now()
  setInterval(tick, TICK_DT * 1000)
  window.addEventListener('beforeunload', () => {
    if (state.meta.settings.autosave) saveGame(state)
  })
}

function tick() {
  if (!state) return
  const now = performance.now()
  let realDt = (now - lastNow) / 1000
  lastNow = now
  if (!isFinite(realDt) || realDt <= 0) realDt = TICK_DT
  realDt = Math.min(realDt, 1)
  const s = state

  // 时间碎片转化器：按真实时间消耗碎片，得到全局时间加速倍率
  let speed = 1
  for (const fn of timeSpeeds) {
    try { const v = fn(s); if (v > 0) speed *= v } catch (e) { console.error('[timeSpeed]', e) }
  }
  const dt = realDt * applyTimeFrag(s, realDt) * speed

  s.meta.playtime += dt
  s.primes.sec = d(s.primes.sec).add(dt)

  for (const fn of producers) { try { fn(s, null, dt) } catch (e) { console.error('[producer]', e) } }

  const der = computeDerived(s)
  lastDerived = der

  // 毛收益（每秒 × dt）
  const gains = {
    number: d(der.gain.number).mul(dt),
    ae: d(der.gain.ae).mul(dt),
    me: d(der.gain.me).mul(dt),
    ee: d(der.gain.ee).mul(dt),
    obs: d(der.gain.obs).mul(dt),
    comp: d(der.gain.comp).mul(dt)
  }
  for (const fn of transforms) { try { fn(s, der, gains, dt) } catch (e) { console.error('[transform]', e) } }

  // 软上限按每秒速率作用后 ×dt；记录本轮触发的软上限重数（资源栏显示）
  for (const key of ['number', 'ae', 'me', 'ee', 'obs', 'comp']) {
    let crossed = 0
    const cappedRate = softcap(der.gain[key], (n) => { crossed = n; s.unlock.softcapOnce = true })
    s.res.rate[key] = cappedRate
    s.res.softcap[key] = crossed
    let gain = cappedRate.mul(dt)
    if (gains[key].lt(0)) gain = gains[key] // 反转时直接用带符号增量
    if (!gain.eq(0)) credit(s, key, gain)
  }

  for (const fn of postTicks) { try { fn(s, der, dt) } catch (e) { console.error('[postTick]', e) } }
  for (const fn of autoBuyers) {
    if (s.ord.frozen && fn.skipFrozen !== false) continue
    try { fn(s, der) } catch (e) { console.error('[autoBuyer]', e) }
  }

  watchTimer += realDt
  if (watchTimer >= WATCHER_INTERVAL) {
    watchTimer = 0
    pollWatchers(s, der)
  }
  saveTimer += realDt
  if (s.meta.settings.autosave && saveTimer >= AUTOSAVE_INTERVAL) {
    saveTimer = 0
    saveGame(s)
  }
  for (const fn of uiHooks) { try { fn(s, der) } catch (e) { console.error('[ui]', e) } }
}


// ---- 离线（b10 完善：分段近似）----
function applyOffline(seconds) {
  // 分段循环（最多 120 段），跳过 UI 与 watcher
  const seg = Math.min(120, Math.max(1, Math.ceil(seconds / 60)))
  const dt = seconds / seg
  for (let i = 0; i < seg; i++) {
    const s = state
    s.primes.sec = d(s.primes.sec).add(dt)
    for (const fn of producers) { try { fn(s, null, dt) } catch { /* 离线忽略 */ } }
    const der = computeDerived(s)
    for (const key of ['number', 'ae', 'me', 'ee', 'obs', 'comp']) {
      const rate = softcap(der.gain[key])
      const gain = rate.mul(dt)
      if (gain.gt(0)) credit(s, key, gain)
    }
    for (const fn of autoBuyers) { try { fn(s, der) } catch {} }
  }
  state.meta.playtime += seconds
  state._offlineSummary = seconds
}
export function takeOfflineSummary() {
  const t = state._offlineSummary
  delete state._offlineSummary
  return t || 0
}
