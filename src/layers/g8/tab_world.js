// g8/tab_world.js —— 第8层 · 基数：大基数世界选项卡（地图 / 探索 / 守卫 / 领主 / 商店 / 采集点）
import { addTab } from '../../ui/tabs.js'
import { el } from '../../ui/dom.js'
import { getState } from '../../core/engine.js'
import { fmt } from '../../core/format.js'
import { emit, EVT } from '../../core/events.js'
import { ITEMS, itemName, countItem } from './items.js'
import {
  MAPS, mapUnlocked, exploreRemain, maxExploreBatch, startExplore,
  guardCleared, guardAttemptsLeft, challengeGuard, lordDefeated, lordAttemptsLeft, challengeLord,
  shopDiscount, shopStockLeft, shopPrice, buyShopItem, gatherLeft, doGather, rewardsText
} from './world.js'

function rewardLabel(e) {
  const nm = itemName(e.id)
  if (e.mode === 'fixed') return `${nm}×${e.n}`
  if (e.mode === 'range') return `${nm} ${e.min}-${e.max}`
  const p = e.chance * 100
  return `${nm} ${p % 1 === 0 ? p.toFixed(0) : p.toFixed(1)}%`
}

function statsLabel(st) {
  return `HP ${fmt(st.hp)} ｜ 攻击 ${fmt(st.attack)} ｜ 防御 ${fmt(st.defense)} ｜ 速度 ${fmt(st.speed)} ｜ 命中 ${fmt(st.hit)} ｜ 闪避 ${fmt(st.evasion)}`
}

addTab({
  id: 'world', title: '大基数世界', parent: 'g8', order: 4,
  show: (s) => s.unlock.cardinal,
  mount(root) {
    root.insertAdjacentHTML('beforeend',
      '<h2>大基数世界</h2>'
      + '<div class="tab-hint">荒原的三界：遗古界、灵识界、空明界。探索获得材料与共联晶体；'
      + '击败守卫解锁下一界；击败领主 Hydra 成为此界领主后开放采集点并领取特殊装备。'
      + '每日 0 点重置探索次数、挑战次数、商店库存/折扣与采集时间。</div>')

    let selectedMap = '1-1'
    let lastBattle = null

    // 地图选择
    const tabRow = el('div', 'map-tabs')
    root.appendChild(tabRow)

    // 战斗结果（共享）
    const battleBox = el('div', 'battle-log')
    battleBox.style.display = 'none'
    root.appendChild(battleBox)

    function handleBattle(res, m) {
      if (!res) return
      if (res.error) {
        emit(EVT.TOAST, { text: res.error })
        return
      }
      lastBattle = { mapId: m.id, mapName: m.name, ...res }
    }

    const sections = MAPS.map((m) => {
      const sec = el('div', '')
      const info = el('div', 'kv', '')
      sec.appendChild(info)

      const btnRow = el('div', 'buy-row')
      const guardBtn = el('button', 'special-btn', '挑战守卫')
      const lordBtn = el('button', 'special-btn', '挑战领主 Hydra')
      guardBtn.addEventListener('click', () => handleBattle(challengeGuard(getState(), m.id), m))
      lordBtn.addEventListener('click', () => handleBattle(challengeLord(getState(), m.id), m))
      btnRow.append(guardBtn, lordBtn)
      sec.appendChild(btnRow)

      const traits = el('div', 'kv', '')
      sec.appendChild(traits)

      // 探索
      sec.appendChild(el('h3', '', '探索'))
      const exploreInfo = el('div', 'kv', '')
      const exRow = el('div', 'buy-row')
      const ex1Btn = el('button', 'btn', '探索 1 次')
      const ex10Btn = el('button', 'btn', '探索 10 次')
      ex1Btn.addEventListener('click', () => {
        const r = startExplore(getState(), m.id, 1)
        emit(EVT.TOAST, { text: r.msg, cls: r.ok ? 'ms' : '' })
      })
      ex10Btn.addEventListener('click', () => {
        const r = startExplore(getState(), m.id, maxExploreBatch(getState(), m.id))
        emit(EVT.TOAST, { text: r.msg, cls: r.ok ? 'ms' : '' })
      })
      exRow.append(ex1Btn, ex10Btn)
      const exploreLast = el('div', 'kv', '')
      const rewardsInfo = el('div', 'kv', '')
      rewardsInfo.innerHTML = `探索奖励：${m.rewards.map(rewardLabel).join('、')}`
      sec.append(exploreInfo, exRow, exploreLast, rewardsInfo)

      // 商店
      sec.appendChild(el('h3', '', '本界商店'))
      const shopInfo = el('div', 'kv', '')
      sec.appendChild(shopInfo)
      const shopRefs = m.shop.map((entry) => {
        const row = el('div', 'buy-row')
        const desc = el('div', 'kv', '')
        desc.style.flex = '1'
        const btn = el('button', 'btn', '购买')
        btn.addEventListener('click', () => {
          const r = buyShopItem(getState(), m.id, entry.id)
          emit(EVT.TOAST, { text: r.msg, cls: r.ok ? 'ms' : '' })
        })
        row.append(desc, btn)
        sec.appendChild(row)
        return { entry, desc, btn }
      })

      // 采集点
      sec.appendChild(el('h3', '', '采集点'))
      const gatherInfo = el('div', 'kv', '')
      const gRow = el('div', 'buy-row')
      const g1Btn = el('button', 'btn', '开采 1 小时')
      const gAllBtn = el('button', 'btn', '开采全部剩余时间')
      g1Btn.addEventListener('click', () => {
        const r = doGather(getState(), m.id, 1)
        emit(EVT.TOAST, { text: r.msg, cls: r.ok ? 'ms' : '' })
      })
      gAllBtn.addEventListener('click', () => {
        const r = doGather(getState(), m.id, gatherLeft(getState(), m.id))
        emit(EVT.TOAST, { text: r.msg, cls: r.ok ? 'ms' : '' })
      })
      gRow.append(g1Btn, gAllBtn)
      sec.append(gatherInfo, gRow)

      root.appendChild(sec)
      return { m, sec, info, guardBtn, lordBtn, traits, exploreInfo, ex1Btn, ex10Btn, exploreLast, shopInfo, shopRefs, gatherInfo, g1Btn, gAllBtn }
    })

    // 地图切换按钮
    const mapBtns = MAPS.map((m) => {
      const b = el('button', 'btn ch-btn', m.name)
      b.addEventListener('click', () => { selectedMap = m.id })
      tabRow.appendChild(b)
      return { m, b }
    })

    return function update(s) {
      // 地图标签
      for (const { m, b } of mapBtns) {
        b.classList.toggle('chosen', selectedMap === m.id)
        b.textContent = mapUnlocked(s, m.id) ? m.name : `${m.name}（未解锁）`
      }
      // 战斗结果
      if (lastBattle) {
        battleBox.style.display = ''
        const win = lastBattle.winner === 'attacker'
        const title = win ? '挑战成功' : (lastBattle.winner === 'target' ? '挑战失败' : '未分胜负（回合耗尽）')
        const color = win ? 'var(--green)' : (lastBattle.winner === 'target' ? 'var(--red)' : 'var(--dim)')
        const kind = lastBattle.kind === 'lord' ? '领主 Hydra' : '守卫'
        battleBox.innerHTML = `<b style="color:${color}">${title}</b> ｜ 总回合数：${lastBattle.turns} ｜ ${lastBattle.mapName} · ${kind}`
          + (lastBattle.reward ? ` ｜ 奖励：${lastBattle.reward.replace(/^，/, '')}` : '')
          + `<div class="battle-log-inner">${lastBattle.logs.map((l) => `第${l.turn}回合 [${l.actor}] ${l.text}`).join('<br/>')}</div>`
      } else {
        battleBox.style.display = 'none'
      }

      for (const r of sections) {
        const m = r.m
        r.sec.style.display = selectedMap === m.id ? '' : 'none'
        if (selectedMap !== m.id) continue
        const unlocked = mapUnlocked(s, m.id)
        const cleared = guardCleared(s, m.id)
        const isLord = lordDefeated(s, m.id)
        r.info.innerHTML = `<b>${m.name}</b> ｜ 守卫：<b>${cleared ? '已通关' : (unlocked ? '未通关' : '未解锁')}</b>`
          + ` ｜ 领主 Hydra：<b>${isLord ? '已击败（你是本界领主）' : '未击败'}</b><br/>`
          + (unlocked
            ? `守卫挑战剩余：<b>${guardAttemptsLeft(s, m.id)}/5</b> ｜ 领主挑战剩余：<b>${lordAttemptsLeft(s, m.id)}/5</b>`
            : `需先通关上一界守卫（${m.guardRotation > 1 ? '上一界' : '无'}）`)
        r.guardBtn.disabled = !unlocked || (!cleared && guardAttemptsLeft(s, m.id) <= 0)
        r.guardBtn.textContent = cleared ? '再战守卫（不消耗次数）' : `挑战守卫（剩余 ${guardAttemptsLeft(s, m.id)}/5）`
        r.lordBtn.disabled = !unlocked || lordAttemptsLeft(s, m.id) <= 0
        r.lordBtn.textContent = `挑战领主 Hydra（剩余 ${lordAttemptsLeft(s, m.id)}/5）`
        r.traits.innerHTML = `守卫：${statsLabel(m.guardian)}${m.guardian.traits.length ? ` ｜ 特性：${m.guardian.traits.join('、')}` : ''}<br/>`
          + `领主：${statsLabel(m.lord)}${m.lord.traits.length ? ` ｜ 特性：${m.lord.traits.join('、')}` : ''}`

        // 探索
        const remain = exploreRemain(s, m.id)
        const ex = s.card.explore
        const exploringHere = ex.remain > 0 && ex.mapId === m.id
        const exMap = MAPS.find((x) => x.id === ex.mapId)
        r.exploreInfo.innerHTML = `每次时长：<b>${m.duration}</b> 秒（可一次探索至多 10 次，时长累加）`
          + ` ｜ 今日剩余次数：<b>${unlocked ? remain : 0}/${m.maxTimes}</b><br/>`
          + (ex.remain > 0
            ? `<b>探索中：${exMap ? exMap.name : ex.mapId} · ${ex.mag} 次 · 剩余 ${Math.max(0, ex.remain).toFixed(1)} 秒</b>`
            : (unlocked ? '当前没有进行中的探索。' : '地图尚未解锁。'))
        const batch = unlocked ? maxExploreBatch(s, m.id) : 0
        r.ex1Btn.disabled = !unlocked || ex.remain > 0 || remain <= 0
        r.ex10Btn.disabled = !unlocked || ex.remain > 0 || batch <= 0
        r.ex10Btn.textContent = `探索 ${batch > 0 ? batch : 10} 次`
        const last = s.card.explore.last
        r.exploreLast.innerHTML = last && last.mapId === m.id
          ? `上次探索收获：${rewardsText(last.rewards)}`
          : ''

        // 商店
        const disc = shopDiscount(s, m.id)
        const crystals = countItem(s, 'linkedCrystal')
        r.shopInfo.innerHTML = `折扣：<b>×${disc.toFixed(2)}</b> ｜ 共联晶体：<b>${fmt(crystals)}</b>`
        for (const sr of r.shopRefs) {
          const e = sr.entry
          const left = shopStockLeft(s, e)
          const price = shopPrice(s, m.id, e)
          sr.desc.innerHTML = `${itemName(e.itemId)} ×${e.count} ｜ 价格：<b>${price}</b> 共联晶体 ｜ 库存：${left}/${e.stock}`
          sr.btn.disabled = !unlocked || left <= 0 || crystals < price
          sr.btn.textContent = left <= 0 ? '已售罄' : '购买'
        }

        // 采集点
        const gl = gatherLeft(s, m.id)
        const prod = m.gather.items.map((it) => `${itemName(it.id)} ${it.perHour}/h`).join('、')
        r.gatherInfo.innerHTML = isLord
          ? `产量：${prod} ｜ 今日剩余时间：<b>${gl}/6</b> 小时 ｜ 你已经向领主（你自己）申请了本界采集点。`
          : `产量：${prod} ｜ 今日剩余时间：0/6 小时 ｜ 需要先击败本界领主 Hydra 才能开采。`
        r.g1Btn.disabled = !isLord || gl <= 0
        r.gAllBtn.disabled = !isLord || gl <= 0
        r.gAllBtn.textContent = `开采全部剩余时间（${gl} 小时）`
      }
    }
  }
})
