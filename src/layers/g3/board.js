// board.js —— 棋盘麦粒（格数购买、三大麦粒效果、M-CB-1~18 里程碑）
import { d, ONE, ZERO, max as nmax, log10 as slog10, ln as sln } from '../../core/bignum.js'
import { owned } from '../../core/registry.js'
import { addContributor } from '../../core/derived.js'
import { addTab } from '../../ui/tabs.js'
import { registerWatcher } from '../../core/watchers.js'
import { addExpGainModifier } from '../../core/resets.js'
import { el } from '../../ui/dom.js'
import { fmt } from '../../core/format.js'

// 阈值使用字符串构造 Decimal——1e353 及以上超出 JS Number 范围（会变成 Infinity）
export const MILESTONES = [
  ['M-CB-1', '30', '麦粒底数 2→3'],
  ['M-CB-2', '6000', '棋盘格价格公式变得更好 100×2^(购买次数×0.8)'],
  ['M-CB-3', '5e5', '基于格子数加成麦粒底数（+格子数^0.1-1，上限 +2）'],
  ['M-CB-4', '1e8', '指数能量 ×10'],
  ['M-CB-5', '5e14', '麦粒底数 ×log10(指数能量^0.1+10)'],
  ['M-CB-6', '1e24', 'M-CB-5 的效果 ×2'],
  ['M-CB-7', '1e35', '解锁数论研究2中的 τ2B'],
  ['M-CB-8', '1e40', '每个格子使观测数据基础获取 +1'],
  ['M-CB-9', '1e70', '每个行星运动定律使麦粒 ^1.05'],
  ['M-CB-10', '1e88', '基础麦粒公式中的 3 改为 4'],
  ['M-CB-11', '1e224', '棋盘格价格除以计算数据'],
  ['M-CB-12', '1e353', '计算速度 ×2；天文学家提升底数 1.5→2'],
  ['M-CB-13', '5e361', '数值获取数量的指数 ^1.1'],
  ['M-CB-15', '1e387', '天文学家时间速度 ×100'],
  ['M-CB-16', '1e428', '基于观测数据提升棋盘底数'],
  ['M-CB-18', '1e2466', '可购买分数个棋盘格，移除麦粒软上限']
]

const ms = (s, id) => !!s.board.ms[id]

// 可购买的分数步长（M-CB-18）
export function squareStep(s) {
  if (!ms(s, 'M-CB-18')) return 1
  const ee = d(s.res.total.ee)
  if (ee.gte('1e10000000')) return 1 / 16
  if (ee.gte('1e650000')) return 1 / 8
  if (ee.gte('1e21000')) return 1 / 4
  if (ee.gte('1e7500')) return 1 / 2
  return 1
}

// 麦粒底数
export function wheatBase(s) {
  let base = 2
  if (ms(s, 'M-CB-1')) base = 3
  if (ms(s, 'M-CB-10')) base = 4
  let mult = ONE
  if (ms(s, 'M-CB-3')) {
    const add = nmax(d(s.board.squares).pow(0.1).sub(1), 0)
    mult = mult.add(d(Math.min(add.toNumber(), 2)))
  }
  if (ms(s, 'M-CB-5')) {
    const f = slog10(d(s.res.ee).pow(0.1).add(10))
    mult = mult.mul(f.pow(ms(s, 'M-CB-6') ? 2 : 1))
  }
  if (ms(s, 'M-CB-16')) mult = mult.mul(slog10(d(s.res.obs).add(10)).mul(0.01).add(1))
  // NT2-U3：麦粒底数 ×(1+log(m)/10)，m 为数论研究2的有理逼近指数
  if (s.unlock.nt2 && owned(s, 'NT2-U3') > 0) {
    mult = mult.mul(ONE.add(slog10(d(s.nt2.m).add(10)).div(10)))
  }
  return d(base).mul(mult)
}

// 麦粒数量
export function wheat(s) {
  const base = wheatBase(s)
  let w = base.pow(s.board.squares).sub(1)
  if (ms(s, 'M-CB-9')) w = w.pow(d(1.05).pow(s.laws.filter(Boolean).length))
  return { base, wheat: w }
}

// 棋盘格价格
export function squareCost(s) {
  const bought = d(s.board.squares)
  let c
  if (ms(s, 'M-CB-2')) c = d(100).mul(d(2).pow(bought.mul(0.8)))
  else c = d(100).mul(d(2).pow(bought))
  if (ms(s, 'M-CB-11')) c = c.div(nmax(d(s.res.comp), 1))
  return c.max(1)
}

export function buySquares(s, nSteps) {
  const step = squareStep(s)
  // 单步/少量购买直接结算
  for (let i = 0; i < nSteps; i++) {
    const c = squareCost(s)
    if (d(s.res.ee).lt(c)) break
    s.res.ee = d(s.res.ee).sub(c)
    s.board.squares = d(s.board.squares).add(step)
  }
}

// 最大购买：用价格反函数一次算清，代替逐步循环
// 单步价格 c(k)=max(1, 100·2^(rate·(S+k·step))/D)，总价是分段（1 元区 + 等比数列）
export function buySquaresMax(s) {
  const step = d(squareStep(s))
  const rate = ms(s, 'M-CB-2') ? 0.8 : 1
  const D = ms(s, 'M-CB-11') ? nmax(d(s.res.comp), 1) : ONE
  const r = d(2).pow(d(rate).mul(step))
  const rawCost = (S) => d(100).mul(d(2).pow(d(S).mul(rate))).div(D)

  let S = d(s.board.squares)
  let remain = d(s.res.ee)

  // 1 元区：价格被 max(1, …) 压到 1 的步数
  if (rawCost(S).lt(1)) {
    const k0 = sln(D.div(100)).div(sln(2)).div(rate).sub(S).div(step).ceil().max(0)
    const cheap = remain.floor()
    if (k0.gte(cheap)) {
      // 全部预算都花在 1 元区
      s.res.ee = remain.sub(cheap)
      s.board.squares = S.add(cheap.mul(step))
      return
    }
    remain = remain.sub(k0)
    S = S.add(k0.mul(step))
  }

  // 等比区：c0·(r^n-1)/(r-1) ≤ remain
  const c0 = nmax(rawCost(S), 1)
  const k = remain.mul(r.sub(1)).div(c0).add(1)
  let n = k.gt(1) ? sln(k).div(sln(r)).floor() : ZERO
  if (n.lte(0)) {
    // 可能已购买 1 元区，需提交这部分
    s.res.ee = remain
    s.board.squares = S
    return
  }
  let cost = c0.mul(r.pow(n).sub(1)).div(r.sub(1))
  if (cost.gt(remain)) {
    n = n.sub(1)
    if (n.lte(0)) {
      s.res.ee = remain
      s.board.squares = S
      return
    }
    cost = c0.mul(r.pow(n).sub(1)).div(r.sub(1))
  }
  if(s.res.ee.lt("e9e15")) s.res.ee = remain.sub(cost)
  s.board.squares = S.add(n.mul(step))
}

// ---- 麦粒三效果 ----
addContributor((der, s) => {
  if (!s.unlock.board) return
  const { base, wheat: w } = wheat(s)
  der.board.base = base
  der.board.wheat = w
  if (w.lte(0)) return

  // L = log10(麦粒数量 + 1)
  const L = slog10(d(w).add(1))

  // 效果1：数值 ^(1+L/4)，软上限始于指数 2（超出部分的效果倍数 ^1/16）
  let a1 = ONE.add(L.div(4))
  if (a1.gt(2) && !ms(s, 'M-CB-18')) a1 = d(2).mul(a1.div(2).pow(1/16))
  der.comp.numPow = der.comp.numPow.mul(a1)
  if (ms(s, 'M-CB-13')) der.comp.numPow = der.comp.numPow.mul(1.1)

  // 效果2：加法能量 ^(1+L/16)，软上限始于指数 2（超出部分的效果倍数 ^1/16）
  let a2 = ONE
  if (s.dil.active) {
    // 对数膨胀中削弱为 log10(log10(麦粒))；麦粒 <10 时无此加成
    const weak = slog10(slog10(w))
    if (weak.gt(0)) der.comp.aeMult = der.comp.aeMult.mul(weak)
  } else {
    a2 = ONE.add(L.div(16))
    if (a2.gt(2) && !ms(s, 'M-CB-18')) a2 = d(2).mul(a2.div(2).pow(1/16))
    der.comp.aePow = der.comp.aePow.mul(a2)
  }

  // 效果3：乘法能量 ^(1+L/10)，软上限始于指数 2（超出部分的效果倍数 ^1/16）；M-CB-17 效果四次方
  let a3 = ONE.add(L.div(64))
  if (a3.gt(2) && !ms(s, 'M-CB-18')) a3 = d(2).mul(a3.div(2).pow(1/16))
  der.comp.mePow = der.comp.mePow.mul(a3)

  // 供棋盘页面显示当前实际指数
  der.board.a1 = a1
  der.board.a2 = a2
  der.board.a3 = a3
}, 65)


// ---- 里程碑 watcher ----
for (const [id, req, effect] of MILESTONES) {
  registerWatcher({
    id,
    done: (s) => !!s.board.ms[id],
    test: (s) => s.unlock.board && wheat(s).wheat.gte(d(req)),
    fire: (s) => { s.board.ms[id] = true },
    toast: `棋盘里程碑 ${id}：${effect}`,
    cls: 'ms'
  })
}

// ---- 选项卡 ----
addTab({
  id: 'board', title: '棋盘', parent: 'g3', order: 2,
  show: (s) => owned(s, 'U3-4') > 0,
  mount(root) {
    root.insertAdjacentHTML('beforeend', `
      <h2>棋盘麦粒</h2>
      <div class="tab-quote">古时候，有一位国王想要犒赏一位聪明的大臣，奖赏他发明了国际象棋……</div>`)
    const info = el('div', 'kv', '')
    const costBtn = el('button', 'special-btn', '')
    const maxBtn = el('button', 'btn', '购买最大')
    costBtn.addEventListener('click', () => buySquares(getS(), 1))
    maxBtn.addEventListener('click', () => buySquaresMax(getS()))
    const actions = el('div', 'apple-actions')
    actions.append(costBtn, maxBtn)
    root.append(info, actions)
    root.appendChild(el('h3', '', '麦粒里程碑'))
    const msList = el('div', 'ch-grid', '')
    root.appendChild(msList)

    const msRefs = MILESTONES.map(([id, req, eff]) => {
      const card = el('div', 'ch-card')
      card.innerHTML = `<div class="buy-title">${id} · ${fmt(req)} 麦粒</div><div class="ch-record">${eff}</div>`
      msList.appendChild(card)
      return { id, card }
    })

    return function (s, der) {
      const { base, wheat: w } = wheat(s)
      der_board(base, w, s, der, info, costBtn)
      for (const { id, card } of msRefs) card.classList.toggle('done', !!s.board.ms[id])
    }
  }
})

function der_board(base, w, s, der, info, costBtn) {
  const c = squareCost(s)
  const L = slog10(d(w).add(1))
  // 软上限前的原始指数（1+L/k）与实际指数（der.board.a1/a2/a3）
  const raw1 = ONE.add(L.div(4))
  const raw2 = ONE.add(L.div(16))
  const raw3 = ONE.add(L.div(64))
  const a1 = der && der.board.a1 ? der.board.a1 : raw1
  const a2 = der && der.board.a2 ? der.board.a2 : raw2
  const a3 = der && der.board.a3 ? der.board.a3 : raw3
  info.innerHTML =
    `棋盘格：${fmt(s.board.squares)}（步长 ${squareStep(s)}）｜ 麦粒底数：${fmt(base)} ｜ <b>麦粒数量：${fmt(w)}</b>，log(麦粒+1)=${fmt(L)}<br/>`
    + `<b>麦粒对资源的加成：</b>`
    + `数值 ^${fmt(a1)}（^(1+log(麦粒+1)/4)，原始指数 ${fmt(raw1)}；软上限始于 ^2，超出部分的效果倍数 ^1/16）<br/>`
    + `加法能量 ^${fmt(a2)}（^(1+log(麦粒+1)/16)，原始指数 ${fmt(raw2)}；软上限始于 ^2，超出部分的效果倍数 ^1/16）<br/>`
    + `乘法能量 ^${fmt(a3)}（^(1+log(麦粒+1)/64)，原始指数 ${fmt(raw3)}；软上限始于 ^2，超出部分的效果倍数 ^1/16）`
  costBtn.textContent = `购买棋盘格 · ${fmt(c)} 指数能量`
  costBtn.disabled = d(s.res.ee).lt(c)
}

import { getState as getS } from '../../core/engine.js'
