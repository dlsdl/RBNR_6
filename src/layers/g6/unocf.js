// unocf.js —— 第6层 · UNOCF（果报1次后解锁）
// 推演次数每秒 +1；推演效果 ×(log10(推演次数+1)+1)，作用于 BMS速度、推演速度、
// 九头蛇溶液、非递归能量、朊病毒增速。ψ 以超运算等级加成序数获取。
import { M, MONE, MZERO, madd, mmul, mpow, mlog10, mToNum, mfloor, fmtM } from '../../core/metanum.js'
import { addProducer, getState } from '../../core/engine.js'
import { addOrdMult, BO_LIMIT } from '../../core/ordinal.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { emit, EVT } from '../../core/events.js'

export function resetUnocf(s) {
  s.unocf = { started: false, count: MZERO, cof: [MZERO, MZERO, MZERO, MZERO] }
}

export function effect(s) {
  return madd(MONE, mlog10(madd(s.unocf.count, 1)))
}
export function effectNum(s) {
  const n = mToNum(effect(s))
  return isFinite(n) && n > 0 ? n : 1
}
// 第五效果：朊病毒增长速度指数（NT5-BMS 引理3 ×30000）
export function prionEffectNum(s) {
  return effectNum(s) * (s.nt5.bmsLem && s.nt5.bmsLem[2] ? 30000 : 1)
}

function cofBonus(s) {
  const sum = madd(madd(madd(s.unocf.cof[0], s.unocf.cof[1]), s.unocf.cof[2]), s.unocf.cof[3])
  return madd(MONE, mlog10(madd(sum, 1)))
}

addProducer((s, _d, dt) => {
  if (!s.gb || s.gb.count < 1 || !s.unocf.started) return
  const rate = mmul(effect(s), cofBonus(s))
  s.unocf.count = madd(s.unocf.count, mmul(rate, dt))
  // 二级以上共尾度会每秒自动生成低一级共尾度
  for (let i = 3; i >= 1; i--) {
    if (s.unocf.cof[i].gt(0)) s.unocf.cof[i - 1] = madd(s.unocf.cof[i - 1], dt)
  }
})

// ---- 共尾度 ----
const COF = [
  { name: '1级共尾度', src: () => 'count', costMult: 1, desc: '加成 UNOCF 推演次数' },
  { name: '2级共尾度', src: () => 'cof0', costMult: 10, desc: '加成推演次数与1级共尾度获取' },
  { name: '3级共尾度', src: () => 'cof1', costMult: 100, desc: '加成推演次数与1/2级共尾度获取' },
  { name: 'ω级共尾度', src: () => 'cof2', costMult: 1000, desc: '加成推演次数与1/2/3级共尾度获取' }
]
function cofMoney(s, i) {
  return i === 0 ? s.unocf.count : s.unocf.cof[i - 1]
}
function cofCost(n, i) { return mmul(M(COF[i].costMult), mpow(n, 2)) }
function cofGain(n) { return mpow(M(2), mpow(n, 1.5)) }

function bestN(s, i) {
  const money = cofMoney(s, i)
  let n = 0
  // 成本 2^(n²)，n 很小（推演次数按当前量级取最高可负担）
  let lo = 0, hi = 1
  while (hi < 1e6 && cofCost(hi, i).lte(money)) hi *= 2
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (cofCost(mid, i).lte(money)) { n = mid; lo = mid + 1 } else hi = mid - 1
  }
  return n
}

function buyCof(s, i) {
  const n = bestN(s, i)
  if (n <= 0) return
  const money = cofMoney(s, i)
  if (money.lt(cofCost(n, i))) return
  if (i === 0) s.unocf.count = madd(s.unocf.count, cofCost(n, i).neg())
  else s.unocf.cof[i - 1] = madd(s.unocf.cof[i - 1], cofCost(n, i).neg())
  let gain = cofGain(n)
  // 高一级共尾度加成低一级获取
  const next = i + 1 < 4 ? s.unocf.cof[i + 1] : MZERO
  if (next.gt(0)) gain = mmul(gain, madd(MONE, mlog10(madd(next, 1))))
  s.unocf.cof[i] = madd(s.unocf.cof[i], gain)
  emit(EVT.TOAST, { text: `${COF[i].name} +${fmtM(gain)}` })
}

// ---- ψ（超运算等级） ----
const PSI = [
  { name: 'Ω', req: 1, method: 'megote', lvl: 'ω²+1' },
  { name: 'I', req: 4, method: 'multimegote', lvl: 'ω²+2' },
  { name: 'M', req: 16, method: 'aperimegote', lvl: 'ω²+ω' },
  { name: 'N', req: 256, method: 'aperimegoexpande', lvl: 'ω²+ω2' },
  { name: 'K', req: 65536, method: 'megoaperionate', lvl: 'ω²2' },
  { name: 'L', req: 4294967296, method: 'aperigigote', lvl: 'ω²2+ω' },
  { name: 'T', req: 18446744073709551616, method: 'gigoaperionate', lvl: 'ω²3' },
  { name: 'X', req: 3.402823669209385e38, method: 'gigoaperionate', lvl: 'ω²3+ω' },
  { name: 'C', req: 1.157920892373162e77, method: 'aperiatote', lvl: 'ω³' }
]

function highestPsi(s) {
  let hit = null
  for (const p of PSI) {
    if (mToNum(s.unocf.count) >= p.req) hit = p
  }
  return hit
}

let _psiCache = { at: 0, key: '', value: MONE }
export function psiMult(s) {
  if (!s.gb || s.gb.count < 1 || s.ord.value.lte(0)) return MONE
  const hit = highestPsi(s)
  if (!hit) return MONE
  const now = performance.now()
  const key = `${fmtM(s.ord.value, 4)}|${fmtM(s.unocf.count)}|${hit.name}`
  if (now - _psiCache.at < 250 && _psiCache.key === key) return _psiCache.value
  let v = MONE
  try {
    const arg = madd(mToNum(s.unocf.count) / hit.req >= 1 ? M(s.unocf.count).div(hit.req) : MONE, 0)
    v = M(s.ord.value)[hit.method](arg)
  } catch { v = MONE }
  _psiCache = { at: now, key, value: v }
  return v
}
addOrdMult((s) => psiMult(s))

// ---- 选项卡 ----
addTab({
  id: 'unocf', title: 'UNOCF', parent: 'g6', order: 4,
  show: (s) => s.gb.count >= 1,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>UNOCF</h2><div class="tab-quote">一个长得像 OCF 的序数记号，直接讨论折叠性质。</div>')
    const info = el('div', 'kv', '')
    const startBtn = el('button', 'special-btn', '开启 UNOCF 推演')
    startBtn.addEventListener('click', () => {
      const s = getState()
      if (s.ord.value.lt(BO_LIMIT)) return
      s.unocf.started = true
      emit(EVT.TOAST, { text: 'UNOCF 推演已开启。', cls: 'ms' })
    })
    root.append(info, startBtn)
    root.appendChild(el('h3', '', '推演效果'))
    const eff = el('div', 'kv', '')
    root.appendChild(eff)
    root.appendChild(el('h3', '', '共尾度'))
    const grid = el('div', 'ch-grid')
    const refs = COF.map((c, i) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${c.name}</div><div class="ch-record"></div>`
      const btn = el('button', 'btn', '转化')
      btn.addEventListener('click', () => buyCof(getState(), i))
      card.appendChild(btn)
      grid.appendChild(card)
      return { i, c, card, record: card.querySelector('.ch-record'), btn }
    })
    root.appendChild(grid)
    root.appendChild(el('h3', '', 'ψ（超运算加成）'))
    const psiInfo = el('div', 'kv', '')
    root.appendChild(psiInfo)

    return (s) => {
      const count = s.unocf.count
      info.innerHTML = `UNOCF 推演次数：<b>${fmtM(count)}</b> ｜ 状态：${s.unocf.started ? '推演中（+1/秒）' : '未开启'}<br/>`
        + `开启需求：序数值 ≥ 4{ω²}4 = <b>${fmtM(BO_LIMIT)}</b>`
      startBtn.disabled = s.unocf.started || s.ord.value.lt(BO_LIMIT)
      startBtn.textContent = s.unocf.started ? '推演进行中' : '开启 UNOCF 推演'
      eff.innerHTML = `推演效果倍率：×<b>${fmtM(effect(s))}</b>（log₁₀(推演次数+1)+1）<br/>`
        + `1. BMS 维度速度 ｜ 2. UNOCF 推演速度 ｜ 3. 九头蛇溶液获取<br/>`
        + `4. 非递归能量获取 ｜ 5. 朊病毒增长速度指数${s.nt5.bmsLem[2] ? '（×30000）' : ''}`
      for (const r of refs) {
        const money = cofMoney(s, r.i)
        const n = bestN(s, r.i)
        r.record.innerHTML = `当前：<b>${fmtM(s.unocf.cof[r.i])}</b><br/>`
          + `最高可转化 n=${n}，消耗 ${fmtM(cofCost(Math.max(1, n), r.i))}，获得 ${fmtM(cofGain(Math.max(1, n)))}`
        r.btn.disabled = n <= 0
        r.btn.textContent = `转化（+${fmtM(cofGain(Math.max(1, n)))}）`
      }
      const hit = highestPsi(s)
      psiInfo.innerHTML = hit
        ? `当前 ψ：<b>${hit.name}</b>（${hit.lvl} 级运算），序数乘数 ×${fmtM(psiMult(s))}`
        : '当前 ψ：无（推演次数未达到 Ω 的 1 点需求）'
    }
  }
})
