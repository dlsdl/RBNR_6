// g8/combat.js —— 第8层 · 基数：回合制战斗引擎（参考 RBNC）
// 支持：速度排序、命中/闪避、暴击、深度攻击（削减对方生命上限）、吸血、荆棘反弹、
// 未命中后的闪避反击、回复（regeneration）。最多 100 回合。
export function makeActor(name, stats) {
  return {
    name,
    stats: { ...stats, hp: stats.hp ?? stats.maxHp ?? 1 },
    currentMaxHp: stats.maxHp ?? stats.hp ?? 1,
    get isAlive() { return this.stats.hp > 0 },
    calcHitRate(target) {
      const a = (this.stats.hit || 0) + (this.stats.attack || 0)
      const r = a / (a + (target.stats.evasion || 0) * 2)
      return Math.max(0, Math.min(1, r))
    },
    calcDamage(target) {
      const maxHp = Math.max(1, target.currentMaxHp)
      const missing = (maxHp - target.stats.hp) / maxHp
      const tenacity = target.stats.tenacity || 0
      const def = (target.stats.defense || 0) * (1 + tenacity * missing)
      let dmg = Math.max(1, (this.stats.attack || 0) - def)
      const chance = (this.stats.critChance || 0) / (1 + (target.stats.critResist || 0))
      const isCrit = Math.random() < chance
      if (isCrit) dmg = Math.floor(dmg * (1.5 + (this.stats.critDamage || 0)))
      return { damage: dmg, isCrit }
    },
    takeDamage(n) { this.stats.hp = Math.max(0, this.stats.hp - n) },
    heal(n) { this.stats.hp = Math.min(this.currentMaxHp, this.stats.hp + n) }
  }
}

function attack(attacker, target, turn, logs) {
  const hitRate = attacker.calcHitRate(target)
  if (Math.random() < hitRate) {
    const { damage, isCrit } = attacker.calcDamage(target)
    const deepRatio = (attacker.stats.deepAttackRatio || 0) / (1 + (target.stats.deepAttackResist || 0))
    const deep = Math.floor(damage * deepRatio)
    const normal = damage - deep
    target.takeDamage(normal)
    if (deep > 0) {
      target.takeDamage(deep)
      target.currentMaxHp = Math.max(1, target.currentMaxHp - deep)
      if (target.stats.hp > target.currentMaxHp) target.stats.hp = target.currentMaxHp
    }
    const total = normal + deep
    logs.push({
      turn, actor: attacker.name,
      text: `${attacker.name} 攻击 ${target.name}，造成 ${total} 点伤害。${isCrit ? ' [暴击!]' : ''}${deep > 0 ? ` (深度攻击: ${deep})` : ''}`
    })
    const ls = attacker.stats.lifesteal || 0
    if (ls > 0) {
      const h = Math.floor(total * ls)
      if (h > 0) {
        const before = attacker.stats.hp
        attacker.heal(h)
        logs.push({ turn, actor: attacker.name, text: `${attacker.name} 的吸血效果回复了 ${attacker.stats.hp - before} 点血量。` })
      }
    }
    const th = target.stats.thorns || 0
    if (th > 0 && target.isAlive) {
      const dmg = Math.floor((target.stats.attack || 0) * th)
      attacker.stats.hp = Math.max(0, attacker.stats.hp - dmg)
      logs.push({ turn, actor: target.name, text: `${target.name} 的荆棘反弹 ${dmg} 点伤害给 ${attacker.name}。` })
    }
  } else {
    logs.push({ turn, actor: attacker.name, text: `${attacker.name} 攻击 ${target.name}，未命中。` })
    const ca = target.stats.counterAttack || 0
    if (ca > 0 && Math.random() < ca && target.isAlive) {
      const { damage } = target.calcDamage(attacker)
      attacker.takeDamage(damage)
      logs.push({ turn, actor: target.name, text: `${target.name} 的闪避反击对 ${attacker.name} 造成 ${damage} 点伤害！` })
    }
  }
}

// 返回 { winner: 'attacker' | 'target' | null（超时平局）, turns, logs }
export function runBattle(playerName, playerStats, enemyName, enemyStats, opts = {}) {
  const attacker = makeActor(playerName, playerStats)
  const target = makeActor(enemyName, enemyStats)
  const maxTurns = opts.maxTurns ?? 100
  const logs = [{ turn: 0, actor: 'System', text: `${playerName} 对 ${enemyName} 开战。` }]
  let turn = 0
  let ended = false
  const checkEnd = () => {
    if (!attacker.isAlive || !target.isAlive || turn >= maxTurns) { ended = true; return true }
    return false
  }
  while (!ended) {
    turn++
    const order = [attacker, target].sort((a, b) => (b.stats.speed || 0) - (a.stats.speed || 0))
    for (const a of order) {
      if (checkEnd()) break
      if (!a.isAlive) continue
      const regen = a.stats.regeneration || 0
      if (regen > 0) {
        const before = a.stats.hp
        a.heal(regen)
        const healed = a.stats.hp - before
        if (healed > 0) logs.push({ turn, actor: a.name, text: `${a.name} 回复了 ${healed} 点血量。` })
      }
      if (!a.isAlive) continue
      const other = a === attacker ? target : attacker
      attack(a, other, turn, logs)
      if (checkEnd()) break
    }
  }
  let winner = null
  if (!attacker.isAlive && !target.isAlive) winner = 'target'
  else if (attacker.isAlive) winner = target.isAlive ? null : 'attacker'
  else winner = 'target'
  const winnerName = winner === 'attacker' ? attacker.name : (winner === 'target' ? target.name : null)
  logs.push({ turn, actor: 'System', text: winnerName ? `战斗结束，胜利者：${winnerName}。` : `战斗结束，超过 ${maxTurns} 回合，未分胜负。` })
  return { winner, turns: turn, logs }
}
