// 图标唯一真源：24 画布、1.75 圆头描边、currentColor，底座同 hdp 的 HdActionIcon（16 画布等比放大，见 hdp/teacher/src/icons/HdActionIcon.vue）。
// 新增图标先查本表；同义动作用已有键，不重画。改规格只改底座，路径只放这里。
const 路径 = {
  // 过场剧情三键：快退、播放、快进
  后退: 'M11 6.5L5 12l6 5.5ZM19 6.5L13 12l6 5.5Z',
  下一步: 'M9 5.5L18 12l-9 6.5Z',
  略过: 'M5 6.5L11 12l-6 5.5ZM13 6.5L19 12l-6 5.5Z',
  右箭头: 'M9 5.5L15.5 12 9 18.5',
  上箭头: 'M6.5 14.5L12 9l5.5 5.5',
  锁: 'M6 10.5h12v9H6zM8.5 10.5v-3a3.5 3.5 0 0 1 7 0v3'
}

export function 图标 (名) {
  if (!路径[名]) throw new Error(`未知图标：${名}`)
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${路径[名]}"/></svg>`
}
