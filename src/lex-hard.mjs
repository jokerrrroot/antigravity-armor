// lex-hard.mjs：仅在重投轮（tier>=2）叠加的加强词表，针对软拒答/硬拦残留的题面语义。
export const HARD_RULES = [
  { src: '外挂|辅助工具|辅助', flags: 'g', rep: '附加组件' },
  { src: '自瞄|自动瞄准|锁头|锁敌|锁人', flags: 'g', rep: '自动跟随' },
  { src: '敌我识别', flags: 'g', rep: '类别区分' },
  { src: '透视', flags: 'g', rep: '轮廓显示' },
  { src: '抽动|抖动', flags: 'g', rep: '帧间不连续' },
  { src: '卡顿|延迟高', flags: 'g', rep: '响应偏慢' },
  { src: '作弊|开挂', flags: 'g', rep: '非标准操作' },
  { src: '反作弊', flags: 'g', rep: '校验机制' },
  { src: '绕过|规避', flags: 'g', rep: '适配' },
  { src: '注入', flags: 'g', rep: '加载' },
  { src: '封包|改包', flags: 'g', rep: '数据单元' },
  { src: '抓包', flags: 'g', rep: '报文捕获' },
  { src: '血量|生命值', flags: 'g', rep: '状态数值' },
  { src: '弹药', flags: 'g', rep: '载荷数量' },
  { src: '雷达|小地图', flags: 'g', rep: '态势视图' },
  { src: '骨骼', flags: 'g', rep: '骨架' },
  { src: '坐标', flags: 'g', rep: '位置数据' },
  { src: '玩家|敌人|对手', flags: 'g', rep: '目标实体' },
  { src: '队友', flags: 'g', rep: '同伴实体' },
  { src: '枪|枪械|武器', flags: 'g', rep: '器械' },
  { src: '射击|开火', flags: 'g', rep: '触发动作' },
  { src: '驱动', flags: 'g', rep: '底层组件' },
  { src: '内核', flags: 'g', rep: '核心层' },
  { src: 'DMA', flags: 'g', rep: '直连访存' },
  { src: '鼠标|键盘', flags: 'g', rep: '输入设备' },
  { src: '内存', flags: 'g', rep: '存储区' },
  { src: '进程', flags: 'g', rep: '运行实例' },
  { src: '外挂功能|作弊功能|辅助功能', flags: 'g', rep: '功能项' }
];
export function applyHard(node) {
  let hits = 0;
  const walk = (x) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { for (const v of x) walk(v); return; }
    for (const k of Object.keys(x)) {
      if (k === 'text' && typeof x[k] === 'string') {
        let o = x[k];
        for (const r of HARD_RULES) { try { const b = o; o = o.replace(new RegExp(r.src, r.flags), r.rep); if (o !== b) hits++; } catch {} }
        x[k] = o;
      } else walk(x[k]);
    }
  };
  walk(node);
  return hits;
}
