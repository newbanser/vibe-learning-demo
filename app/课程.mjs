// SOURCE: 学习端.md 7.1 模块契约 — 课程匹配考点并标课型，编排关卡与示范；术语释义全库共用一份，同名以先出现的课为准。
// SOURCE: 能力体系.md 五 规则 4、10 — 课程按 zhangxu 排序，先修读 qianzhi_kecheng。
import { 取能力目标 } from './岗位.mjs'
import 体系 from '../体系/体系数据.json' with { type: 'json' }

// 体系数据只到考点层，关卡任务的表述写在这里，按课号对。
const 验收任务 = {
  '01': '说清谁在哪一步遇到困难，分清看到的事实和自己的猜测',
  '02': '比较现有做法、固定规则和 AI，说明什么时候放弃 AI',
  '03': '演示一次正常确认，再演示找不到原话时怎么处理',
  '04': '用反例解释模型为什么可能给出无依据的结论',
  '05': '从纪要里找一条结论，查回原话，说明哪一步必须由人确认',
  '06': '判断两批样本能否直接比较，判断包含复核和返工在内的净节省',
  '07': '按试用要求决定能否试用，写出修正规则与复验办法',
  '08': '模拟 AI 写对了、系统却派错任务的情况，检查修好后是否还会出错',
  '09': '向两类角色说明取舍，收到反对意见后修订方案',
  '10': '说明哪条证据支持继续，哪些结果仍未知'
}

const 取全部课程 = () => 体系.kecheng.filter((item) => !item.feiqi).sort((a, b) => a.zhangxu - b.zhangxu)
const 课号 = (kecheng_bianhao) => {
  const 课 = 体系.kecheng.find((item) => item.kecheng_bianhao === kecheng_bianhao)
  return 课 ? String(课.zhangxu).padStart(2, '0') : null
}

const 章节目录 = 取全部课程().map((课) => {
  const 号 = String(课.zhangxu).padStart(2, '0')
  const 条目 = {
    zhangjie_bianhao: 号,
    kecheng_mingcheng: 课.kecheng_mingcheng,
    xianxiu: 课.qianzhi_kecheng.map(课号),
    nengli_bianhao: 课.zhicheng_nengli[0],
    yanshou_renwu: 验收任务[号],
    yubei: Boolean(课.shifan_qingjing && 课.genlian_timu)
  }
  if (课.keshi_gusuan) 条目.keshi_guiji = 课.keshi_gusuan
  return 条目
})

// 全课术语合成一份释义，同名的以先出现的课为准。
export const 术语释义 = {}
for (const 课 of 取全部课程()) {
  for (const { shuyu_mingcheng, shuyu_yingwen, shuyu_shiyi } of 课.shuyu_biao || []) {
    if (!(shuyu_mingcheng in 术语释义)) 术语释义[shuyu_mingcheng] = { yingwen: shuyu_yingwen, shiyi: shuyu_shiyi }
  }
}

export const 示范与跟练 = Object.fromEntries(取全部课程().map((课) => {
  const 号 = String(课.zhangxu).padStart(2, '0')
  const 跟练 = 课.genlian_timu
  return [号, {
    zhangjie_bianhao: 号,
    shifan: { qingjing: 课.shifan_qingjing, zuofa: 课.shifan_zuofa },
    genlian: 跟练
      ? { tileixing: 跟练.tileixing, tigan: 跟练.timu_wenben, xuanxiang: 跟练.xuanxiang, zhengque_daan: 跟练.zhengque_daan, jiexi: 跟练.jiexi }
      : null
  }]
}))

export function 取课程目录 () {
  const 能力 = new Map(取能力目标().map((item) => [item.nengli_bianhao, item]))
  return 章节目录.map((item) => ({
    ...item,
    xianxiu: [...item.xianxiu],
    nengli_mingcheng: 能力.get(item.nengli_bianhao).nengli_mingcheng,
    zhuangtai: item.yubei ? 'dai_xue' : 'wei_beike'
  }))
}

export function 取关卡 (zhangjie_bianhao) {
  const zhangjie = 章节目录.find((item) => item.zhangjie_bianhao === zhangjie_bianhao)
  if (!zhangjie) return null
  const jiaoxue = 示范与跟练[zhangjie_bianhao]
  const 课 = 取全部课程().find((item) => String(item.zhangxu).padStart(2, '0') === zhangjie_bianhao)
  return {
    ...zhangjie,
    xianxiu: [...zhangjie.xianxiu],
    shifan: jiaoxue ? { ...jiaoxue.shifan } : null,
    genlian: jiaoxue?.genlian ? { ...jiaoxue.genlian, xuanxiang: jiaoxue.genlian.xuanxiang.map((x) => ({ ...x })) } : null,
    shuyu_biao: (课?.shuyu_biao || []).map((t) => ({ ...t }))
  }
}

export function 取术语释义 (ciyu) {
  return 术语释义[ciyu] || null
}

export function 取先修 (zhangjie_bianhao) {
  return 取关卡(zhangjie_bianhao)?.xianxiu || []
}
