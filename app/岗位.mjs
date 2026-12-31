// SOURCE: 学习端.md 7.1 模块契约 — 岗位只从招聘证据提炼职责与合格表现，岗位卡、能力目标读《能力体系》数据，不在这里另存副本。
// SOURCE: 能力体系.md 二 节点结构与 五 规则 4 — 能力按 paixu 排序，过滤 feiqi。
import 体系 from '../体系/体系数据.json' with { type: 'json' }

const 岗位 = 体系.gangwei.find((item) => !item.feiqi)

export const gangwei_bianhao = 岗位.gangwei_bianhao

export function 取岗位卡 () {
  return { gangwei_bianhao, gangwei_mingcheng: 岗位.gangwei_mingcheng, fangxiang: 岗位.fangxiang }
}

export function 取能力目标 () {
  return 体系.nengli
    .filter((item) => !item.feiqi && item.suoshu_gangwei === gangwei_bianhao)
    .sort((a, b) => a.paixu - b.paixu)
    .map(({ nengli_bianhao, nengli_mingcheng, mubiao_dengji, guancha_xingwei }) => ({
      nengli_bianhao, nengli_mingcheng, mubiao_dengji, guancha_xingwei
    }))
}
