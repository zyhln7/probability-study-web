import { DistributionKey } from '../lib/math';

export interface DistributionRow {
  id: string;
  name: string;
  type: '离散型' | '连续型';
  notationLatex: string;
  pmfPdfLatex: string;
  expectationLatex: string;
  varianceLatex: string;
  note: string;
  labKey?: DistributionKey;
}

export const DISTRIBUTIONS_TABLE: DistributionRow[] = [
  {
    id: 'bernoulli',
    name: '0–1 分布（两点）',
    type: '离散型',
    notationLatex: 'B(1, p)',
    pmfPdfLatex: 'p^k(1-p)^{1-k},\\; k\\in\\{0,1\\}',
    expectationLatex: 'p',
    varianceLatex: 'p(1-p)',
    note: '单次伯努利试验，n 个独立相加即得 B(n, p)。',
    labKey: 'binomial',
  },
  {
    id: 'binomial',
    name: '二项分布',
    type: '离散型',
    notationLatex: 'B(n, p)',
    pmfPdfLatex: '\\binom{n}{k}p^k(1-p)^{n-k}',
    expectationLatex: 'np',
    varianceLatex: 'np(1-p)',
    note: '相同 p 独立可加；n 大 p 小时近似泊松分布。',
    labKey: 'binomial',
  },
  {
    id: 'poisson',
    name: '泊松分布',
    type: '离散型',
    notationLatex: 'P(\\lambda)',
    pmfPdfLatex: '\\frac{\\lambda^k}{k!}e^{-\\lambda},\\; k=0,1,2,\\dots',
    expectationLatex: '\\lambda',
    varianceLatex: '\\lambda',
    note: '期望与方差相等是标志特征，独立相加 λ 相加。',
    labKey: 'poisson',
  },
  {
    id: 'geometric',
    name: '几何分布',
    type: '离散型',
    notationLatex: 'Ge(p)',
    pmfPdfLatex: '(1-p)^{k-1}p,\\; k=1,2,\\dots',
    expectationLatex: '\\frac{1}{p}',
    varianceLatex: '\\frac{1-p}{p^2}',
    note: '首次成功所需试验次数，离散型唯一无记忆分布。',
  },
  {
    id: 'uniform',
    name: '均匀分布',
    type: '连续型',
    notationLatex: 'U(a, b)',
    pmfPdfLatex: '\\frac{1}{b-a},\\; a<x<b',
    expectationLatex: '\\frac{a+b}{2}',
    varianceLatex: '\\frac{(b-a)^2}{12}',
    note: '概率仅取决于子区间长度与总长度之比。',
  },
  {
    id: 'exponential',
    name: '指数分布',
    type: '连续型',
    notationLatex: 'Exp(\\lambda)',
    pmfPdfLatex: '\\lambda e^{-\\lambda x},\\; x>0',
    expectationLatex: '\\frac{1}{\\lambda}',
    varianceLatex: '\\frac{1}{\\lambda^2}',
    note: '连续型唯一无记忆分布；独立最小值仍为指数分布。',
    labKey: 'exponential',
  },
  {
    id: 'normal',
    name: '正态分布',
    type: '连续型',
    notationLatex: 'N(\\mu, \\sigma^2)',
    pmfPdfLatex: '\\frac{1}{\\sqrt{2\\pi}\\sigma}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}',
    expectationLatex: '\\mu',
    varianceLatex: '\\sigma^2',
    note: '独立线性组合仍正态，中心极限定理的极限形状。',
    labKey: 'normal',
  },
  {
    id: 'chisq',
    name: '卡方分布',
    type: '连续型',
    notationLatex: '\\chi^2(n)',
    pmfPdfLatex: '\\frac{1}{2^{n/2}\\Gamma(n/2)}x^{n/2-1}e^{-x/2},\\; x>0',
    expectationLatex: 'n',
    varianceLatex: '2n',
    note: 'n 个独立标准正态平方和，参数 n 可直接相加。',
  },
];
