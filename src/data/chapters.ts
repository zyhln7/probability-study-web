export type ChapterId =
  | 'events'
  | 'rv1d'
  | 'rv2d'
  | 'moments'
  | 'limit'
  | 'inference';

export interface ChapterMeta {
  id: ChapterId;
  number: string;
  title: string;
  shortTitle: string;
  weightTag: string;
  tone: 'sage' | 'amber' | 'slate' | 'coral';
  summary: string;
  examFocus: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'events',
    number: '01',
    title: '随机事件与概率',
    shortTitle: '事件与概率',
    weightTag: '必考小题',
    tone: 'sage',
    summary: '掌握事件运算、条件概率、全概率分解与贝叶斯逆推，理清独立性与互斥的界限。',
    examFocus: '全概率与贝叶斯大题约占 10 分',
  },
  {
    id: 'rv1d',
    number: '02',
    title: '一维随机变量及分布',
    shortTitle: '一维分布',
    weightTag: '核心基础',
    tone: 'slate',
    summary: '熟悉离散与连续分布的密度与分布函数互化，掌握正态标准化及随机变量函数分布。',
    examFocus: '分布函数与密度求解高频必考',
  },
  {
    id: 'rv2d',
    number: '03',
    title: '多维随机变量及分布',
    shortTitle: '多维分布',
    weightTag: '压轴计算',
    tone: 'amber',
    summary: '打通联合密度求边缘与条件分布的二重积分定限技巧，熟练运用卷积与极值分布。',
    examFocus: '联合分布与 Z = X + Y 为拉分重点',
  },
  {
    id: 'moments',
    number: '04',
    title: '随机变量的数字特征',
    shortTitle: '数字特征',
    weightTag: '高频综合',
    tone: 'sage',
    summary: '用期望与方差的线性性质简化运算，辨析协方差、不相关与独立性，掌握切比雪夫界。',
    examFocus: '常与多维分布联动出综合题',
  },
  {
    id: 'limit',
    number: '05',
    title: '大数定律与中心极限定理',
    shortTitle: '极限定理',
    weightTag: '近似计算',
    tone: 'slate',
    summary: '理解频率稳定性的数学依据，熟练使用正态分布近似独立同分布之和与二项概率。',
    examFocus: '选择题与正态查表计算题常客',
  },
  {
    id: 'inference',
    number: '06',
    title: '参数估计与假设检验',
    shortTitle: '统计推断',
    weightTag: '大题必考',
    tone: 'coral',
    summary: '掌握矩估计与极大似然估计完整书写步骤，熟悉三大抽样分布、置信区间与两类错误。',
    examFocus: '极大似然估计几乎每年必出 12 分大题',
  },
];

export const CHAPTER_MAP: Record<ChapterId, ChapterMeta> = CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = ch;
    return acc;
  },
  {} as Record<ChapterId, ChapterMeta>
);
