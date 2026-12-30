// g4/cycle.js —— 第4层 · 循环子选项卡（果报 / 奇点 / 无限 / 升级天）
import { d } from '../../core/bignum.js'
import { M, fmtM } from '../../core/metanum.js'
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState as getS } from '../../core/engine.js'
import { emit, EVT } from '../../core/events.js'
import { ordinalCNF, baseOf, ordGain } from '../../core/ordinal.js'
import { tableOrdText } from './bms.js'
import {
  REQUIRE, DAY_LIST, DAY_DESC, DAY_KEEP, grantMax,
  canGuobao, doGuobao, playGuobaoAnimation, startSingularity, breakInfinity, setRenameHandler, singularityRate,
  canSecondSingularity, startSecondSingularity, singEnergyText
} from './core.js'

let renamed = false
function renameTabs() {
  if (renamed) return
  renamed = true
  addTab({ id: 'g4', title: '序数', order: 5, show: (s) => s.unlock.singularity, mount: () => () => {} })
  addTab({ id: 'cycle', title: '循环', parent: 'g4', order: 1, show: (s) => s.unlock.singularity, mount: cycleMount })
}
setRenameHandler(renameTabs)

function cycleMount(root) {
  root.insertAdjacentHTML('beforeend',
    '<h2>循环</h2><div class="tab-quote">没有人可以把我们从这片康托尔创造的乐园中驱逐出去。——大卫·希尔伯特</div>')
   
  // 果报（打破无限后显示）
  const gbBox = el('div', '')
  gbBox.appendChild(el('h3', '', '果报（果糕）'))
  const gbDesc = el('div', 'tab-hint', '¶此间便是尽头之路¶<br />达到记号的极限之后，证明记号的良序性，即可来此获得启示<br />……以期获得更恐怖的力量……')
  const gbBtn = el('button', 'special-btn', '果报：获得启示……')
  gbBtn.addEventListener('click', () => {
    const s = getS()
    if (!canGuobao(s)) return
    playGuobaoAnimation(() => {
      const st = getS()
      if (canGuobao(st)) doGuobao(st)
    })
  })
  gbBox.append(gbDesc, gbBtn)
  root.appendChild(gbBox)
  
  // 奇点启动（未启动时）
  const startBox = el('div', '')
  startBox.innerHTML = `<div class="tab-hint">启动奇点生成器后每秒生产 2^(循环次数) 奇点能量，使数值/加法能量/乘法能量/指数能量获取 ^tetr(10, 奇点能量)。</div>`
  const startBtn = el('button', 'special-btn', '启动奇点生成器')
  startBtn.addEventListener('click', () => {
    const s = getS()
    if (s.ord.broken) startSecondSingularity(s)
    else startSingularity(s)
  })
  startBox.appendChild(startBtn)
  root.appendChild(startBox)

  // 奇点生成器状态（始终显示）
  const singLine = el('div', 'kv', '')
  root.appendChild(singLine)

  // 序数（第一次到达无限后显示）
  const ordBox = el('div', '')
  const ordLine = el('div', 'kv', '')
  ordBox.appendChild(ordLine)
  root.appendChild(ordBox)

  // 无限（第一次到达无限后显示）
  const infBox = el('div', '')
  const infLine = el('div', 'kv', '')
  const breakBtn = el('button', 'special-btn', '打破无限')
  breakBtn.addEventListener('click', () => breakInfinity(getS()))
  infBox.append(infLine, breakBtn)
  root.appendChild(infBox)

  // 升级天（第一次到达无限后显示）
  const daysBox = el('div', '')
  daysBox.appendChild(el('h3', '', '升级天（0~9 重天）'))
  const daysGrid = el('div', 'buy-grid')
  daysGrid.style.setProperty('--cols', '5')
  const dayRefs = DAY_LIST.map((id, i) => {
    const card = el('div', 'buy-card')
    const title = el('div', 'buy-title', `Uqol6${i} · 升级天 ${i}`)
    const desc = el('div', 'buy-desc', DAY_DESC[id])
    const btn = el('button', 'buy-cost', '')
    btn.addEventListener('click', () => buyDay(getS(), id))
    card.append(title, desc, btn)
    daysGrid.appendChild(card)
    return { id, card, btn }
  })
  daysBox.appendChild(daysGrid)
  root.appendChild(daysBox)

  // 显示设置：打破无限后可隐藏第0~3层选项卡与子选项卡
  const hideBox = el('div', '')
  hideBox.appendChild(el('h3', '', '显示设置'))
  const hideBtn = el('button', 'btn', '隐藏 0~3 层选项卡')
  hideBtn.addEventListener('click', () => {
    const s = getS()
    s.meta.settings.hide03 = !s.meta.settings.hide03
  })
  hideBox.appendChild(hideBtn)
  root.appendChild(hideBox)

  return function (s) {
    // 奇点启动盒
    startBox.style.display = s.ord.sing ? 'none' : ''
    startBtn.disabled = d(s.res.number).lt(REQUIRE)
    // 策划案：第一次到达无限前只显示奇点生成器/能量；到达无限后显示序数、无限、升级天；打破无限后显示果报
    const afterInf = s.ord.inf >= 1
    gbBox.style.display = s.ord.broken ? '' : 'none'
    ordBox.style.display = afterInf ? '' : 'none'
    infBox.style.display = afterInf ? '' : 'none'
    daysBox.style.display = afterInf ? '' : 'none'
    hideBox.style.display = s.ord.broken ? '' : 'none'
    hideBtn.textContent = s.meta.settings.hide03 ? '显示 0~3 层选项卡' : '隐藏 0~3 层选项卡'
    // 果报
    const gbOk = canGuobao(s)
    gbBtn.disabled = !gbOk
    gbBtn.textContent = gbOk ? '果报：获得启示……'
      : (!s.gb.unlocked ? '果报：尚未解锁'
        : (s.gb.count === 0 ? '果报：条件未满足（需证明 prss 良序性并到达记号极限 4↑↑4 序数值）'
          : (s.gb.count === 1 ? '果报：条件未满足（需证明 BMS 良序性并到达记号极限 4{ω^ω}4 序数值）'
            : (s.gb.count === 2 ? '果报：条件未满足（需证明 iblp 良序性并到达记号极限 4{ω^ω^ω}4 序数值）'
              : (s.gb.count === 3 ? '果报：条件未满足（需证明 FOS 良序性并到达记号极限 4{ε₀}4 序数值）'
                : '果报：后续内容仍在开发中')))))
    // 奇点
    if (s.ord.broken) {
      const secondDone = (s.ord.singRestarts || 0) >= 1
      startBtn.disabled = secondDone || !canSecondSingularity(s)
      startBtn.textContent = secondDone ? '奇点生成器（第二次启动已完成）' : '第二次启动奇点生成器（价格：ω2奇点能量）'
    } else {
      startBtn.disabled = d(s.res.number).lt(REQUIRE)
      startBtn.textContent = '启动奇点生成器(价格：1.000F4数值)'
    }
    const singStatus = s.ord.broken
      ? '已停止<br/>——在跨越有限与无限的界限之后，奇点生成器停止了。下一次启动会是什么时候？在一切的毁灭尽头，将迎来更灿烂的新生。序数的世界欢迎你的到来。'
        + ((s.ord.singRestarts || 0) >= 1
          ? '<br/><b>已第二次启动奇点生成器，大基数宇宙已展开（第8层 · 基数）。</b>'
          : (canSecondSingularity(s) ? '<br/><b>条件已满足：可以第二次启动奇点生成器，解锁基数层。</b>' : '<br/>第二次启动条件：完成第 4 次果报，奇点能量达到 ω2。'))
      : (s.ord.sing ? `运行中（+${fmtM(M(singularityRate(s)))}/秒）` : '未启动')
    singLine.innerHTML = `<div class="tab-text">奇点能量：${s.ord.singOmega ? `<b>${singEnergyText(s)}</b>` : fmtM(M(s.ord.singEnergy))} ｜ 状态：${singStatus}</div>`
    // 序数（ε₀ 之前为康托尔标准型；之后按策划案打表的“普通序数表示”）
    ordLine.innerHTML = `你有<b>${tableOrdText(s.ord.value) || ordinalCNF(s)}</b>序数 <br/>`
      + `序数值：<b>${fmtM(s.ord.value)}</b> <br/>`
      + (s.ord.broken ? `每秒获得序数值：<b>${fmtM(ordGain(s))}</b>` : '打破无限后序数值开始每秒自动增长')
    // 无限
    const daysBought = DAY_LIST.filter((id) => s.ord.days[id]).length
    infLine.innerHTML = `已到达 <b>${s.ord.inf}</b> 次无限 <br/> 资源获取倍率：<b>×${fmtM(M(Math.pow(2, Math.min(s.ord.inf, 10))))}</b>（上限 ×1024）<br/>`
      + `升级天：已购 <b>${daysBought}/10</b>，可购买 <b>${Math.max(0, Math.min(s.ord.inf, 10) - daysBought)}</b> 个`
    breakBtn.style.display = s.ord.broken ? 'none' : ''
    breakBtn.disabled = !(s.ord.inf >= 10 && daysBought >= 10)
    breakBtn.textContent = s.ord.broken ? '无限已打破'
      : (s.ord.inf >= 10 && daysBought >= 10 ? '打破无限' : '打破无限（需 10 次无限且买完 10 个升级天）')
    // 升级天
    for (const r of dayRefs) {
      const has = !!s.ord.days[r.id]
      const can = !has && daysBought < Math.min(s.ord.inf, 10)
      r.card.classList.toggle('maxed', has)
      r.btn.disabled = !can
      r.btn.textContent = has ? '已获得' : (can ? '获得' : `第 ${s.ord.inf+1} 次无限后可购买`)
    }
  }
}

// ---------- 升级天 ----------
function buyDay(s, id) {
  if (s.ord.days[id]) return
  const bought = DAY_LIST.filter((x) => s.ord.days[x]).length
  if (bought >= Math.min(s.ord.inf, 10)) return
  s.ord.days[id] = true
  for (const k of DAY_KEEP[id]) grantMax(s, k)
  emit(EVT.TOAST, { text: `获得升级天：${DAY_DESC[id]}`, cls: 'ms' })
}

addTab({ id: 'cycle', title: '???', parent: 'g4', order: 1, show: (s) => s.unlock.singularity, mount: cycleMount })
