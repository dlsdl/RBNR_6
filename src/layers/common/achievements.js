// achievements.js —— 成就 watcher 装配
import { registerWatcher } from '../../core/watchers.js'
import { ACH_DATA } from '../../data/achievements.js'

for (const a of ACH_DATA) {
  registerWatcher({
    id: `ach-${a.id}`,
    done: (s) => !!s.ach[a.id],
    test: (s, der) => {
      try { return !!a.check(s, der) } catch (e) { return false }
    },
    fire: (s) => { s.ach[a.id] = true },
    toast: `成就解锁：${a.title}`,
    cls: 'ach'
  })
}
