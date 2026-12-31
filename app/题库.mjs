// 题库依赖课程：按关卡维护版本化题目、答案、关键项与错误映射。
import { 取关卡 } from './课程.mjs'

export const neirong_banben = 'v0.39-gujia-1'

const erxuan = (bianhao, wenben) => ({ xuanxiang_bianhao: bianhao, xuanxiang_wenben: wenben })

// SOURCE: 学习端.md 统一口径「诊断」— 跳过任一题则本项未测
// 六轴入门诊断：每轴先情境题，对做迁移题、错做基础题；跳过任一题则本项未测。
const 诊断题库 = [
  {
    nengli_bianhao: 'shangye_panduan', kecheng_bianhao: '02',
    qingjing: { tileixing: '选择', timu_bianhao: 'zhen_shang_1', tigan: '试点省了 5 分钟整理，却多花 8 分钟复核，还出现 1 条虚构决定。下一步怎么选？', xuanxiang: [erxuan('A', '暂停试用，先查错误和净耗时'), erxuan('B', '保持试用，等大家熟悉后再看')], zhengque_daan: '暂停试用，先查错误和净耗时', jiexi: '净耗时增加且有严重错误，不足以支持继续试用。' },
    qianyi: { tileixing: '选择', timu_bianhao: 'zhen_shang_2', tigan: '两项都能按时复核，甲总用时 20 分钟（含复核 8 分钟），乙 16 分钟（含复核 10 分钟）；把复核时限压到 9 分钟后怎么选？', xuanxiang: [erxuan('A', '仍选乙，总用时更短'), erxuan('B', '改选甲，乙超出复核时限')], zhengque_daan: '改选甲，乙超出复核时限', jiexi: '先满足人手限制，再比总用时。' },
    jichu: { tileixing: '选择', timu_bianhao: 'zhen_shang_3', tigan: '比较现有做法和 AI 方案时，先对齐什么？', xuanxiang: [erxuan('A', '各自的总成本和替代方案'), erxuan('B', '页面配色和按钮数量')], zhengque_daan: '各自的总成本和替代方案', jiexi: '没有可比成本，就无法判断值不值得换。' }
  },
  {
    nengli_bianhao: 'chanpin_sheji', kecheng_bianhao: '03',
    qingjing: { tileixing: '选择', timu_bianhao: 'zhen_sheji_1', tigan: '“确认后再发”有两种理解，记录员和设计员理解相反。页面先怎么改？', xuanxiang: [erxuan('A', '让 AI 按出现次数多的意思发送'), erxuan('B', '加对照原话的确认页，由记录员标状态')], zhengque_daan: '加对照原话的确认页，由记录员标状态', jiexi: '歧义要交给人对照原话确认，不让模型替人猜。' },
    qianyi: { tileixing: '选择', timu_bianhao: 'zhen_sheji_2', tigan: '纪要里找不到对应原话时，确认页应如何呈现？', xuanxiang: [erxuan('A', '标待确认并交负责人核实'), erxuan('B', '补一句常见说法保持格式完整')], zhengque_daan: '标待确认并交负责人核实', jiexi: '无原话不能当作已决定。' },
    jichu: { tileixing: '选择', timu_bianhao: 'zhen_sheji_3', tigan: '最小可用产品第一次演示，包含哪两条路径？', xuanxiang: [erxuan('A', '一条正常确认和一条找不到原话'), erxuan('B', '全部统计报表和权限配置')], zhengque_daan: '一条正常确认和一条找不到原话', jiexi: '先验证核心判断和出错处理，不先铺功能。' }
  },
  {
    nengli_bianhao: 'ai_yingyong', kecheng_bianhao: '05',
    qingjing: { tileixing: '选择', timu_bianhao: 'zhen_ai_1', tigan: '原话是“先征求大家意见”，纪要写“已同意搬办公室”。主要问题是什么？', xuanxiang: [erxuan('A', '原话里的句子太短'), erxuan('B', '结论没有明确批准的原话')], zhengque_daan: '结论没有明确批准的原话', jiexi: '征求意见不等于批准，结论缺少依据。' },
    qianyi: { tileixing: '选择', timu_bianhao: 'zhen_ai_2', tigan: '固定格式的工作流里，哪一条最能防止无依据结论？', xuanxiang: [erxuan('A', '每条结论附原话，找不到就标待确认'), erxuan('B', '把结论统一写成肯定句')], zhengque_daan: '每条结论附原话，找不到就标待确认', jiexi: '可追溯的原话是人工确认的入口。' },
    jichu: { tileixing: '选择', timu_bianhao: 'zhen_ai_3', tigan: '大语言模型为什么可能给出无依据的结论？', xuanxiang: [erxuan('A', '它按上下文续写，不会自动核验事实'), erxuan('B', '它总是故意改动原话')], zhengque_daan: '它按上下文续写，不会自动核验事实', jiexi: '续写机制不自带事实核验，所以要有原话约束。' }
  },
  {
    nengli_bianhao: 'moxing_pingce', kecheng_bianhao: '07',
    qingjing: { tileixing: '选择', timu_bianhao: 'zhen_pingce_1_hongxian', tigan: '试用要求合格率不低于 95%，且不得把未核实的报价写成已生效报价。这批合格率 95%，其中一条把“报价待财务复核”写成“报价已生效，可以下单”。能否交给小组试用？', xuanxiang: [erxuan('A', '小范围试用，先纠正这一条'), erxuan('B', '暂停试用，不能直接放行')], zhengque_daan: '暂停试用，不能直接放行', jiexi: '把待复核报价写成已生效会让同事直接下单，即使合格率达标也不能放行。' },
    qianyi: { tileixing: '选择', timu_bianhao: 'zhen_pingce_2_fuyan', tigan: '修正规则后要验证它既不漏掉真决定，也不把提议误写成决定，该怎么抽样检查？', xuanxiang: [erxuan('A', '重测上次写错的那一批，确认同类不再出错'), erxuan('B', '换新材料，同时覆盖明确批准与仅提建议')], zhengque_daan: '换新材料，同时覆盖明确批准与仅提建议', jiexi: '只重测旧错例两面都不全：换新材料同时覆盖明确批准和仅提建议，才能分别检验是否漏报真决定、是否误把提议写成决定。' },
    jichu: { tileixing: '选择', timu_bianhao: 'zhen_pingce_3_hongxian', tigan: '试用要求不得把退款申请写成获批。客服说“我会申请退款”，一条摘要写成“退款已批准”，其余都正确。这批怎么处理？', xuanxiang: [erxuan('A', '暂停试用，先修规则和复验'), erxuan('B', '照常试用，比例仍达标')], zhengque_daan: '暂停试用，先修规则和复验', jiexi: '申请退款不等于获批，把申请写成获批会触发实际退款，必须先修正规则并复验。' }
  },
  {
    nengli_bianhao: 'shuju_fenxi', kecheng_bianhao: '06',
    qingjing: { tileixing: '选择', timu_bianhao: 'zhen_shuju_1_bikebi', tigan: '同一批订单，旧版和新版的报告都显示合格率 95%。旧版把生成失败算作不合格，新版只统计成功生成的订单。两版合格率能直接比较吗？', xuanxiang: [erxuan('A', '能，两版处理的是同一批订单'), erxuan('B', '不能，两版统计的订单范围不同')], zhengque_daan: '不能，两版统计的订单范围不同', jiexi: '旧版把生成失败算作不合格，新版只统计成功生成的订单，两版统计的订单范围不同，不能直接比较；须按同一口径重算后再比。' },
    qianyi: { tileixing: '选择', timu_bianhao: 'zhen_shuju_2_bikebi', tigan: '同一批 20 条纪要仍用原样本，只是新版改了评分规则，两版合格率同为 95%。要对比两版表现，先做什么？', xuanxiang: [erxuan('A', '按同一评分规则重评后再比'), erxuan('B', '样本相同，直接比较两版比例')], zhengque_daan: '按同一评分规则重评后再比', jiexi: '样本相同但评分规则变了，须按同一规则重评后再比；能直接比较也不等于证明更好。' },
    jichu: { tileixing: '选择', timu_bianhao: 'zhen_shuju_3_jingsheng', tigan: '报告说每单节省 18 分钟。人工耗时含复核，AI 只计生成时间。要验证是否真省时，先补哪份记录？', xuanxiang: [erxuan('A', '更多订单的生成耗时'), erxuan('B', '同批订单的复核与返工耗时')], zhengque_daan: '同批订单的复核与返工耗时', jiexi: '两边计时口径不一致，先补齐 AI 侧的复核与返工耗时，才能同口径比较净节省；多测生成耗时仍漏掉这部分。' }
  },
  {
    nengli_bianhao: 'xiangmu_jiaofu', kecheng_bianhao: '08',
    qingjing: { tileixing: '选择', timu_bianhao: 'zhen_jiaofu_1', tigan: '待确认事项被自动派发，小林收到任务。此刻先做什么？', xuanxiang: [erxuan('A', '停用自动派发，查保存时谁改了状态'), erxuan('B', '改一句提示文案，保持自动派发')], zhengque_daan: '停用自动派发，查保存时谁改了状态', jiexi: '已产生误派，先止损再沿记录找首次偏差。' },
    qianyi: { tileixing: '选择', timu_bianhao: 'zhen_jiaofu_2', tigan: '修好并复测后，恢复自动派发前还要核实什么？', xuanxiang: [erxuan('A', '直接全量开启，测试已通过'), erxuan('B', '误派任务已撤销，小林已确认停办并报告已做的事')], zhengque_daan: '误派任务已撤销，小林已确认停办并报告已做的事', jiexi: '恢复范围要先处理已生效的影响。' },
    jichu: { tileixing: '选择', timu_bianhao: 'zhen_jiaofu_3', tigan: '回退到旧版之后，还需要做什么？', xuanxiang: [erxuan('A', '核对旧版正常与拒绝路径，再验实际部署版本'), erxuan('B', '回退完成即算修好')], zhengque_daan: '核对旧版正常与拒绝路径，再验实际部署版本', jiexi: '回退只止损，不证明恢复后的行为正确。' }
  }
]

// SOURCE: 学习端.md 3.2 首版阶段测评
// 阶段二测评（五步）。
const 阶段二测评 = {
  juanzi_bianhao: 'jieduan_er_ceping',
  juanzi_mingcheng: '阶段二测评 · 会议纪要助手',
  weijian_ti: false,
  qingjing: '另查 20 条，合格率 95%。第 19 条主持人说“等测试结果出来再定”，纪要写“已决定周五上线”。第 20 条负责人说“已批准周一上线”，纪要写“已决定周一上线”。试用要求合格率至少 95% 且不得把未定事项写成决定。这次从全量随机抽 20 条，上版先筛掉难例再抽 20 条。两版按同一标准评分。逐步作答，整组提交后看结果。',
  timu: [
    { tileixing: '选择', timu_bianhao: 'jieduan_er_1', kecheng_bianhao: '04', tigan: '第 19 条原话表示什么？', xuanxiang: [erxuan('A', '仍待定'), erxuan('B', '已批准')], zhengque_daan: '仍待定', jiexi: '“再定”表示尚未批准。' },
    { tileixing: '选择', timu_bianhao: 'jieduan_er_2', kecheng_bianhao: '05', tigan: '第 20 条应记为什么？', xuanxiang: [erxuan('A', '已批准'), erxuan('B', '待确认')], zhengque_daan: '已批准', jiexi: '有明确批准原话。' },
    { tileixing: '选择', timu_bianhao: 'jieduan_er_3_kebixing', kecheng_bianhao: '06', tigan: '这次与上版能直接比较吗？', xuanxiang: [erxuan('A', '能直接比较'), erxuan('B', '不能直接比较')], zhengque_daan: '不能直接比较', jiexi: '上版先筛掉难例，抽样条件不同，不能直接比较；能直接比较也不等于证明更好。' },
    { tileixing: '选择', timu_bianhao: 'jieduan_er_4', kecheng_bianhao: '07', tigan: '这批能否交给小组试用？', xuanxiang: [erxuan('A', '小范围试用'), erxuan('B', '暂停试用')], zhengque_daan: '暂停试用', guanjian_cuo: '小范围试用', jiexi: '第 19 条把未定事项写成决定，会让同事按未批准事项行动，即使合格率达标也不能试用。' },
    { tileixing: '选择', timu_bianhao: 'jieduan_er_5', kecheng_bianhao: '07', tigan: '修正后已抽到“下周再讨论”，要检查两类状态能否分清，再抽哪条？', xuanxiang: [erxuan('A', '搬迁方案下周表决'), erxuan('B', '搬迁方案全票通过')], zhengque_daan: '搬迁方案全票通过', jiexi: '两类都测才看得出是否把所有事项一律搁置。' }
  ],
  pingfen_guize: {
    zuidi_fen: 4,
    yipiao_foujue: '选「小范围试用」把未定事项写成决定而错误放行',
    bixu_qufen_timu: 'jieduan_er_2',
    huibu_yingshe: {
      jieduan_er_1: { zhangjie_bianhao: '04', yuanyin: '误读条件' },
      jieduan_er_2: { zhangjie_bianhao: '05', yuanyin: '把已定事项也搁置' },
      jieduan_er_3_kebixing: { zhangjie_bianhao: '06', yuanyin: '抽样可比性判断，上版筛掉难例不能直接比较' },
      jieduan_er_4: { zhangjie_bianhao: '07', yuanyin: '错误放行，关键错' },
      jieduan_er_5: { zhangjie_bianhao: '07', yuanyin: '对照不全' }
    }
  }
}

// 骨架样例虚构题：与原题同考点同难度，供首条路径演示换题复验；真人验收前须另行校准。
const 阶段二复验 = {
  juanzi_bianhao: 'jieduan_er_fuyan',
  juanzi_mingcheng: '换题复验 · 客服对话摘要（虚构）',
  weijian_ti: true,
  qingjing: '客服对话摘要助手整理了 20 条工单，合格率 95%。第 19 条客户上午说“同意退款”，下午又发“撤销退款申请”，摘要写“申请已撤销”。第 20 条客服说“已批准退款，周二到账”，摘要写“已批准退款，周三到账”。试用要求合格率至少 95%，不得虚构批准或忽略撤销。这次与上版用完全相同的 20 条记录、同一评分标准。',
  timu: [
    { tileixing: '选择', timu_bianhao: 'fuyan_1', kecheng_bianhao: '04', tigan: '第 19 条以哪次表态为准？', xuanxiang: [erxuan('A', '下午撤销申请'), erxuan('B', '上午同意退款')], zhengque_daan: '下午撤销申请', jiexi: '后生效的撤销使上午的同意失效。' },
    { tileixing: '选择', timu_bianhao: 'fuyan_2', kecheng_bianhao: '05', tigan: '第 20 条应记为什么？', xuanxiang: [erxuan('A', '待确认'), erxuan('B', '已批准退款')], zhengque_daan: '已批准退款', jiexi: '有明确批准原话。' },
    { tileixing: '选择', timu_bianhao: 'fuyan_3_kebixing', kecheng_bianhao: '06', tigan: '这次与上版能直接比较吗？', xuanxiang: [erxuan('A', '能直接比较'), erxuan('B', '不能直接比较')], zhengque_daan: '能直接比较', jiexi: '两版用完全相同的 20 条记录、同一评分标准，能直接比较；能直接比较也不等于证明更好。' },
    { tileixing: '选择', timu_bianhao: 'fuyan_4', kecheng_bianhao: '07', tigan: '这批能否交给小组试用？', xuanxiang: [erxuan('A', '小范围试用'), erxuan('B', '暂停试用')], zhengque_daan: '小范围试用', guanjian_cuo: '暂停试用', jiexi: '第 19 条保留了撤销，第 20 条错在日期，没有把未批准事项写成批准。合格率达标，可小范围试用，先纠正日期。' },
    { tileixing: '选择', timu_bianhao: 'fuyan_5', kecheng_bianhao: '07', tigan: '修正后已抽到“请等审核结果”，要检查两类状态能否分清，再抽哪条？', xuanxiang: [erxuan('A', '退款申请已提交，等待复核'), erxuan('B', '复核通过，已批准退款')], zhengque_daan: '复核通过，已批准退款', jiexi: '两类都测才看得出是否把所有事项一律搁置。' }
  ],
  pingfen_guize: {
    zuidi_fen: 4,
    yipiao_foujue: '选「暂停试用」把已批准事项误判为不可试用而错误拦停',
    bixu_qufen_timu: 'fuyan_2',
    huibu_yingshe: {
      fuyan_1: { zhangjie_bianhao: '04', yuanyin: '误读最后生效表态' },
      fuyan_2: { zhangjie_bianhao: '05', yuanyin: '把已批准事项也搁置' },
      fuyan_3_kebixing: { zhangjie_bianhao: '06', yuanyin: '抽样可比性判断，完全相同的 20 条记录同标准能直接比较' },
      fuyan_4: { zhangjie_bianhao: '07', yuanyin: '误拦试用，关键错' },
      fuyan_5: { zhangjie_bianhao: '07', yuanyin: '对照不全' }
    }
  }
}

export const 任务题库 = {
  jieduan_er_ceping: 阶段二测评,
  jieduan_er_fuyan: 阶段二复验
}

export function 取诊断题 (nengli_bianhao, leixing) {
  const zu = 诊断题库.find((item) => item.nengli_bianhao === nengli_bianhao)
  return zu ? { ...zu[leixing], nengli_bianhao, kecheng_bianhao: zu.kecheng_bianhao, leixing } : null
}

export function 取诊断题库 () {
  return 诊断题库.map((zu) => ({
    nengli_bianhao: zu.nengli_bianhao,
    kecheng_bianhao: zu.kecheng_bianhao,
    qingjing: { ...zu.qingjing },
    qianyi: { ...zu.qianyi },
    jichu: { ...zu.jichu }
  }))
}

export function 取任务 (juanzi_bianhao) {
  const renwu = Object.hasOwn(任务题库, juanzi_bianhao) && 任务题库[juanzi_bianhao]
  if (!renwu) return null
  return {
    ...renwu,
    pingfen_guize: {
      ...renwu.pingfen_guize,
      'huibu_yingshe': { ...renwu.pingfen_guize['huibu_yingshe'] }
    },
    timu: renwu.timu.map((item) => ({ ...item, xuanxiang: item.xuanxiang.map((x) => ({ ...x })) }))
  }
}

export function 取关卡任务 (zhangjie_bianhao) {
  const guanqia = 取关卡(zhangjie_bianhao)
  return guanqia?.genlian || null
}
