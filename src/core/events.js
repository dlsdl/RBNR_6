// events.js —— 微型事件总线（toast、解锁提示、成就通知）
const listeners = Object.create(null)

export function on(evt, fn) {
  (listeners[evt] ||= []).push(fn)
  return () => {
    listeners[evt] = (listeners[evt] || []).filter((f) => f !== fn)
  }
}

export function emit(evt, payload) {
  for (const fn of listeners[evt] || []) {
    try { fn(payload) } catch (e) { console.error('[event]', evt, e) }
  }
}

export const EVT = {
  TOAST: 'toast',           // {text, cls}
  ACHIEVE: 'achieve',       // {title}
  MILESTONE: 'milestone',   // {name}
  UNLOCK: 'unlock'          // {name}
}
