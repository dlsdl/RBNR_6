// postguobao.js —— 果报后解锁的选项卡占位（策划案标注“后续内容仍在开发中”）
// 第1次果报解锁：BMS、加速器、UNOCF；第2次：iblp、精炼、非递归BMS；第3次：FOS、苏醒、稳定序数
import { addTab } from '../ui/tabs.js'

const STUBS = [
  { id: 'bms', title: 'BMS', parent: 'g4', order: 3, min: 1, quote: 'BMS（果报1次后解锁）' },
  { id: 'iblp', title: 'iblp', parent: 'g4', order: 4, min: 2, quote: 'iblp（果报2次后解锁）' },
  { id: 'fos', title: 'FOS', parent: 'g4', order: 5, min: 3, quote: 'FOS（果报3次后解锁）' },
  { id: 'accel', title: '加速器', parent: 'g5', order: 3, min: 1, quote: '加速器（果报1次后解锁）' },
  { id: 'refine', title: '精炼', parent: 'g5', order: 4, min: 2, quote: '精炼（果报2次后解锁）' },
  { id: 'awaken', title: '苏醒', parent: 'g5', order: 5, min: 3, quote: '苏醒（果报3次后解锁）' },
  { id: 'unocf', title: 'UNOCF', parent: 'g6', order: 4, min: 1, quote: 'UNOCF（果报1次后解锁）' },
  { id: 'nonrecbms', title: '非递归BMS', parent: 'g6', order: 5, min: 2, quote: '非递归BMS（果报2次后解锁）' },
  { id: 'stable', title: '稳定序数', parent: 'g6', order: 6, min: 3, quote: '稳定序数（果报3次后解锁）' }
]

for (const t of STUBS) {
  addTab({
    id: t.id, title: t.title, parent: t.parent, order: t.order,
    show: (s) => s.gb.count >= t.min,
    mount(root) {
      root.insertAdjacentHTML('beforeend',
        `<h2>${t.title}</h2><div class="tab-quote">${t.quote}</div><div class="tab-hint">*** 后续内容仍在开发中 ***</div>`)
      return () => {}
    }
  })
}
