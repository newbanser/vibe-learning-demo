// 唯一读写本地存储的模块；只使用试验键，不导入、不迁移其他记录。
// SOURCE: 学习端.md 7.2 运行与存储、7.3 中文全拼字段 — 阈值与估算口径只在本文件定义。
export const shiyan_jian = 'gangwei_gujia_1'
export const shuju_banben = 'v0.40-gujia-1'
// v0.34 旧档用 renwu_bianhao 且 shuju_banben 未随字段改名升级，读时映射升版，不覆盖原文。
const jiu_shuju_banben = 'v0.34-gujia-1'
const jiu_neirong_banben = 'v0.34-gujia-1'
const jihua_ziduan = ['chengguo', 'kaishi_riqi', 'zhouqi', 'meizhou_xiaoshi']
// benqi_kemu 仅用于旧版计划回看，新版计划只写四项。
const jiu_jihua_ziduan = 'benqi_kemu'

// SOURCE: 学习端.md 写入边界（分级行为）
const yujing_zi_jie = 1.5 * 1024 * 1024
const shangxian_zi_jie = 2 * 1024 * 1024

function 默认存储 () {
  try { return globalThis.localStorage } catch { return null }
}

function 空记录 () {
  return {
    shuju_banben,
    jihua: null,
    caogao: null,
    zuoda: []
  }
}

// 按每个 UTF-16 码元 2 字节估算项目所有键及序列化值。
function 估算字节 (wenben) {
  return (shiyan_jian.length + wenben.length) * 2
}

const 文本 = x => typeof x === 'string' && x.trim().length > 0
const 列表 = (x, 判断) => Array.isArray(x) && x.every(判断)
const 唯一 = x => new Set(x).size === x.length
const 有效计划 = x => x === null || (文本(x?.chengguo) && /^\d{4}-\d{2}-\d{2}$/.test(x.kaishi_riqi) &&
  Number.isFinite(Date.parse(x.kaishi_riqi)) && new Date(x.kaishi_riqi).toISOString().startsWith(x.kaishi_riqi) &&
  Number.isSafeInteger(x.zhouqi) && x.zhouqi > 0 && Number.isFinite(x.meizhou_xiaoshi) && x.meizhou_xiaoshi > 0 &&
  Object.keys(x).every(k => jihua_ziduan.includes(k) || k === jiu_jihua_ziduan) &&
  (!Object.hasOwn(x, jiu_jihua_ziduan) || (列表(x[jiu_jihua_ziduan], 文本) && x[jiu_jihua_ziduan].length > 0 && 唯一(x[jiu_jihua_ziduan]))))
const 有效逐题 = t => 文本(t?.timu_bianhao) && typeof t.shiyong_tishi === 'boolean' &&
  (t.youxiao_miaoshu === null || (Number.isFinite(t.youxiao_miaoshu) && t.youxiao_miaoshu >= 0)) &&
  (t.suoxuan_wenben == null || typeof t.suoxuan_wenben === 'string')
const 已答 = t => 有效逐题(t) && 'suoxuan_wenben' in t && 文本(t.tigan_wenben) && 文本(t.zhengque_wenben) && 文本(t.jiexi_wenben) && 文本(t.kecheng_bianhao)
const 有效编号 = x => 文本(x?.zuoda_bianhao) && 文本(x.gangwei_bianhao) && 文本(x.neirong_banben)
function 有效历史 (x) {
  if (!有效编号(x) || x.shuju_banben !== shuju_banben || !Number.isFinite(Date.parse(x.tijiao_shijian)) ||
    !列表(x.timu_zuoda, 已答) || !x.timu_zuoda.length || !唯一(x.timu_zuoda.map(t => t.timu_bianhao))) return false
  if (x.juanzi_bianhao === 'rumen_zhenduan') return 列表(x.yiju, t => 文本(t?.nengli_bianhao) && Number.isInteger(t.zanding_dengji))
  if (typeof x.shifou_tongguo !== 'boolean') return false
  if (x.juanzi_bianhao === 'genlian') return 文本(x.zhangjie_bianhao)
  return ['jieduan_er_ceping', 'jieduan_er_fuyan'].includes(x.juanzi_bianhao) &&
    Number.isInteger(x.pingfen?.defen) && 列表(x.pingfen.huibu, 文本) && 列表(x.pingfen.cuowu_timu, 文本) &&
    (文本(x.pingfen_guize?.yipiao_foujue) || 文本(x.pingfen_guize?.guanjian_timu)) && x.pingfen.shifou_tongguo === x.shifou_tongguo
}

function 有效草稿 (caogao, 编号) {
  if (caogao === null) return true
  if (!caogao || typeof caogao !== 'object') return false
  const { zhenduan, timu } = caogao
  if (!zhenduan && !timu) return false
  if (zhenduan && !(有效编号(zhenduan) && !编号.includes(zhenduan.zuoda_bianhao) &&
    Number.isSafeInteger(zhenduan.nengli_zuobiao) && zhenduan.nengli_zuobiao >= 0 &&
    ['qingjing','qianyi','jichu'].includes(zhenduan.leixing) && 列表(zhenduan.yida_ti, 已答))) return false
  return !timu || (有效编号(timu) && !编号.includes(timu.zuoda_bianhao) && 文本(timu.juanzi_bianhao) &&
    列表(timu.timu_zuoda, 有效逐题) && 唯一(timu.timu_zuoda.map(t => t.timu_bianhao)))
}

function 有效记录 (x) {
  if (x?.shuju_banben !== shuju_banben ||
    Object.keys(x).some(k => k !== 'zhongdian_nengli' && k !== 'lishi_caogao' && !Object.hasOwn(空记录(), k)) ||
    !有效计划(x.jihua) || ('zhongdian_nengli' in x && !列表(x.zhongdian_nengli, 文本)) ||
    ('lishi_caogao' in x && !有效草稿(x.lishi_caogao, [])) || !列表(x.zuoda, 有效历史)) return false
  const 编号 = x.zuoda.map(z => z.zuoda_bianhao)
  return 唯一(编号) && 有效草稿(x.caogao, 编号)
}

function 升级旧记录 (jilu) {
  // 仅当全部历史记录都明确属于已知旧版时才迁移；混入未知版本原样返回，由读取层拒绝，禁止覆盖。
  if (!Array.isArray(jilu.zuoda) || !jilu.zuoda.every(z => z?.shuju_banben === jiu_shuju_banben)) return jilu
  const 改名 = (节点) => {
    if (Array.isArray(节点)) return 节点.map(改名)
    if (!节点 || typeof 节点 !== 'object') return 节点
    const { renwu_bianhao, renwu_mingcheng, kemu_bianhao, kemu_mingcheng, ...rest } = 节点
    const 结果 = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, 改名(v)]))
    if (renwu_bianhao !== undefined) 结果.juanzi_bianhao = renwu_bianhao
    if (renwu_mingcheng !== undefined) 结果.juanzi_mingcheng = renwu_mingcheng
    if (kemu_bianhao !== undefined) 结果.kecheng_bianhao = kemu_bianhao
    if (kemu_mingcheng !== undefined) 结果.kecheng_mingcheng = kemu_mingcheng
    return 结果
  }
  const 升级 = 改名(jilu)
  return {
    ...升级,
    shuju_banben,
    zuoda: 升级.zuoda.map(z => ({ ...z, shuju_banben }))
  }
}

export function 建用户记录 (cangchu = 默认存储()) {
  let 基准
  function 读 () {
    try {
      if (!cangchu) return { shifou_chenggong: false, yuan_yin: '存储不可用', jilu: 空记录() }
      const yuanwen = cangchu.getItem(shiyan_jian)
      if (基准 === undefined) 基准 = yuanwen
      if (基准 !== yuanwen) return { shifou_chenggong: false, yuan_yin: '旧值已被别页改变，请重新打开', jilu: 空记录() }
      if (yuanwen === null) return { shifou_chenggong: true, jilu: 空记录(), yuanwen: null }
      const jilu = JSON.parse(yuanwen)
      const 当前 = jilu.shuju_banben === jiu_shuju_banben ? 升级旧记录(jilu) : jilu
      if (当前.shuju_banben !== shuju_banben) {
        return { shifou_chenggong: false, yuan_yin: '数据版本不兼容', jilu: 空记录(), yuanwen }
      }
      if (!有效记录(当前)) return { shifou_chenggong: false, yuan_yin: '记录格式不兼容，请保留原数据', jilu: 空记录() }
      // 仅所有存在草稿均为已知旧版且无既有归档时才移出，混有未知版或归档冲突则保持原样不覆盖。
      if (当前.caogao) {
        const 草稿 = [当前.caogao.timu, 当前.caogao.zhenduan].filter(d => d != null)
        if (草稿.length && 草稿.every(d => d.neirong_banben === jiu_neirong_banben) && !Object.hasOwn(当前, 'lishi_caogao')) {
          return { shifou_chenggong: true, yuanwen, jilu: { ...当前, caogao: null, lishi_caogao: 当前.caogao } }
        }
      }
      return { shifou_chenggong: true, jilu: 当前, yuanwen }
    } catch (error) {
      return { shifou_chenggong: false, yuan_yin: '读取失败：' + error.message, jilu: 空记录(), yuanwen: null }
    }
  }

  function 写 (jilu, qiwang_yuanwen) {
    const wenben = JSON.stringify(jilu)
    const zong_liang_zi_jie = 估算字节(wenben)
    const ke_fuzhi_wenben = wenben
    try {
      if (!cangchu) return { shifou_baocun: false, yuan_yin: '存储不可用', ke_fuzhi_wenben, zong_liang_zi_jie }
      const dangqian_yuanwen = cangchu.getItem(shiyan_jian)
      if (dangqian_yuanwen !== (qiwang_yuanwen === undefined ? 基准 ?? null : qiwang_yuanwen)) {
        return { shifou_baocun: false, yuan_yin: '旧值已被别页改变，未覆盖冲突版本', ke_fuzhi_wenben, zong_liang_zi_jie }
      }
      if (zong_liang_zi_jie > shangxian_zi_jie) {
        return { shifou_baocun: false, yuan_yin: '超过 2 MiB 写入上限，未保存', ke_fuzhi_wenben, zong_liang_zi_jie }
      }
      if (!有效记录(jilu)) return { shifou_baocun: false, yuan_yin: '请核对计划、作答和数据格式', ke_fuzhi_wenben }
      cangchu.setItem(shiyan_jian, wenben)
      基准 = wenben
      return {
        shifou_baocun: true,
        yuan_yin: zong_liang_zi_jie >= yujing_zi_jie ? '达到 1.5 MiB，请复制留存' : null,
        ke_fuzhi_wenben,
        zong_liang_zi_jie
      }
    } catch (error) {
      return { shifou_baocun: false, yuan_yin: '写入失败：' + error.message, ke_fuzhi_wenben, zong_liang_zi_jie }
    }
  }

  function 追加作答 (zuoda, qiwang_yuanwen) {
    const du = 读()
    if (!du.shifou_chenggong) {
      return { shifou_baocun: false, yuan_yin: du.yuan_yin, ke_fuzhi_wenben: null }
    }
    if (du.jilu.zuoda.some((item) => item.zuoda_bianhao === zuoda.zuoda_bianhao)) {
      return { shifou_baocun: true, chongfu: true, yuan_yin: null, ke_fuzhi_wenben: JSON.stringify(du.jilu) }
    }
    const xinjilu = { ...du.jilu, zuoda: [...du.jilu.zuoda, zuoda] }
    return 写(xinjilu, qiwang_yuanwen)
  }

  function 清记录 (queren) {
    if (queren !== true) return { shifou_baocun: false, yuan_yin: '清除需明确确认' }
    try {
      if (!cangchu) return { shifou_baocun: false, yuan_yin: '存储不可用' }
      if (cangchu.getItem(shiyan_jian) !== 基准) return { shifou_baocun: false, yuan_yin: '旧值已被别页改变' }
      cangchu.removeItem(shiyan_jian)
      基准 = null
      return { shifou_baocun: true, yuan_yin: null }
    } catch (error) {
      return { shifou_baocun: false, yuan_yin: '清除失败：' + error.message }
    }
  }

  return { 读, 写, 追加作答, 清记录, shiyan_jian, shuju_banben }
}
