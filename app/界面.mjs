// SOURCE: 学习端.md 1 路径与页面、5 对外内容与界面文案、7.4 视觉与随题素材 — 页面只负责展示与交互，判定与存储交学习引擎。
import { 建学习引擎 } from './学习引擎.mjs'
import { 图标 } from './图标.mjs'

const 首测 = 'jieduan_er_ceping'
const 复验 = 'jieduan_er_fuyan'
const 测评名 = { ceping: '阶段二测评', fuyan: '换题复验', chonglian: '原题重练' }
const 任务名 = { rumen_zhenduan: '入门测验', genlian: '跟练', [首测]: 测评名.ceping, [复验]: 测评名.fuyan }
// SOURCE: 学习端.md 导航与个人主页 — 四标签固定按序，未测也能切换。
const 页签名 = ['能力数据', '学习记录', '白露点评', '岗位介绍']
const 字标 = () => '<svg viewBox="93.014 0 886.17 86.992" role="img" aria-label="VIBE LEARNING"><use href="#vl-top"/></svg>'
const 头像 = '<span class="touxiang-tu" aria-hidden="true"></span>'
// SOURCE: 学习端.md 首次 — 三句开场逐句推进；仅第三句给两个独立选项。
const 欢迎话 = [
  '我是白露。你也想做 AI 产品经理吗？',
  '入门测验能帮你找出薄弱项。',
  '你想从哪儿开始？'
]
const 剧情选项 = [
  { caozuo: '诊断', wenben: '开始测验' },
  { caozuo: '跳过引导', wenben: '从头学' }
]
// 剧情底部控制只用图标，含义由 aria-label 说明。

// 登录预览仅作视觉示意：不收集凭据、不模拟登录，登录与协议勾选均禁用。
function 登录预览 () {
  return `<dialog class="denglu" aria-label="登录预览">
    <svg viewBox="0 0 1064.69 224.803" role="img" aria-label="VIBE LEARNING"><use href="#vl-full"/></svg>
    <button type="button" disabled>登录</button>
    <label><input type="checkbox" disabled>我已阅读并同意隐私协议</label>
    <form method="dialog"><button type="submit" class="denglu-jixu">以游客继续</button></form>
  </dialog>`
}

// 独立过场剧情：台词、选项与弹窗由调用方注入，选项不复用普通页面按钮。
function 过场剧情 ({ 台词, 选项, 句序 = 0, 名字 = '白露', 弹窗 = '' }) {
  const 末句 = 句序 >= 台词.length - 1
  const 首句 = 句序 <= 0
  const 选项按钮 = 选项.map(({ caozuo, wenben }) =>
    `<button type="button" class="huanying-xuan" data-caozuo="${esc(caozuo)}">${esc(wenben)}</button>`
  ).join('')
  const 控制按钮 = [
    ['后退', 首句],
    ['下一步', 末句],
    ['略过', 末句]
  ].map(([操作, 禁用]) =>
    `<button type="button" class="juqing-an" data-caozuo="${操作}" aria-label="${操作}"${禁用 ? ' disabled' : ''}>${图标(操作)}</button>`
  ).join('')
  return `<section class="huanying">
    <div class="huanying-chang">
      <img class="huanying-lihui" src="./白露-欢迎.png" alt="白露立绘" fetchpriority="high" decoding="async">
      ${末句 ? `<div class="huanying-caozuo">${选项按钮}</div>` : ''}
      <div class="huanying-duihua"${末句 ? ' tabindex="-1"' : ` tabindex="0" role="button" aria-label="${esc(台词[句序])}，点按或按回车继续"`}>
        <p class="huanying-ming">${esc(名字)}</p>
        <p class="huanying-pao">${esc(台词[句序])}</p>
      </div>
      <div class="juqing-kongzhi">${控制按钮}</div>
    </div>
    ${末句 ? 弹窗 : ''}
  </section>`
}

function esc (s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function 按钮 (操作, 文字, 类名 = '', 值 = '') {
  return `<button type="button" class="btn ${类名}" data-caozuo="${操作}" data-zhi="${esc(值)}">${esc(文字)}</button>`
}

function 双按钮 (左, 右) {
  return `<div class="fenye">${左}${右}</div>`
}

function 选择 (操作, 列表, 选中) {
  return `<div class="xuan-zu">${列表.map(({ xuanxiang_bianhao, xuanxiang_wenben }) =>
    `<button type="button" class="xuan" data-caozuo="${操作}" data-zhi="${esc(xuanxiang_wenben)}"${操作 === '选题' ? ` aria-pressed="${选中 === xuanxiang_wenben}"` : ''}>
      <span aria-hidden="true">${esc(xuanxiang_bianhao)}</span>${esc(xuanxiang_wenben)}</button>`
  ).join('')}</div>`
}

function 复盘 (作答) {
  return 作答.timu_zuoda.map((题, i) => {
    const 跳过 = 题.suoxuan_wenben == null
    const 错 = 作答.pingfen ? 作答.pingfen.cuowu_timu.includes(题.timu_bianhao) : 题.shifou_tongguo === false
    return `<details ${错 ? 'open' : ''}><summary>${跳过 ? '跳过 · ' : 错 ? '错题 · ' : ''}${i + 1}. ${esc(题.tigan_wenben)}</summary>
      ${跳过 ? '' : `<p>你的答案　${esc(题.suoxuan_wenben)}</p>`}
      ${(错 || 跳过) && 题.zhengque_wenben ? `<p>参考答案　${esc(题.zhengque_wenben)}</p>` : ''}<p class="ci">${esc(题.jiexi_wenben)}</p></details>`
  }).join('')
}

function 旧草稿复盘 (旧草稿) {
  const 诊断 = 旧草稿?.zhenduan?.yida_ti || []
  const 阶段 = 旧草稿?.timu?.timu_zuoda || []
  if (!诊断.length && !阶段.length) return ''
  return `<details><summary>旧版未完成草稿</summary>
    ${诊断.length ? `<p class="ci">旧版入门测验草稿</p>${复盘({ timu_zuoda: 诊断 })}` : ''}
    ${阶段.length ? `<p class="ci">旧版阶段题草稿</p>${阶段.map((题, i) => `<p>第 ${i + 1} 步${题.suoxuan_wenben ? ' · 已有作答　' + esc(题.suoxuan_wenben) : ' · 未记录作答'}</p>`).join('')}` : ''}
  </details>`
}

function 日期 (时间) {
  return 时间 ? new Date(时间).toLocaleDateString('zh-CN') : ''
}

function 问候 () {
  const 时 = new Date().getHours()
  return `${时 < 12 ? '早上好' : 时 < 18 ? '下午好' : '晚上好'}，同学`
}

export function 启动 (app, 引擎 = 建学习引擎(), 直达 = '') {
  let 入口 = 引擎.取入口()
  let 诊断作答 = null
  let 诊断编号 = null
  let 关卡, 跟练结果, 任务, 任务结果, 提示
  let 页 = 欢迎
  let 确认清除 = false
  let 主页标签 = '能力数据'
  let 标签回顶 = false
  let 卡详情 = ''
  let 地图展开 = false
  let 上一页 = null
  let 触屏起点 = null
  let 欢迎句 = 0
  let 登录预览已弹 = false
  // SOURCE: 学习端.md 答题用时 — 题目在前台获焦点起计至离题或提交；切后台、失焦、暂停、看解析停计，返回续计。
  let 计时 = null
  function 开始新题 () {
    上一页 = null
    计时 = { 起: Date.now(), 已停: 0, 隐藏: false }
  }
  function 暂停计时 () {
    if (!计时 || 计时.隐藏) return
    计时.已停 += Date.now() - 计时.起
    计时.隐藏 = true
  }
  function 继续计时 () {
    if (!计时 || !计时.隐藏) return
    计时.起 = Date.now()
    计时.隐藏 = false
  }
  function 取用时 () {
    if (!计时) return null
    const 毫 = 计时.已停 + (计时.隐藏 ? 0 : Date.now() - 计时.起)
    return Math.max(0, Math.round(毫 / 1000))
  }
  const 文档 = app.ownerDocument
  文档?.addEventListener?.('visibilitychange', () => { if (文档.hidden) 暂停计时(); else 继续计时() })

  function 检查 (结果) {
    提示 = 结果.yuan_yin ? 结果 : null
    return 结果.shifou_baocun
  }

  // 无计划时按诊断草稿、诊断结果、首次欢迎的顺序恢复；有计划直接回主页。
  function 起始页 () {
    入口 = 引擎.取入口()
    诊断编号 = 入口.caogao?.zhenduan?.zuoda_bianhao || null
    const 我的 = 引擎.取我的()
    诊断作答 = !入口.jihua && 我的.zuoda?.length
      ? 我的.zuoda.findLast(x => x.juanzi_bianhao === 'rumen_zhenduan' && x.neirong_banben === 引擎.neirong_banben)
      : null
    return 入口.jihua ? 主页 : 诊断编号 ? 诊断 : 诊断作答 ? 测验结果 : 欢迎
  }

  页 = 起始页()
  if (页 === 诊断) 开始新题()

  function 返回起点 (单按钮 = false) {
    return 按钮('地图', '返回主页', 单按钮 ? 'btn-zhu' : 'btn-bai')
  }

  function 顶栏 (概况, 是主页) {
    const { gangwei_mingcheng, fangxiang } = 入口.gangwei_ka
    if (是主页) {
      const 百分比 = 概况?.百分比 ?? 0
      return `<div class="geren-tou"><div><div class="pinpai">${字标()}</div><p class="wenhou">${问候()}</p></div>${头像}</div>
        <div class="mubiao-ka"><img class="mubiao-lihui" src="./白露.png" alt="白露立绘"><div class="mubiao-wen"><p>目标 · ${esc(gangwei_mingcheng)}（${esc(fangxiang)}）</p><p role="progressbar" aria-label="课程进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${百分比}">课程进度 ${百分比}%</p></div></div>`
    }
    const 进度 = 概况
      ? `<p class="yonghu-jindu">实际已学 <b>${概况.已学}</b> / 本期 <b>${概况.本期}</b><span>${概况.百分比}%</span></p>
        <div class="yonghu-tiao" role="progressbar" aria-label="本期学习进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${概况.百分比}"><span style="width:${概况.百分比}%"></span></div>`
      : ''
    return `<div class="yonghu">${头像}
      <div class="yonghu-wen"><div class="ding-zuo"><span class="ding-gangwei">目标岗位 · ${esc(gangwei_mingcheng)} · ${esc(fangxiang)}</span></div>${进度}</div></div>`
  }

  function 渲染 () {
    const 旧滚动 = app.querySelector?.('.mianban-nei')?.scrollTop || 0
    const 回顶 = 标签回顶
    标签回顶 = false
    const 是欢迎 = 页 === 欢迎
    const 是主页 = 页 === 主页
    const 有地图 = 是主页 && Boolean(入口.jihua)
    const 换页 = 页 !== 上一页
    const 活动 = app.ownerDocument?.activeElement
    const 焦点操作 = !换页 ? 活动?.dataset?.caozuo : null
    const 焦点在抽屉 = !换页 && Boolean(活动?.closest?.('.chouti, .zhezhao'))
    const 概况 = 有地图 ? 地图概况() : null
    const 内容 = 是欢迎 ? 欢迎() : 是主页 ? 主页(概况) : 页()
    const 背景锁 = 有地图 && 地图展开 ? ' inert aria-hidden="true"' : ''
    const 提示栏 = 提示 ? `<div class="gao" role="alert"${背景锁}>${提示.shifou_baocun === false ? '未保存 · ' : ''}${esc(提示.yuan_yin)}${提示.ke_fuzhi_wenben ? `<textarea class="zuo" readonly aria-label="复制当前输入">${esc(提示.ke_fuzhi_wenben)}</textarea>` : ''}</div>` : ''
    app.ownerDocument?.body?.classList.toggle('quan-huanying', 是欢迎)
    if (是欢迎) {
      app.className = 'ye ye-huanying'
      app.innerHTML = `${提示栏}<main class="zhuti">${内容}</main>`
    } else {
      const 答题页 = 页 === 诊断 || 页 === 作答 || 页 === 学习
      app.className = `ye${有地图 ? ' ye-ditu' : ''}${有地图 && 地图展开 ? ' tu-zhankai' : ''}${答题页 ? ' ye-zuoda' : ''}`
      app.innerHTML = `<header class="dinglan"${背景锁}>${顶栏(概况, 是主页)}</header>
        ${提示栏}
        <main class="zhuti"${背景锁}>${内容}</main>
        ${有地图 ? 地图抽屉(概况) : ''}
        ${有地图 && 地图展开 ? '<div class="zhezhao" data-caozuo="开关地图" aria-hidden="true"></div>' : ''}`
    }
    if (换页) {
      app.querySelector('h2')?.setAttribute('tabindex', '-1')
      app.querySelector('h2')?.focus({ preventScroll: true })
      app.ownerDocument?.defaultView.scrollTo(0, 0)
      上一页 = 页
    } else {
      const 面板 = app.querySelector?.('.mianban-nei')
      if (面板) 面板.scrollTop = 回顶 ? 0 : 旧滚动
      if (焦点操作 || 焦点在抽屉) {
        const 目标 = 焦点操作 === '选题' ? app.querySelector('.xuan[aria-pressed="true"]') : 焦点操作 && app.querySelector(`[data-caozuo="${焦点操作}"]`)
        if (目标) 目标.focus?.({ preventScroll: true })
        else if (焦点在抽屉) app.querySelector('.chouti-shoubing')?.focus?.({ preventScroll: true })
      }
    }
  }

  function 切抽屉 () {
    地图展开 = !地图展开
    渲染()
    app.querySelector('.chouti-shoubing')?.focus?.({ preventScroll: true })
  }

  // SOURCE: 学习端.md 7.4 载入 — 首屏立绘就绪后再收加载态；失败不挡页面，其余立绘随后预载。
  function 收启动遮罩 () {
    const 遮罩 = app.ownerDocument?.getElementById?.('qidong')
    if (!遮罩) return
    let 已收 = false
    const 收 = () => {
      if (已收) return
      已收 = true
      遮罩.classList?.add('yin')
      setTimeout(() => { 遮罩.hidden = true }, 220)
    }
    const 首图 = 页 === 欢迎 ? app.querySelector('.huanying-lihui')
      : 页 === 主页 ? app.querySelector('.mubiao-lihui') : null
    const 窗 = app.ownerDocument?.defaultView
    const 预热 = () => {
      if (!窗?.Image) return
      for (const 源 of ['./白露.png', './白露-出题.png', './白露-追问.png', './白露-鼓励.png']) {
        const 图 = new 窗.Image()
        图.src = 源
      }
    }
    if (typeof 窗?.requestIdleCallback === 'function') 窗.requestIdleCallback(预热, { timeout: 2000 })
    else setTimeout(预热, 300)
    if (!首图 || 首图.complete) { 收(); return }
    const 定时 = setTimeout(收, 12000)
    首图.addEventListener('load', () => { clearTimeout(定时); 收() }, { once: true })
    首图.addEventListener('error', () => { clearTimeout(定时); 收() }, { once: true })
  }

  // 面板与抽屉均从学习引擎接口派生，不新增存储字段。
  function 地图依据 () {
    const 地图数据 = 引擎.取地图()
    const 我的 = 引擎.取我的()
    const 当前版 = 我的.zuoda.filter(x => x.neirong_banben === 引擎.neirong_banben)
    const 诊断记录 = 当前版.filter(x => x.juanzi_bianhao === 'rumen_zhenduan')
    const 全记录 = 我的.zuoda.filter(x => x.juanzi_bianhao === 'rumen_zhenduan')
    const { caogao, lishi_caogao } = 引擎.取入口()
    return {
      地图数据,
      草稿: caogao?.timu || null,
      诊断草稿: caogao?.zhenduan || null,
      诊断: 诊断记录.at(-1) || null,
      测评: 当前版.findLast(x => x.pingfen && !x.chonglian) || null,
      有当版诊断: 诊断记录.length > 0,
      有旧诊断: 全记录.some(x => x.neirong_banben !== 引擎.neirong_banben),
      已学: 地图数据.kecheng_mulu.filter(x => x.yubei && x.zhuangtai === 'yi_xue' && x.zai_benqi).length,
      推荐: 地图数据.tuijian_dongzuo,
      lishi_caogao
    }
  }

  function 能力名称 (编号) {
    return 入口.nengli_mubiao.find(x => x.nengli_bianhao === 编号)?.nengli_mingcheng || ''
  }

  function 章节名称 (编号) {
    const 课 = 入口.kecheng_mulu.find(x => x.zhangjie_bianhao === 编号)
    return 课 ? `第 ${编号} 章 ${课.kecheng_mingcheng}` : `第 ${编号} 章`
  }

  // SOURCE: 学习端.md 导航与个人主页「白露点评」— 只保留差距依据与建议，当前评价与白露留言共用同一缺口口径。
  function 实际缺口 (诊断) {
    const 暂定 = 诊断?.zanding_dengji || {}
    const 测项 = 入口.nengli_mubiao.map(a => ({ ...a, 级: 暂定[a.nengli_bianhao] })).filter(a => a.级 != null)
    const 缺口 = 测项.filter(a => a.级 < a.mubiao_dengji)
      .sort((a, b) => (b.mubiao_dengji - b.级) - (a.mubiao_dengji - a.级))
    return { 测项, 缺口 }
  }

  function 雷达图 (诊断) {
    const 轴 = 入口.nengli_mubiao
    const 暂定 = 诊断?.zanding_dengji || {}
    const 圆心 = { x: 163.5, y: 150 }
    const 半径 = 74
    const 满级 = 5
    const 极坐标 = (序, 级) => {
      const 角 = -Math.PI / 2 + 序 * Math.PI / 3
      return [圆心.x + Math.cos(角) * 半径 * 级 / 满级, 圆心.y + Math.sin(角) * 半径 * 级 / 满级]
    }
    const 点串 = (序列) => 序列.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
    const 环网 = [1, 2, 3, 4, 5].map(级 =>
      `<polygon points="${点串(轴.map((_, i) => 极坐标(i, 级)))}" fill="none" stroke="#828282" stroke-width="1"/>`
    ).join('')
    const 轴线 = 轴.map((_, i) => {
      const [x, y] = 极坐标(i, 满级)
      return `<line x1="${圆心.x}" y1="${圆心.y}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#828282" stroke-width="1"/>`
    }).join('')
    const 目标 = 轴.map((a, i) => 极坐标(i, a.mubiao_dengji))
    const 目标线 = `<polygon points="${点串(目标)}" fill="none" stroke="#828282" stroke-width="1.5" stroke-dasharray="5 4"/>`
    const 已测 = 轴.map((a, i) => 暂定[a.nengli_bianhao] != null ? i : -1).filter(i => i >= 0)
    const 本次 = 已测.map(i => 极坐标(i, 暂定[轴[i].nengli_bianhao]))
    // 六轴齐全才闭合；缺轴不跨线，只显示已测点。
    const 本次线 = 已测.length === 轴.length
      ? `<polygon points="${点串(本次)}" fill="rgba(200,250,100,.35)" stroke="#000008" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`
      : ''
    const 本次点 = 本次.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#000008"/>`).join('')
    const 标签 = 轴.map((a, i) => {
      const [x, y] = 极坐标(i, 6.2)
      const 锚 = i === 0 || i === 3 ? 'middle' : i === 1 || i === 2 ? 'start' : 'end'
      const 级 = 暂定[a.nengli_bianhao]
      return `<text x="${x.toFixed(1)}" y="${(y - 2).toFixed(1)}" text-anchor="${锚}" class="lei-ming">${esc(a.nengli_mingcheng)}</text>
        <text x="${x.toFixed(1)}" y="${(y + 13).toFixed(1)}" text-anchor="${锚}" class="lei-fen">目标 ${a.mubiao_dengji} · ${级 == null ? '未测' : 级 + ' 级'}</text>`
    }).join('')
    const 图例 = `<g font-size="10" fill="#000008">
      <line x1="72" y1="282" x2="92" y2="282" stroke="#828282" stroke-width="1.5" stroke-dasharray="5 4"/><text x="98" y="286">目标</text>
      <line x1="160" y1="282" x2="180" y2="282" stroke="#000008" stroke-width="2.2"/><circle cx="170" cy="282" r="3.5" fill="#000008"/><text x="186" y="286">实测</text>
    </g>`
    return `<svg class="lei-da" viewBox="0 0 327 300" role="img" aria-label="能力雷达图，深色实线为实测等级，浅绿填充，虚线为目标等级">
      ${环网}${轴线}${目标线}${本次线}${本次点}${标签}${图例}</svg>`
  }

  // 当前版本原始作答派生，不新增字段、不跨版本混算。
  function 当前版作答 () {
    return 引擎.取我的().zuoda.filter(x => x.neirong_banben === 引擎.neirong_banben)
  }

  function 雷达详情 (诊断) {
    const 暂定 = 诊断?.zanding_dengji || {}
    const 依据 = new Map((诊断?.yiju || []).map(x => [x.nengli_bianhao, x]))
    return `<div class="lei-xiang">${入口.nengli_mubiao.map(a => {
      const 级 = 暂定[a.nengli_bianhao]
      const 证据 = 依据.get(a.nengli_bianhao)
      return `<p>${esc(a.nengli_mingcheng)} · ${级 == null ? '未测' : 级 + ' 级'} · 目标 ${a.mubiao_dengji} 级${证据 ? ' · ' + esc(证据.laiyuan) + ' · ' + esc(日期(证据.shijian)) : ''}</p>`
    }).join('')}</div>`
  }

  function 题数 (逐题) {
    const 对 = 逐题.filter(t => t.suoxuan_wenben != null && t.shifou_tongguo === true).length
    const 错 = 逐题.filter(t => t.suoxuan_wenben != null && t.shifou_tongguo === false).length
    const 跳 = 逐题.filter(t => t.suoxuan_wenben == null).length
    return { 对, 错, 跳 }
  }

  function 成长数据 (作答, 展开) {
    const { 对, 错, 跳 } = 题数(作答.flatMap(z => z.timu_zuoda))
    return `<div class="shuju-hang"><span>已提交作答</span><strong>${作答.length} 次</strong></div>
      <div class="shuju-hang"><span>答对 / 答错 / 跳过</span><strong>${对} / ${错} / ${跳}</strong></div>
      ${展开 ? `<div class="shuju-xiang">${作答.map((z, i) => {
        const 名 = z.chonglian ? 测评名.chonglian : 任务名[z.juanzi_bianhao] || '作答'
        const 分 = z.pingfen ? `${z.pingfen.defen}/${z.pingfen.manfen}` : z.shifou_tongguo == null ? '' : z.shifou_tongguo ? '通过' : '未通过'
        return `<p>${i + 1}. ${esc(名)}${分 ? ' · ' + esc(分) : ''} · ${esc(日期(z.tijiao_shijian))}</p>`
      }).reverse().join('')}</div>` : ''}`
  }

  function 当前科目成绩表 (作答, 课程, 展开) {
    const 行 = 课程.map(x => {
      const 最近 = 作答.findLast(z => z.juanzi_bianhao === 'genlian' && z.zhangjie_bianhao === x.zhangjie_bianhao)
      const 结果 = !最近 ? '未练' : 最近.timu_zuoda[0]?.shifou_tongguo === true ? '正确' : '错误'
      return `<div class="shuju-hang"><span>${esc(x.zhangjie_bianhao)} ${esc(x.kecheng_mingcheng)}</span><strong>${结果}</strong></div>`
    }).join('')
    const 详情 = !展开 ? '' : `<div class="chengji-xiang">${课程.map(x => {
      const 最近 = 作答.findLast(z => z.juanzi_bianhao === 'genlian' && z.zhangjie_bianhao === x.zhangjie_bianhao)
      return 最近 ? `<p>${esc(x.zhangjie_bianhao)} ${esc(x.kecheng_mingcheng)} · 最近跟练${最近.timu_zuoda[0]?.shifou_tongguo === true ? '正确' : '错误'} · ${esc(日期(最近.tijiao_shijian))}</p>` : ''
    }).filter(Boolean).join('')}</div>`
    return 行 + 详情
  }

  function 学习记录 (依据) {
    const { nengli_yiju, zuoda } = 引擎.取我的()
    const 旧草稿 = 引擎.取入口().lishi_caogao
    const 全有用时 = zuoda.length > 0 && zuoda.every(z => Number.isFinite(z.youxiao_miaoshu))
    const 累计用时 = 全有用时 ? zuoda.reduce((总, z) => 总 + z.youxiao_miaoshu, 0) : null
    return `<section class="shuju-ka" id="xuexi-jilu">${卡头('学习记录')}
      <div class="shuju-hang"><span>历史作答</span><strong>${zuoda.length} 次</strong></div>
      <div class="shuju-hang"><span>学习用时</span><strong>${累计用时 == null ? '暂无记录' : 累计用时 + ' 秒'}</strong></div>
      ${nengli_yiju.length ? `<details><summary>能力暂定级与依据</summary>${nengli_yiju.map(x => `<p>${esc(能力名称(x.nengli_bianhao))} · ${x.zanding_dengji} 级 · ${esc(x.laiyuan)}</p>`).join('')}</details>` : ''}
      ${zuoda.length ? zuoda.map((z, i) => {
        const 旧版 = z.neirong_banben !== 引擎.neirong_banben
        const 原次 = zuoda.findIndex(x => x.zuoda_bianhao === z.yuan_zuoda_bianhao)
        return `<details id="jilu-${i}"><summary>第 ${i + 1} 次 · ${旧版 ? '旧版待复验 · ' : ''}${z.chonglian ? 测评名.chonglian : 任务名[z.juanzi_bianhao]}${z.pingfen ? ' · ' + z.pingfen.defen + '/' + z.pingfen.manfen : ''}${z.chonglian ? ' · 仅练习' : z.shifou_tongguo == null ? '' : z.shifou_tongguo ? ' · 通过' : ' · 未通过'}</summary>
          <p class="ci">${esc(new Date(z.tijiao_shijian).toLocaleString('zh-CN'))}${z.youxiao_miaoshu == null ? '' : ' · ' + z.youxiao_miaoshu + ' 秒'}</p>
          ${原次 >= 0 ? `<p class="ci">第 ${原次 + 1} 次　${按钮('查原次', '查看原答', 'btn-wen', 原次)}</p>` : ''}
          ${z.qingjing ? `<p>${esc(z.qingjing)}</p>` : ''}${复盘(z)}</details>`
      }).reverse().join('') : '<p class="ci">还没有作答记录。</p>'}
      ${旧草稿复盘(旧草稿)}
      ${确认清除 ? '<p class="ci">清除后无法恢复。</p>' : ''}
      ${确认清除 ? 双按钮(按钮('取消', '取消', 'btn-bai'), 按钮('清除', '确认清除', 'btn-lv'))
        : 双按钮(按钮('问清除', '清除记录', 'btn-bai'), 依据.有当版诊断 && !诊断编号 ? 按钮('诊断', '重新测验', 'btn-lv') : '')}
    </section>`
  }

  function 岗位介绍 () {
    const { gangwei_mingcheng, fangxiang } = 入口.gangwei_ka
    return `<p class="gangwei-jieshao"><strong>${esc(gangwei_mingcheng)}</strong><span>${esc(fangxiang)}</span></p>`
  }

  function 卡头 (标题, 操作, 有详情) {
    const 展开 = 卡详情 === 操作
    return `<div class="ka-tou"><h2>${esc(标题)}</h2>${有详情 ? `<button type="button" class="kan-gengduo" data-caozuo="${操作}" aria-expanded="${展开}">${展开 ? '收起' : '查看更多'}</button>` : ''}</div>`
  }

  // SOURCE: 学习端.md 导航与个人主页「能力数据」与学习段位 — 首卡只显示引擎段位、星数与距下一段的差项，不写记录。
  function 段位卡 () {
    const 段位 = 引擎.取段位()
    const 缺口 = []
    if (段位.queshao_zhangjie.length) 缺口.push(`第 ${段位.queshao_zhangjie.join('、')} 章`)
    if (段位.queshao_ceping_manfen) 缺口.push('阶段二测评满分')
    const 下一句 = 段位.xia_yiduan ? `距${段位.xia_yiduan}还差${缺口.join('、')}` : '已到站内最高段位 · 下一步用真实项目证明'
    const 星点 = Array.from({ length: 段位.zong_xing }, (_, i) => `<i${i < 段位.yixing ? ' class="liang"' : ''}></i>`).join('')
    return `<section class="shuju-ka duanwei-ka">${卡头('学习段位')}
      <div class="duanwei-tou"><strong class="duanwei-ming">${esc(段位.duanwei_mingcheng)}</strong><span class="duanwei-xing">${段位.yixing} / ${段位.zong_xing} 星</span></div>
      <div class="duanwei-dian" role="img" aria-label="已点亮 ${段位.yixing} / ${段位.zong_xing} 星">${星点}</div>
      <p class="duanwei-xia">${esc(下一句)}</p>
    </section>`
  }

  function 数据面板 (依据) {
    if (主页标签 === '学习记录') return 学习记录(依据)
    if (主页标签 === '白露点评') return `<section class="shuju-ka">${白露点评(依据)}</section>`
    if (主页标签 === '岗位介绍') return `<section class="shuju-ka">${岗位介绍()}</section>`
    const 已测 = 实际缺口(依据.诊断).测项.length > 0
    const 作答 = 当前版作答()
    const 课程 = 依据.地图数据.kecheng_mulu.filter(x => x.yubei)
    const 有成绩详情 = 课程.some(x => 作答.some(z => z.juanzi_bianhao === 'genlian' && z.zhangjie_bianhao === x.zhangjie_bianhao))
    return `${段位卡()}<section class="shuju-ka lei-ka">${卡头('能力雷达图', '雷达详情', 已测)}
        ${已测 ? 雷达图(依据.诊断) : `<div class="kong-tai"><p>测一测，看看你的六项能力</p>${按钮('诊断', '补测', 'btn-ci')}</div>`}
        ${已测 && 卡详情 === '雷达详情' ? 雷达详情(依据.诊断) : ''}
      </section>
      <section class="shuju-ka">${卡头('成长数据', '成长详情', 作答.length > 0)}
        ${成长数据(作答, 卡详情 === '成长详情')}
      </section>
      <section class="shuju-ka">${卡头('当前科目成绩表', '成绩详情', 有成绩详情)}
        ${当前科目成绩表(作答, 课程, 卡详情 === '成绩详情')}
      </section>`
  }

  // SOURCE: 学习端.md 3.1 白露带练与导航「白露点评」— 只由本机真实作答推导，差距依据、分数与建议各说一次。
  function 白露点评 (依据) {
    const { 诊断, 测评 } = 依据
    const 句 = []
    if (诊断) {
      const { 测项, 缺口 } = 实际缺口(诊断)
      const 错数 = (诊断.timu_zuoda || []).filter(t => t.shifou_tongguo === false).length
      const 跳过数 = (诊断.timu_zuoda || []).filter(t => t.suoxuan_wenben == null).length
      if (测项.length) {
        句.push(`我看入门诊断（${esc(日期(诊断.tijiao_shijian))}）：已测 ${测项.length} / ${入口.nengli_mubiao.length} 项，答错 ${错数} 题，跳过 ${跳过数} 题。`)
        句.push(缺口.length
          ? `差距在${缺口.slice(0, 2).map(a => `${esc(a.nengli_mingcheng)} ${a.级} 级（目标 ${a.mubiao_dengji} 级）`).join('、')}，建议先从差距最大的一项补起。`
          : '已测各项都达到目标，按解锁顺序继续练。')
      } else {
        句.push('入门测验还没测出等级，可以再测一次。')
      }
    }
    if (测评) {
      const 分 = 测评.pingfen
      const 测评称 = 测评.juanzi_bianhao === 复验 ? 测评名.fuyan : 测评名.ceping
      const 结论 = 测评.chonglian ? '仅练习' : 分.shifou_tongguo ? '通过' : '未通过'
      句.push(`${测评称} · ${分.defen} / ${分.manfen}　${结论}。`)
      if (分.guanjian_cuo) 句.push('关键判断有误，先复查试用条件。')
      if (分.huibu?.length) 句.push(`错项指向${分.huibu.map(章节名称).join('、')}，${测评.juanzi_bianhao === 复验 ? '建议先回补对应章节。' : '建议回补后再换未见题复验。'}`)
      else 句.push('没有待回补章节，建议换情境再验证一次。')
    }
    if (!诊断 && !测评) 句.push('还没测过，先补测，我再按你的作答指路。')
    return `${卡头('白露点评')}
      <div class="bailu-liuyan"><img class="liuyan-tou" src="./白露.png" alt="">
        <div><p class="liuyan-ming">白露</p><p class="liuyan-pao">${esc(句.join('\n'))}</p></div></div>`
  }

  // 按目标句序跳转并与逐句到达同一句保持一致；到末句首次弹登录预览，关闭后焦点回对白。
  function 欢迎跳转 (目标句序) {
    if (目标句序 < 0 || 目标句序 >= 欢迎话.length || 目标句序 === 欢迎句) return
    欢迎句 = 目标句序
    渲染()
    if (欢迎句 === 欢迎话.length - 1 && !登录预览已弹) {
      const 窗 = app.querySelector?.('dialog.denglu')
      if (窗?.showModal && !窗.open) {
        登录预览已弹 = true
        窗.showModal()
        return
      }
    }
    app.querySelector('.huanying-duihua')?.focus?.({ preventScroll: true })
  }

  function 欢迎 () {
    return 过场剧情({ 台词: 欢迎话, 选项: 剧情选项, 句序: 欢迎句, 弹窗: 登录预览() })
  }

  function 主页 (概况) {
    return `<div class="qie-hang" role="tablist" aria-label="能力面板视图">
        ${页签名.map(名 => `<button type="button" class="qie${主页标签 === 名 ? ' qie-dang' : ''}" data-caozuo="${名}" role="tab" aria-pressed="${主页标签 === 名}">${名}</button>`).join('')}
      </div>
      <div class="mianban-nei">${数据面板(概况 ? 概况.依据 : 地图依据())}</div>`
  }

  function 地图概况 () {
    const 依据 = 地图依据()
    const { 地图数据, 草稿, 推荐, 已学, 诊断草稿 } = 依据
    const { benqi_kemu } = 引擎.取入口()
    const 课程 = 地图数据.kecheng_mulu.filter(x => x.yubei)
    const 本期 = benqi_kemu.length || 课程.length
    const 百分比 = 本期 ? Math.min(100, Math.round(已学 / 本期 * 100)) : 0
    return { 依据, 地图数据, 草稿, 推荐, 课程, 本期, 已学, 百分比, 诊断草稿 }
  }

  function 章卡 (编号, 内容, 锁定) {
    return 锁定
      ? `<div class="ke-ka suo">${内容}</div>`
      : `<button type="button" class="ke-ka" data-caozuo="进关卡" data-zhi="${esc(编号)}">${内容}</button>`
  }

  function 地图抽屉 (概况 = 地图概况()) {
    const { 地图数据, 草稿, 推荐, 课程, 诊断草稿 } = 概况
    const 当前章 = 推荐.leixing === 'guanqia' ? 推荐.zhangjie_bianhao : 课程.at(-1)?.zhangjie_bianhao || '06'
    const 章卡列表 = 课程.map(x => {
      const 编号 = x.zhangjie_bianhao
      const 主选 = !草稿 && 推荐.leixing === 'guanqia' && 推荐.zhangjie_bianhao === 编号
      const 状态 = !x.ke_jinru ? '未解锁'
        : x.zhuangtai === 'yi_xue' ? '复习'
          : 地图数据.huibu.includes(编号) ? '回补'
            : 主选 ? '下一关' : ''
      const 能力 = 能力名称(x.nengli_bianhao)
      return 章卡(编号, `<span class="ke-hao">${esc(编号)}</span><span class="ke-wen"><strong>跟练 · ${esc(x.kecheng_mingcheng)}</strong><small>${状态 ? esc(能力) + ' · ' + 状态 : esc(能力)}</small></span><span class="ke-jian">${图标(x.ke_jinru ? '右箭头' : '锁')}</span>`, !x.ke_jinru)
    })
    const 末卡 = [
      草稿 ? `<button type="button" class="ke-ka" data-caozuo="续答" data-zhi="${esc(草稿.juanzi_bianhao)}"><span class="ke-hao">续答</span><span class="ke-wen"><strong>${esc(测评名[草稿.juanzi_bianhao] || 测评名.ceping)}</strong><small>继续作答</small></span><span class="ke-jian">${图标('右箭头')}</span></button>` : '',
      诊断草稿 ? `<button type="button" class="ke-ka" data-caozuo="诊断" data-zhi=""><span class="ke-hao">补测</span><span class="ke-wen"><strong>入门测验</strong><small>继续测验</small></span><span class="ke-jian">${图标('右箭头')}</span></button>` : '',
      !草稿 && 推荐.leixing !== 'guanqia' && 引擎.取任务(推荐.juanzi_bianhao)
        ? `<button type="button" class="ke-ka" data-caozuo="测评" data-zhi="${esc(推荐.juanzi_bianhao)}"><span class="ke-hao">测评</span><span class="ke-wen"><strong>${esc(测评名[推荐.leixing] || 测评名.ceping)}</strong><small>${推荐.leixing === 'chonglian' ? '原题重练 · 仅练习' : 推荐.leixing === 'fuyan' ? '换未见题复验' : '判断能否试用'}</small></span><span class="ke-jian">${图标('右箭头')}</span></button>`
        : ''
    ].join('')
    const 列表 = 地图展开
      ? `<h3 class="zhang-ming">${esc(章节名称(当前章))}</h3><div class="ke-liebiao">${章卡列表.join('')}${末卡}</div>`
      : ''
    return `<section class="chouti${地图展开 ? ' chouti-kai' : ''}" aria-label="学习地图">
      <div class="chouti-tou">
        <button type="button" class="chouti-shoubing" data-caozuo="开关地图" aria-expanded="${地图展开}" aria-controls="chouti-nei" aria-label="${地图展开 ? '下拉收起学习地图' : '上滑展开学习地图'}"><span class="ditu-biao">学习地图</span><span class="ditu-tishi">${地图展开 ? '下拉收起' : '上滑展开'}<span class="ditu-jian">${图标('上箭头')}</span></span></button>
      </div>
      <div class="chouti-nei${地图展开 ? '' : ' chouti-yin'}" id="chouti-nei">${列表}</div>
    </section>`
  }

  function 诊断 () {
    const 题 = 引擎.取诊断题(诊断编号)
    if (!题) {
      const 诊断结果 = 引擎.结束诊断(诊断编号)
      if (!检查(诊断结果)) return 双按钮(返回起点(), 按钮('诊断', '重试', 'btn-lv'))
      诊断编号 = null
      诊断作答 = 诊断结果.zuoda
      页 = 测验结果
      return 测验结果()
    }
    return `<div class="ti-tou"><h2>入门测验</h2><span>第 ${题.tihao} 题 · 最多 ${题.tiliang_shangxian} 题</span></div>
      <progress aria-label="测验进度" max="${题.tiliang_shangxian}" value="${题.tihao}"></progress>
      <p class="tigan">${esc(题.tigan)}</p>
      ${选择('答诊断', 题.xuanxiang)}${双按钮(返回起点(), 按钮('跳过', '跳过这题', 'btn-lv'))}`
  }

  function 测验结果 () {
    const { 对, 错, 跳 } = 题数(诊断作答.timu_zuoda)
    const 上次 = 当前版作答().findLast(x => x.juanzi_bianhao === 诊断作答.juanzi_bianhao && x.zuoda_bianhao !== 诊断作答.zuoda_bianhao)
    return `<h2>入门测验结果</h2>
      <div class="chengji-ka"><strong>${对 + 错 ? 对 + ' / ' + (对 + 错) : '暂无成绩'}</strong>
        <div class="tishu"><span>答对 ${对}</span><span>答错 ${错}</span><span>跳过 ${跳}</span></div></div>
      <div class="fenye">${按钮('地图', '进入主页', 'btn-zhu')}</div>
      <section class="shuju-ka">${雷达图(诊断作答)}<ul class="nengli-duizhao">${入口.nengli_mubiao.map(x => {
      const 等级 = 诊断作答.zanding_dengji?.[x.nengli_bianhao]
      const 课程 = 入口.kecheng_mulu.find(k => k.yubei && k.nengli_bianhao === x.nengli_bianhao)
      const 前级 = 上次?.zanding_dengji?.[x.nengli_bianhao]
      const 变化 = 前级 && 等级 && 前级 !== 等级 ? '上次 ' + 前级 + ' 级 → ' : ''
      return `<li><strong>${esc(x.nengli_mingcheng)}</strong><span>${变化}${等级 ? '暂定 ' + 等级 + ' 级' : '未测'} · 目标 ${x.mubiao_dengji} 级</span>${课程 ? `<span class="ci">第 ${课程.zhangjie_bianhao} 章${课程.kecheng_mingcheng === x.nengli_mingcheng ? '' : ' ' + esc(课程.kecheng_mingcheng)}</span>` : ''}</li>`
    }).join('')}</ul></section>
      <details class="fupan"><summary>查看作答依据与解析</summary>${复盘(诊断作答)}</details>`
  }

  function 学习 () {
    const { shifan, genlian, shuyu_biao } = 关卡
    const 术语 = (shuyu_biao || []).map((t) => ({ 名: t.shuyu_mingcheng, 释义: 引擎.取术语释义(t.shuyu_mingcheng) })).filter((x) => x.释义)
    const 通过 = Boolean(跟练结果?.zuoda.shifou_tongguo)
    const 动作 = !跟练结果 ? '出题' : 通过 ? '鼓励' : '追问'
    const 推荐 = 引擎.取地图().tuijian_dongzuo
    const 下一步 = !跟练结果 ? ''
      : 通过 ? 推荐.leixing === 'guanqia'
          ? 按钮('进关卡', '下一关', 'btn-lv', 推荐.zhangjie_bianhao)
          : 按钮('测评', 推荐.leixing === 'ceping' ? '阶段测评' : (测评名[推荐.leixing] || '阶段测评'), 'btn-lv', 推荐.juanzi_bianhao)
        : 按钮('重试跟练', '重试跟练', 'btn-lv')
    return `<h2>${esc(关卡.kecheng_mingcheng)}</h2>
      <section class="shifan"><h3>示范</h3><p>${esc(shifan.qingjing)}</p><p>${esc(shifan.zuofa)}</p>
      ${术语.map(({ 名, 释义 }) => `<details><summary>${esc(名)}（${esc(释义.yingwen)}）是什么意思？</summary>${esc(释义.shiyi)}</details>`).join('')}
      </section>
      <div class="genlian-ti"><img src="./白露-${动作}.png" alt=""><div><h3>跟练</h3><p>${esc(genlian.tigan)}</p></div></div>
      ${跟练结果 ? `<p class="fankui${通过 ? ' tongguo' : ''}" role="status"><strong>${通过 ? '答对了' : '再看一次示范'}</strong>${esc(跟练结果.jiexi_wenben)}</p>` : 选择('交跟练', genlian.xuanxiang)}
      ${双按钮(返回起点(!下一步), 下一步)}`
  }

  function 开始测评 (编号) {
    if (!编号) return
    const 卷 = 引擎.取任务(编号)
    if (!卷) {
      提示 = { yuan_yin: '该测评尚未解锁' }
      return
    }
    const 草稿 = 卷.caogao ?? {
      juanzi_bianhao: 编号, zuoda_bianhao: 引擎.新作答编号(),
      yuan_zuoda_bianhao: 卷.yuan_zuoda_bianhao ?? null, timu_zuoda: []
    }
    const 步 = Math.max(0, 草稿.timu_zuoda.length - 1)
    任务 = { 卷, 草稿, 步 }
    if (!草稿.timu_zuoda.length && !保存步骤(0)) return
    开始新题()
    页 = 作答
  }

  function 保存步骤 (步, 文本, 用时 = null) {
    const { 草稿, 卷 } = 任务
    const 题 = 卷.timu[步]
    草稿.timu_zuoda[步] = 引擎.组逐题({
      juanzi_bianhao: 草稿.juanzi_bianhao, timu_bianhao: 题.timu_bianhao,
      suoxuan_wenben: 文本 ?? null, youxiao_miaoshu: 用时
    })
    return 检查(引擎.存任务草稿(草稿))
  }

  function 作答 () {
    const { 卷, 草稿, 步 } = 任务
    const 题 = 卷.timu[步]
    const 值 = 草稿.timu_zuoda[步]?.suoxuan_wenben
    const 末步 = 步 === 卷.timu.length - 1
    const 标题 = 卷.chonglian ? 测评名.chonglian : 卷.juanzi_mingcheng
    return `<div class="ti-tou"><h2>${esc(标题)}</h2><span>第 ${步 + 1} / ${卷.timu.length} 步</span></div>
      <progress aria-label="作答进度" max="${卷.timu.length}" value="${步 + 1}"></progress>
      <p class="qingjing">${esc(卷.qingjing)}</p><h3 class="tigan">${esc(题.tigan)}</h3>
      ${选择('选题', 题.xuanxiang, 值)}
      ${双按钮(返回起点(), 按钮('下一步', 末步 ? '整组提交' : '下一步', 'btn-lv'))}`
  }

  function 成绩 () {
    const { pingfen: 分, zuoda: 答卷 } = 任务结果
    const 推荐 = 引擎.取地图().tuijian_dongzuo
    const 可补 = 入口.kecheng_mulu.find(x => x.yubei && x.zhangjie_bianhao === 推荐.zhangjie_bianhao && 分.huibu.includes(x.zhangjie_bianhao))
    return `<section class="chengji-ka${分.shifou_tongguo ? ' yiguo' : ''}"><p>${esc(任务名[答卷.juanzi_bianhao] || '阶段测评')}</p><h2>${答卷.chonglian ? '原题重练 · ' : ''}${分.defen} / ${分.manfen}　${答卷.chonglian ? '仅练习' : 分.shifou_tongguo ? '通过' : '未通过'}</h2></section>
      ${分.guanjian_cuo ? '<p class="gao">关键判断有误，请复查试用条件。</p>' : ''}
      ${分.huibu.length ? `<p>建议回补第 ${分.huibu.map(esc).join('、')} 章</p>` : ''}
      ${双按钮(返回起点(!可补), 可补 ? 按钮('进关卡', '回补', 'btn-lv', 可补.zhangjie_bianhao) : '')}
      <h3>逐题复盘</h3><div class="fupan">${复盘(答卷)}</div>`
  }

  function 进关卡 (编号) {
    const 项 = 引擎.取地图().kecheng_mulu.find(x => x.zhangjie_bianhao === 编号)
    if (!项?.ke_jinru) {
      提示 = { yuan_yin: '该关卡尚未解锁' }
      页 = 起始页()
      return
    }
    关卡 = 引擎.取关卡(编号)
    if (!关卡) {
      提示 = { yuan_yin: '该关卡尚未解锁' }
      页 = 起始页()
      return
    }
    跟练结果 = null
    开始新题()
    页 = 学习
  }

  function 清深链 () {
    const 窗口 = app.ownerDocument?.defaultView
    if (!窗口) return
    const 地址 = new URL(窗口.location.href)
    地址.searchParams.delete('zhangjie_bianhao')
    窗口.history.replaceState(窗口.history.state, '', 地址)
  }

  app.addEventListener('click', e => {
    const 按下 = e.target.closest('[data-caozuo]')
    if (!按下) {
      if (页 === 欢迎 && 欢迎句 < 欢迎话.length - 1 && e.target.closest?.('.huanying-duihua')) 欢迎跳转(欢迎句 + 1)
      else if (页 === 主页 && 入口.jihua && e.target.closest?.('.chouti-tou')) 切抽屉()
      return
    }
    const { caozuo, zhi } = 按下.dataset
    if (页 === 欢迎 && (caozuo === '后退' || caozuo === '下一步' || caozuo === '略过')) {
      if (caozuo === '后退') 欢迎跳转(欢迎句 - 1)
      else if (caozuo === '下一步') 欢迎跳转(欢迎句 + 1)
      else 欢迎跳转(欢迎话.length - 1)
      return
    }
    if (caozuo === '开关地图') {
      切抽屉()
      return
    } else if (页签名.includes(caozuo)) {
      主页标签 = caozuo
      确认清除 = false
      标签回顶 = true
      渲染()
      return
    } else if (caozuo === '雷达详情' || caozuo === '成长详情' || caozuo === '成绩详情') {
      卡详情 = 卡详情 === caozuo ? '' : caozuo
      渲染()
      return
    } else if (caozuo === '诊断') {
      const 结果 = 引擎.开始诊断()
      if (检查(结果)) { 诊断编号 = 结果.zuoda_bianhao; 页 = 诊断; 开始新题() }
    } else if (caozuo === '跳过引导') {
      const 结果 = 引擎.开始学习()
      if (检查(结果)) { 页 = 起始页(); 地图展开 = false }
    } else if (caozuo === '答诊断' || caozuo === '跳过') {
      const 题 = 引擎.取诊断题(诊断编号)
      if (题) {
        const 结果 = 引擎.答诊断题({
          zuoda_bianhao: 诊断编号, timu_bianhao: 题.timu_bianhao,
          suoxuan_wenben: zhi || null, tiaoguo: caozuo === '跳过', youxiao_miaoshu: 取用时()
        })
        if (检查(结果) && 结果.haiyou_yiti) 开始新题()
      } else {
        提示 = { yuan_yin: '当前题目已变化，请重新开始' }
      }
    } else if (caozuo === '地图') {
      if (!引擎.取入口().jihua) {
        const 结果 = 引擎.开始学习()
        if (!检查(结果)) { 渲染(); return }
      }
      页 = 起始页()
      地图展开 = false
    } else if (caozuo === '进关卡') {
      进关卡(zhi)
    } else if (caozuo === '交跟练') {
      const 结果 = 引擎.交跟练({ zhangjie_bianhao: 关卡.zhangjie_bianhao, suoxuan_wenben: zhi, youxiao_miaoshu: 取用时() })
      if (检查(结果)) 跟练结果 = 结果
    } else if (caozuo === '重试跟练') {
      跟练结果 = null
      开始新题()
    } else if (caozuo === '续答' || caozuo === '测评') {
      开始测评(zhi || 引擎.取入口().caogao?.timu?.juanzi_bianhao)
    } else if (caozuo === '选题') {
      保存步骤(任务.步, zhi)
    } else if (caozuo === '下一步') {
      const { 草稿, 步, 卷 } = 任务
      const 文本 = 草稿.timu_zuoda[步]?.suoxuan_wenben
      if (!引擎.有效选答(卷.timu[步], 文本)) 提示 = { yuan_yin: '请先作答' }
      else if (保存步骤(步, 文本, 取用时())) {
        if (步 < 卷.timu.length - 1) {
          保存步骤(++任务.步)
          开始新题()
        } else {
          任务结果 = 引擎.交任务(草稿)
          if (检查(任务结果)) 页 = 成绩
        }
      }
    } else if (caozuo === '查原次') {
      const 记录 = app.querySelector('#jilu-' + zhi)
      记录.open = true
      记录.scrollIntoView()
      return
    } else if (caozuo === '问清除' || caozuo === '取消') {
      确认清除 = caozuo === '问清除'
    } else if (caozuo === '清除' && 确认清除) {
      if (检查(引擎.清记录(true))) {
        任务 = null
        任务结果 = null
        关卡 = null
        跟练结果 = null
        诊断作答 = null
        诊断编号 = null
        欢迎句 = 0
        登录预览已弹 = false
        确认清除 = false
        地图展开 = false
        卡详情 = ''
        页 = 起始页()
      }
    }
    if (页 !== 主页) {
      地图展开 = false
      主页标签 = '能力数据'
      卡详情 = ''
    }
    入口 = 引擎.取入口()
    渲染()
  })

  // 游客继续或 Esc 关闭弹层后焦点回到末句，剧情选项仍可操作。
  app.addEventListener('close', e => {
    if (e.target?.matches?.('dialog.denglu')) app.querySelector('.huanying-duihua')?.focus?.({ preventScroll: true })
  }, true)

  // 抽屉把手支持上滑展开、下拉收起与方向键；仅把手截获纵向手势，避免与正文滚动冲突。
  app.addEventListener('touchstart', e => {
    if (!e.target.closest?.('.chouti-tou')) return
    const 点 = e.touches?.[0]
    if (点) 触屏起点 = 点.clientY
  }, { passive: true })
  app.addEventListener('touchcancel', () => { 触屏起点 = null }, { passive: true })
  app.addEventListener('touchend', e => {
    if (触屏起点 == null) return
    const 点 = e.changedTouches?.[0]
    const 位移 = 点 ? 点.clientY - 触屏起点 : 0
    触屏起点 = null
    if (位移 < -40 && !地图展开) 切抽屉()
    else if (位移 > 40 && 地图展开) 切抽屉()
  }, { passive: true })
  app.addEventListener('keydown', e => {
    // 仅焦点在欢迎对白时由键盘推进；底部剧情控制由浏览器原生回车/空格触发，不在此拦截。
    if (页 === 欢迎 && 欢迎句 < 欢迎话.length - 1 && (e.key === 'Enter' || e.key === ' ') &&
        e.target.closest?.('.huanying-duihua')) {
      e.preventDefault?.()
      欢迎跳转(欢迎句 + 1)
      return
    }
    if (!e.target.closest?.('.chouti-shoubing')) return
    if (e.key === 'ArrowUp' && !地图展开) { e.preventDefault?.(); 切抽屉() }
    else if (e.key === 'ArrowDown' && 地图展开) { e.preventDefault?.(); 切抽屉() }
  })

  if (直达) {
    const 项 = 引擎.取地图().kecheng_mulu.find(x => x.zhangjie_bianhao === 直达)
    if (项?.ke_jinru) 进关卡(直达)
    else 提示 = { yuan_yin: '该关卡尚未解锁或不存在' }
    清深链()
  }
  渲染()
  收启动遮罩()
}

if (typeof document !== 'undefined') 启动(document.querySelector('#app'), undefined, new URLSearchParams(location.search).get('zhangjie_bianhao'))
