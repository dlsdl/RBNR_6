// watchers.js —— 成就 / 里程碑 / 永久解锁的统一条件轮询
// w = { id, done(s)->bool, test(s,d)->bool, fire(s,d) }
import { emit, EVT } from './events.js'

const watchers = []

export function registerWatcher(w) {
  watchers.push(w)
  return w
}
export function registerMany(ws) { ws.forEach(registerWatcher) }

export function pollWatchers(s, der) {
  for (const w of watchers) {
    try {
      if (w.done(s)) continue
      if (w.test(s, der)) {
        w.fire(s, der)
        emit(EVT.TOAST, { text: w.toast || w.id, cls: w.cls || '' })
      }
    } catch (e) {
      console.error('[watcher]', w.id, e)
    }
  }
}
