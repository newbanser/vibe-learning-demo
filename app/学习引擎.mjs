// SOURCE: 学习端.md 7.1 模块契约 — 统一编排所有写入口，对照目标、材料和记录出题、判分、诊断并安排下一步；展示、判定、存储分开，界面只调用本模块。
import { 取岗位卡, 取能力目标, gangwei_bianhao } from './岗位.mjs'
import { 取课程目录, 取关卡 as 课程取关卡, 取术语释义 } from './课程.mjs'
import { neirong_banben, 取诊断题 as 题库取诊断题, 取任务 as 题库取任务, 取关卡任务 } from './题库.mjs'
import { 建用户记录, shiyan_jian, shuju_banben } from './用户记录.mjs'

const 全部章节 = 取课程目录().map((item) => item.zhangjie_bianhao)
const 六轴顺序 = 取能力目标().map((item) => item.nengli_bianhao)
// 跳过引导或完成诊断后自动沿用原计划结构，顺序只由引擎定义。
const 默认计划 = () => ({
  chengguo: '按先修顺序完成 10 课，通过 06 统计基础与 07 模型评测后进入阶段二测评',
  kaishi_riqi: new Date().toISOString().slice(0, 10),
  zhouqi: 4,
  meizhou_xiaoshi: 5
})
let 编号计数 = 0

function 新编号 (qianzhui) {
  编号计数 += 1
  return `${qianzhui}_${Date.now()}_${编号计数}`
}

function 逐题五元组 (timu, suoxuan_wenben, shiyong_tishi = false, youxiao_miaoshu = null) {
  return {
    timu_bianhao: timu.timu_bianhao,
    shiyong_tishi,
    youxiao_miaoshu,
    tigan_wenben: timu.tigan,
    suoxuan_wenben,
    shifou_tongguo: suoxuan_wenben === null ? null : suoxuan_wenben === timu.zhengque_daan,
    zhengque_wenben: timu.zhengque_daan,
    jiexi_wenben: timu.jiexi,
    kecheng_bianhao: timu.kecheng_bianhao
  }
}

const 总用时 = 逐题 => 逐题.every(x => Number.isFinite(x.youxiao_miaoshu)) ? 逐题.reduce((总, x) => 总 + x.youxiao_miaoshu, 0) : null
const 拒绝 = yuan_yin => ({ shifou_baocun: false, yuan_yin })
const 有效选答 = (题, 答) => typeof 答 === 'string' && 题.xuanxiang.some(x => x.xuanxiang_wenben === 答)
const 当前版 = z => z.neirong_banben === neirong_banben
const 有文本 = x => typeof x === 'string' && x.trim().length > 0

// SOURCE: 学习端.md 统一口径「关键错」— 卷级「」点名与题目级 guanjian_cuo 须指向同一真实错选项，答中才算关键错，替换任一层或答错其他选项都不算。
function 关键错项表 (renwu) {
  const 定义 = renwu.pingfen_guize?.yipiao_foujue
  if (!有文本(定义)) return new Map()
  const 点名 = new Set([...定义.matchAll(/「([^」]+)」/g)].map(m => m[1]))
  const 命中 = renwu.timu.filter(t => 点名.has(t.guanjian_cuo) && t.guanjian_cuo !== t.zhengque_daan &&
    t.xuanxiang.some(x => x.xuanxiang_wenben === t.guanjian_cuo))
  return new Map(命中.map(t => [t.timu_bianhao, t.guanjian_cuo]))
}

// SOURCE: 学习端.md 成绩与 3 阶段测评 — 答对得分、达线且无关键错才通过；不合格项按 huibu_yingshe 回补。
export function 判任务 (renwu, timu_zuoda) {
  const guize = renwu.pingfen_guize
  const cuowu = timu_zuoda.filter(da => !da.shifou_tongguo).map(da => da.timu_bianhao)
  const defen = timu_zuoda.length - cuowu.length
  const 关键错项 = 关键错项表(renwu)
  const guanjian_cuo = timu_zuoda.some(da => !da.shifou_tongguo && 关键错项.has(da.timu_bianhao) &&
    da.suoxuan_wenben === 关键错项.get(da.timu_bianhao))
  const fenqing_cuo = cuowu.includes(guize.bixu_qufen_timu)
  const huibu = [...new Set(cuowu.map((bianhao) => guize.huibu_yingshe[bianhao]?.zhangjie_bianhao).filter(Boolean))]
  const shifou_tongguo = defen >= guize.zuidi_fen && !guanjian_cuo
  return {
    defen,
    manfen: renwu.timu.length,
    guanjian_cuo,
    fenqing_cuo,
    shifou_tongguo,
    huibu,
    cuowu_timu: cuowu
  }
}

export function 建学习引擎 (cangchu) {
  const jilu = 建用户记录(cangchu)

  function 读记录 () {
    const du = jilu.读()
    const { caogao } = du.jilu
    if (!caogao) return du
    const { timu, zhenduan } = caogao
    const 任务 = timu && 题库取任务(timu.juanzi_bianhao)
    const 不兼容 = [timu, zhenduan].some(x => x && (x.gangwei_bianhao !== gangwei_bianhao || x.neirong_banben !== neirong_banben))
    if (不兼容 || (zhenduan && zhenduan.nengli_zuobiao > 六轴顺序.length) ||
      (timu && (!任务 || !timu.timu_zuoda.every((题, i) => 题.timu_bianhao === 任务.timu[i]?.timu_bianhao)))) {
      return { ...du, shifou_chenggong: false, yuan_yin: '草稿与当前版本不匹配，保留原记录', jilu: { ...du.jilu, caogao: null } }
    }
    return du
  }

  function 取入口 () {
    const du = 读记录()
    const { jihua, caogao, zuoda, lishi_caogao } = du.jilu
    const 草稿 = caogao?.timu || caogao?.zhenduan ? {
      timu: caogao.timu,
      zhenduan: caogao.zhenduan && { zuoda_bianhao: caogao.zhenduan.zuoda_bianhao }
    } : null
    return {
      gangwei_bianhao,
      gangwei_ka: 取岗位卡(),
      nengli_mubiao: 取能力目标(),
      kecheng_mulu: 取课程目录(),
      jihua,
      benqi_kemu: [...全部章节],
      caogao: 草稿,
      you_caogao: Boolean(草稿),
      lishi_caogao: lishi_caogao || null,
      zuoda_shu: zuoda.filter(当前版).length,
      cangchu_keyong: du.shifou_chenggong,
      cangchu_yuanyin: du.yuan_yin || null
    }
  }

  // 跳过引导或测完回主页的入口：已有计划直接返回，无参重复调用不产生新写入。
  function 开始学习 () {
    const du = 读记录()
    if (!du.shifou_chenggong) return { shifou_baocun: false, yuan_yin: du.yuan_yin }
    if (du.jilu.jihua) return { shifou_baocun: true, jihua: du.jilu.jihua }
    const jihua = 默认计划()
    const jieguo = jilu.写({ ...du.jilu, jihua }, du.yuanwen)
    return { ...jieguo, jihua }
  }

  // 诊断开始即留本次作答编号，续答沿用；未提交不计成绩。
  function 开始诊断 () {
    const du = 读记录()
    if (!du.shifou_chenggong) return { shifou_baocun: false, yuan_yin: du.yuan_yin }
    const caogao = du.jilu.caogao
    if (caogao?.zhenduan?.zuoda_bianhao) {
      return { shifou_baocun: true, zuoda_bianhao: caogao.zhenduan.zuoda_bianhao, xuanda: true }
    }
    const zuoda_bianhao = 新编号('rumen')
    const xinjilu = {
      ...du.jilu,
      caogao: {
        timu: caogao?.timu || null,
        zhenduan: { zuoda_bianhao, gangwei_bianhao, neirong_banben, nengli_zuobiao: 0, leixing: 'qingjing', yida_ti: [] }
      }
    }
    const jieguo = jilu.写(xinjilu, du.yuanwen)
    return { ...jieguo, zuoda_bianhao }
  }

  function 取诊断题 (zuoda_bianhao) {
    const du = 读记录()
    const zhenduan = du.jilu.caogao?.zhenduan
    if (!zhenduan || zhenduan.zuoda_bianhao !== zuoda_bianhao) return null
    const nengli_bianhao = 六轴顺序[zhenduan.nengli_zuobiao]
    if (!nengli_bianhao) return null
    const timu = 题库取诊断题(nengli_bianhao, zhenduan.leixing)
    return { timu_bianhao: timu.timu_bianhao, tigan: timu.tigan, xuanxiang: structuredClone(timu.xuanxiang), zuoda_bianhao, nengli_bianhao, tihao: zhenduan.yida_ti.length + 1, tiliang_shangxian: 六轴顺序.length * 2 }
  }

  // SOURCE: 学习端.md 统一口径「诊断」— 逐题按情境与跟进自适应，答时不提示对错；跳过任一题则该能力未测。
  function 答诊断题 ({ zuoda_bianhao, timu_bianhao, suoxuan_wenben, tiaoguo = false, shiyong_tishi = false, youxiao_miaoshu = null }) {
    const du = 读记录()
    const zhenduan = du.jilu.caogao?.zhenduan
    if (!zhenduan || zhenduan.zuoda_bianhao !== zuoda_bianhao) return { shifou_baocun: false, yuan_yin: '作答编号不匹配' }
    const nengli_bianhao = 六轴顺序[zhenduan.nengli_zuobiao]
    const timu = 题库取诊断题(nengli_bianhao, zhenduan.leixing)
    if (!timu) return { shifou_baocun: false, yuan_yin: '诊断已结束' }
    if (timu_bianhao !== timu.timu_bianhao || (!tiaoguo && !有效选答(timu, suoxuan_wenben))) return 拒绝('请核对当前题目和选项')
    const xuanze = tiaoguo ? null : suoxuan_wenben
    const yida = {
      ...逐题五元组(timu, xuanze, shiyong_tishi, youxiao_miaoshu),
      tiaoguo, nengli_bianhao,
      leixing: timu.leixing
    }
    const dui = yida.shifou_tongguo
    let nengli_zuobiao = zhenduan.nengli_zuobiao
    let leixing = 'qingjing'
    if (tiaoguo) {
      nengli_zuobiao += 1
    } else if (timu.leixing === 'qingjing') {
      leixing = dui ? 'qianyi' : 'jichu'
    } else {
      nengli_zuobiao += 1
    }
    const xin_zhenduan = { ...zhenduan, nengli_zuobiao, leixing, yida_ti: [...zhenduan.yida_ti, yida] }
    const xinjilu = { ...du.jilu, caogao: { ...du.jilu.caogao, zhenduan: xin_zhenduan } }
    const jieguo = jilu.写(xinjilu, du.yuanwen)
    // 作答时不提示对错、不显示分支名称。
    const { shifou_baocun, yuan_yin } = jieguo
    const ke_fuzhi_wenben = yuan_yin ? JSON.stringify(xin_zhenduan.yida_ti.map(t => [t.tigan_wenben, t.suoxuan_wenben])) : null
    return { shifou_baocun, yuan_yin, ke_fuzhi_wenben, haiyou_yiti: nengli_zuobiao < 六轴顺序.length }
  }

  // SOURCE: 学习端.md 统一口径「暂定级」「诊断」— 按下诊断只改暂定级，未测能力留空；重测只比同版两次都有记录的暂定级。
  function 结束诊断 (zuoda_bianhao) {
    const du = 读记录()
    const zhenduan = du.jilu.caogao?.zhenduan
    if (!zhenduan || zhenduan.zuoda_bianhao !== zuoda_bianhao) return { shifou_baocun: false, yuan_yin: '作答编号不匹配' }
    if (zhenduan.nengli_zuobiao !== 六轴顺序.length) return 拒绝('请先完成诊断或逐项跳过')
    const zanding_dengji = {}
    const yiju = []
    for (const bianhao of 六轴顺序) {
      const ti = zhenduan.yida_ti.filter((item) => item.nengli_bianhao === bianhao)
      const qingjing = ti.find((item) => item.leixing === 'qingjing')
      const genjin = ti.find((item) => item.leixing === 'qianyi' || item.leixing === 'jichu')
      if (!qingjing || qingjing.tiaoguo || !genjin || genjin.tiaoguo) continue
      const dengji = 1 + Number(qingjing.shifou_tongguo) + Number(genjin.shifou_tongguo)
      zanding_dengji[bianhao] = dengji
      yiju.push({ nengli_bianhao: bianhao, zanding_dengji: dengji, laiyuan: '入门诊断', shijian: new Date().toISOString() })
    }
    const zuoda = {
      zuoda_bianhao,
      yuan_zuoda_bianhao: null,
      juanzi_bianhao: 'rumen_zhenduan',
      gangwei_bianhao, neirong_banben,
      shuju_banben,
      tijiao_shijian: new Date().toISOString(),
      shifou_tongguo: null,
      shiyong_tishi: zhenduan.yida_ti.some((item) => item.shiyong_tishi),
      youxiao_miaoshu: 总用时(zhenduan.yida_ti),
      zanding_dengji,
      yiju,
      timu_zuoda: zhenduan.yida_ti.map(({ leixing, tiaoguo, ...rest }) => rest)
    }
    const xinjilu = { ...du.jilu, caogao: du.jilu.caogao.timu ? { timu: du.jilu.caogao.timu } : null, zuoda: [...du.jilu.zuoda, zuoda] }
    const jieguo = jilu.写(xinjilu, du.yuanwen)
    return { ...jieguo, zuoda }
  }

  // SOURCE: 学习端.md 7.3 字段 — 新版计划只写四项，旧档的 zhongdian_nengli、benqi_kemu 仅供回看，不采集或调整。
  function 确认计划 ({ chengguo, kaishi_riqi, zhouqi, meizhou_xiaoshi }) {
    const du = 读记录()
    if (!du.shifou_chenggong) return { shifou_baocun: false, yuan_yin: du.yuan_yin }
    const jihua = { chengguo, kaishi_riqi, zhouqi, meizhou_xiaoshi }
    const { zhongdian_nengli, ...记录 } = du.jilu
    const jieguo = jilu.写({ ...记录, jihua }, du.yuanwen)
    return { ...jieguo, jihua }
  }

  // SOURCE: 学习端.md 逐关开放 — 无先修的课先开，先修全部通过才解锁；06、07 通过后才开放阶段二测评。解锁、回补与推荐共用这一口径。
  function 读进度 () {
    const du = 读记录()
    const jiluNei = du.jilu
    const yixue = new Set()
    const dai_fuxi = new Set()
    let 首测, 复验
    for (const z of jiluNei.zuoda.filter(当前版)) {
      if (z.juanzi_bianhao === 'genlian' && z.shifou_tongguo) {
        yixue.add(z.zhangjie_bianhao)
        dai_fuxi.delete(z.zhangjie_bianhao)
      }
      if (z.pingfen && !z.chonglian) {
        if (z.juanzi_bianhao === 'jieduan_er_ceping') 首测 = z
        else 复验 = z
        dai_fuxi.clear()
        for (const id of z.pingfen.huibu) dai_fuxi.add(id)
      }
    }
    const 首测草稿 = jiluNei.caogao?.timu?.juanzi_bianhao === 'jieduan_er_ceping' ? jiluNei.caogao.timu : null
    const 已解锁 = new Set()
    for (const 课 of 取课程目录()) {
      if (!课.xianxiu.length || 课.xianxiu.every((先) => yixue.has(先))) 已解锁.add(课.zhangjie_bianhao)
    }
    // 旧档已有首测或草稿时按已解锁兼容 07。
    if (首测 || 首测草稿) 已解锁.add('07')
    const 测评可进入 = (yixue.has('06') && yixue.has('07')) || Boolean(首测 || 首测草稿)
    return { du, yixue, dai_fuxi, 首测, 复验, 已解锁, 测评可进入 }
  }

  // SOURCE: 学习端.md 1 逐关开放与 1.1 回补 — 回补优先，其次按已解锁未学完的第一门，最后是阶段二测评与换题复验。
  function 取地图 () {
    const { yixue, dai_fuxi, 首测, 复验, 已解锁 } = 读进度()
    const kecheng_mulu = 取课程目录().map(item => ({
      ...item,
      zhuangtai: !item.yubei ? 'wei_beike'
        : dai_fuxi.has(item.zhangjie_bianhao) ? 'dai_fuxi'
          : yixue.has(item.zhangjie_bianhao) ? 'yi_xue' : 'dai_xue',
      zai_benqi: 全部章节.includes(item.zhangjie_bianhao),
      ke_jinru: Boolean(item.yubei && 已解锁.has(item.zhangjie_bianhao))
    }))
    const huibu = [...dai_fuxi].sort((a,b) => Number(b === '07') - Number(a === '07'))
    const 两关已过 = yixue.has('06') && yixue.has('07')
    const 下节 = huibu.find(id => 课程取关卡(id)?.yubei) ||
      (!首测 && !两关已过 && 全部章节.find(id => 课程取关卡(id)?.yubei && 已解锁.has(id) && !yixue.has(id)))
    return {
      kecheng_mulu, huibu,
      tuijian_dongzuo: 下节 ? { leixing: 'guanqia', zhangjie_bianhao: 下节 }
        : 首测 ? { leixing: 复验 ? 'chonglian' : 'fuyan', juanzi_bianhao: 'jieduan_er_fuyan' }
          : { leixing: 'ceping', juanzi_bianhao: 'jieduan_er_ceping' },
      jieduan_er_yitongguo: Boolean(首测?.shifou_tongguo || 复验?.shifou_tongguo)
    }
  }

  // SOURCE: 学习端.md 学习段位 — 只认无提示通过关卡与阶段测评满分；诊断、暂定级与用时不计，不改能力等级，不写入。
  // 段名、门槛与星数只在此表定义；段位按门槛逐档校验，不按星数排序（无先修课可跳过顺序）。
  const 段位阶梯 = [
    { duanwei_mingcheng: '青铜', yaoqiu_zhangjie: ['01'] },
    { duanwei_mingcheng: '白银', yaoqiu_zhangjie: ['01', '02', '03'] },
    { duanwei_mingcheng: '黄金', yaoqiu_zhangjie: ['01', '02', '03', '04', '05', '06', '07'] },
    { duanwei_mingcheng: '铂金', yaoqiu_zhangjie: 全部章节 },
    { duanwei_mingcheng: '钻石', yaoqiu_zhangjie: 全部章节, yaoqiu_ceping_manfen: true }
  ]

  function 取段位 () {
    const { yixue, 首测, 复验 } = 读进度()
    const 末次测评 = 复验 || 首测
    // 看过提示或原题重做时引擎已判 shifou_tongguo 为 false，不能算满分星。
    const ceping_manfen = Boolean(末次测评?.shifou_tongguo && 末次测评.pingfen.defen === 末次测评.pingfen.manfen)
    const 达成 = (段) => 段.yaoqiu_zhangjie.every(id => yixue.has(id)) && (!段.yaoqiu_ceping_manfen || ceping_manfen)
    const 当前序 = 段位阶梯.findLastIndex(达成)
    const 下一 = 段位阶梯[当前序 + 1] || null
    return {
      duanwei_mingcheng: 当前序 >= 0 ? 段位阶梯[当前序].duanwei_mingcheng : '未入段',
      yixing: yixue.size + (ceping_manfen ? 1 : 0),
      zong_xing: 全部章节.length + 1,
      xia_yiduan: 下一?.duanwei_mingcheng || null,
      queshao_zhangjie: 下一 ? 下一.yaoqiu_zhangjie.filter(id => !yixue.has(id)) : [],
      queshao_ceping_manfen: Boolean(下一?.yaoqiu_ceping_manfen && !ceping_manfen)
    }
  }

  // SOURCE: 学习端.md 逐关开放 — 直达链接不能跳过未解锁课，未备课关卡不进入；仅返回题面不泄答案。
  function 取关卡 (zhangjie_bianhao) {
    if (!读进度().已解锁.has(zhangjie_bianhao)) return null
    const guanqia = 课程取关卡(zhangjie_bianhao)
    if (!guanqia?.yubei) return null
    const genlian = 取关卡任务(zhangjie_bianhao)
    return {
      zhangjie_bianhao,
      kecheng_mingcheng: guanqia.kecheng_mingcheng,
      xianxiu: guanqia.xianxiu,
      shifan: guanqia.shifan,
      genlian: genlian ? { tigan: genlian.tigan, xuanxiang: genlian.xuanxiang } : null,
      shuyu_biao: guanqia.shuyu_biao
    }
  }

  // SOURCE: 学习端.md 统一口径「需提示」— 提交前用过站内提示则记跟练，不算独立通过；重复编号不重复记。
  function 交跟练 ({ zuoda_bianhao = 新编号('genlian'), zhangjie_bianhao, suoxuan_wenben, shiyong_tishi = false, youxiao_miaoshu = null }) {
    const 进度 = 读进度()
    if (!进度.已解锁.has(zhangjie_bianhao)) return 拒绝('请先通过前置关卡')
    const genlian = 取关卡任务(zhangjie_bianhao)
    if (!genlian) return { shifou_baocun: false, yuan_yin: '关卡未备课' }
    const du = 进度.du
    if (!du.shifou_chenggong) return { shifou_baocun: false, yuan_yin: du.yuan_yin }
    if (!有效选答(genlian, suoxuan_wenben)) return 拒绝('请选择跟练答案')
    const zhengque_wenben = genlian.zhengque_daan
    const 逐题 = 逐题五元组({ ...genlian, kecheng_bianhao: zhangjie_bianhao, timu_bianhao: `genlian_${zhangjie_bianhao}`, zhengque_daan: genlian.zhengque_daan }, suoxuan_wenben, shiyong_tishi, youxiao_miaoshu)
    const zuoda = {
      zuoda_bianhao,
      yuan_zuoda_bianhao: null,
      juanzi_bianhao: 'genlian',
      zhangjie_bianhao,
      gangwei_bianhao, neirong_banben,
      shuju_banben,
      tijiao_shijian: new Date().toISOString(),
      shifou_tongguo: 逐题.shifou_tongguo && !shiyong_tishi,
      shiyong_tishi,
      youxiao_miaoshu,
      jiexi_wenben: genlian.jiexi,
      timu_zuoda: [逐题]
    }
    const jieguo = jilu.追加作答(zuoda, du.yuanwen)
    const 结果 = jieguo.chongfu ? du.jilu.zuoda.find(x => x.zuoda_bianhao === zuoda_bianhao) : zuoda
    return { ...jieguo, zuoda: 结果, jiexi_wenben: 结果.jiexi_wenben }
  }

  // SOURCE: 学习端.md 3.2 首版阶段测评 — 未解锁不提前测评；复验按原作答编号关联合分，重提交去重。
  function 取任务 (juanzi_bianhao) {
    const renwu = 题库取任务(juanzi_bianhao)
    if (!renwu) return null
    const 进度 = 读进度()
    if (!进度.测评可进入) return null
    const { zuoda, caogao } = 进度.du.jilu
    const 当前作答 = zuoda.filter(当前版)
    const 首测 = 当前作答.find(x => x.juanzi_bianhao === 'jieduan_er_ceping')
    if (renwu.weijian_ti && (!首测 || 进度.dai_fuxi.has('07'))) return null
    const chonglian = 当前作答.some(x => x.juanzi_bianhao === juanzi_bianhao)
    return {
      juanzi_bianhao,
      juanzi_mingcheng: renwu.juanzi_mingcheng,
      yuan_zuoda_bianhao: renwu.weijian_ti ? 首测.zuoda_bianhao : null,
      weijian_ti: renwu.weijian_ti && !chonglian,
      chonglian,
      qingjing: renwu.qingjing,
      timu: renwu.timu.map(({ timu_bianhao, tigan, tileixing, xuanxiang }) => ({ timu_bianhao, tigan, tileixing, xuanxiang })),
      caogao: caogao?.timu?.juanzi_bianhao === juanzi_bianhao ? caogao.timu : null
    }
  }

  function 组逐题 ({ juanzi_bianhao, timu_bianhao, suoxuan_wenben, shiyong_tishi = false, youxiao_miaoshu = null }) {
    const timu = 题库取任务(juanzi_bianhao)?.timu.find(x => x.timu_bianhao === timu_bianhao)
    if (!timu) return null
    const 记录 = { timu_bianhao, shiyong_tishi, youxiao_miaoshu }
    if (suoxuan_wenben == null || suoxuan_wenben === '') return 记录
    return { ...记录, suoxuan_wenben }
  }

  // SOURCE: 学习端.md 统一口径「未见题」「需提示」与 7.3 字段 — 未答只留编号与用时，选答或跳过后才记五元组；用过提示或原题重练不判通过。
  function 处理任务 ({ zuoda_bianhao, juanzi_bianhao, yuan_zuoda_bianhao = null, timu_zuoda, shiyong_tishi = false }, 提交) {
    const 进度 = 读进度()
    if (!进度.测评可进入) return 拒绝('请先按顺序完成前置关卡')
    const du = 进度.du
    if (!du.shifou_chenggong) return 拒绝(du.yuan_yin)
    const { zuoda: 历史, caogao } = du.jilu
    const 已交 = 历史.find(x => x.zuoda_bianhao === zuoda_bianhao)
    if (已交) return 提交 && 已交.juanzi_bianhao === juanzi_bianhao
      ? { shifou_baocun: true, chongfu: true, zuoda: 已交, pingfen: 已交.pingfen }
      : 拒绝('作答编号已使用')
    const 任务 = 取任务(juanzi_bianhao)
    if (!任务 || 任务.yuan_zuoda_bianhao !== yuan_zuoda_bianhao) return 拒绝('请核对原作答和回补进度')
    if (caogao?.timu && (caogao.timu.zuoda_bianhao !== zuoda_bianhao || !任务.caogao)) return 拒绝('请先续答已有草稿')
    const 作答 = new Map((任务.caogao?.timu_zuoda || []).map(x => [x.timu_bianhao, x]))
    if (!Array.isArray(timu_zuoda) || new Set(timu_zuoda.map(x => x?.timu_bianhao)).size !== timu_zuoda.length) return 拒绝('题目重复或缺失')
    for (const da of timu_zuoda) {
      const 题 = da && 组逐题({ ...da, juanzi_bianhao })
      if (!题) return 拒绝('题号不匹配')
      const 旧答 = 作答.get(题.timu_bianhao)
      if (旧答?.shiyong_tishi) 题.shiyong_tishi = true
      作答.set(题.timu_bianhao, 题)
    }
    const 记录 = { gangwei_bianhao, neirong_banben, zuoda_bianhao, juanzi_bianhao, yuan_zuoda_bianhao }
    if (!提交) {
      if (!作答.size || ![...作答.keys()].every((id, i) => id === 任务.timu[i]?.timu_bianhao)) return 拒绝('请按当前题目顺序续答')
      const timu = { ...记录, timu_zuoda: [...作答.values()] }
      return jilu.写({ ...du.jilu, caogao: { ...caogao, timu } }, du.yuanwen)
    }
    const renwu = 题库取任务(juanzi_bianhao)
    if (!renwu.timu.every(t => 有效选答(t, 作答.get(t.timu_bianhao)?.suoxuan_wenben))) return 拒绝('请答完五题')
    const wancheng = renwu.timu.map(t => {
      const da = 作答.get(t.timu_bianhao)
      return 逐题五元组(t, da.suoxuan_wenben, da.shiyong_tishi, da.youxiao_miaoshu)
    })
    const pingfen = 判任务(renwu, wancheng)
    const 提示 = shiyong_tishi || wancheng.some(x => x.shiyong_tishi)
    if (提示 || 任务.chonglian) pingfen.shifou_tongguo = false
    const zuoda = {
      ...记录, shuju_banben, tijiao_shijian: new Date().toISOString(),
      qingjing: renwu.qingjing, pingfen_guize: renwu.pingfen_guize,
      shifou_tongguo: pingfen.shifou_tongguo, chonglian: 任务.chonglian,
      shiyong_tishi: 提示, youxiao_miaoshu: 总用时(wancheng),
      pingfen, timu_zuoda: wancheng
    }
    const 保留 = caogao?.zhenduan ? { zhenduan: caogao.zhenduan } : null
    const jieguo = jilu.写({ ...du.jilu, caogao: 保留, zuoda: [...历史, zuoda] }, du.yuanwen)
    return { ...jieguo, zuoda, pingfen }
  }

  function 取我的 () {
    const du = 读记录()
    return {
      shifou_chenggong: du.shifou_chenggong,
      yuan_yin: du.yuan_yin || null,
      jihua: du.jilu.jihua,
      nengli_yiju: du.jilu.zuoda.filter(当前版).flatMap((item) => item.yiju || []),
      zuoda: du.jilu.zuoda
    }
  }

  function 清记录 (queren) {
    return jilu.清记录(queren)
  }

  return {
    shiyan_jian,
    shuju_banben,
    neirong_banben,
    新作答编号: () => 新编号('zuoda'),
    取入口,
    开始学习,
    开始诊断,
    取诊断题,
    答诊断题,
    结束诊断,
    确认计划,
    取地图,
    取段位,
    取关卡,
    交跟练,
    取任务,
    有效选答,
    组逐题,
    存任务草稿: 输入 => 处理任务(输入, false),
    交任务: 输入 => 处理任务(输入, true),
    取我的,
    清记录,
    取术语释义
  }
}
