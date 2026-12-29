// Accurate probability distributions math utilities (PDF, PMF, CDF, CLT sampling)

export type DistributionKey = 'normal' | 'binomial' | 'poisson' | 'exponential';

export function erf(x: number): number {
  // Abramowitz and Stegun formula 7.1.26 (max error ~1.5e-7)
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * absX);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const y =
    1 -
    (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) *
      Math.exp(-absX * absX);
  return sign * y;
}

export function normalPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export function normalCdf(x: number, mu: number, sigma: number): number {
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

export function logGamma(z: number): number {
  // Lanczos approximation
  const p = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const zm = z - 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < p.length; i++) {
    x += p[i] / (zm + i + 1);
  }
  const t = zm + p.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (zm + 0.5) * Math.log(t) - t + Math.log(x);
}

export function logFactorial(n: number): number {
  if (n <= 1) return 0;
  return logGamma(n + 1);
}

export function binomialPmf(k: number, n: number, p: number): number {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  const logP =
    logFactorial(n) -
    logFactorial(k) -
    logFactorial(n - k) +
    k * Math.log(p) +
    (n - k) * Math.log(1 - p);
  return Math.exp(logP);
}

export function binomialCdf(x: number, n: number, p: number): number {
  if (x < 0) return 0;
  const maxK = Math.min(n, Math.floor(x));
  let sum = 0;
  for (let k = 0; k <= maxK; k++) {
    sum += binomialPmf(k, n, p);
  }
  return Math.min(1, sum);
}

export function poissonPmf(k: number, lambda: number): number {
  if (k < 0 || !Number.isInteger(k)) return 0;
  if (lambda === 0) return k === 0 ? 1 : 0;
  const logP = k * Math.log(lambda) - lambda - logFactorial(k);
  return Math.exp(logP);
}

export function poissonCdf(x: number, lambda: number): number {
  if (x < 0) return 0;
  const maxK = Math.floor(x);
  let sum = 0;
  for (let k = 0; k <= maxK; k++) {
    sum += poissonPmf(k, lambda);
  }
  return Math.min(1, sum);
}

export function exponentialPdf(x: number, lambda: number): number {
  if (x < 0) return 0;
  return lambda * Math.exp(-lambda * x);
}

export function exponentialCdf(x: number, lambda: number): number {
  if (x < 0) return 0;
  return 1 - Math.exp(-lambda * x);
}

export function formatNumber(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return '0';
  return Number(n.toFixed(digits)).toString();
}

export function formatPercent(p: number, digits = 2): string {
  const clamped = Math.max(0, Math.min(1, p));
  return `${(clamped * 100).toFixed(digits)}%`;
}

// Source distributions for Central Limit Theorem simulator
export type CltSourceKey = 'bernoulli' | 'uniform' | 'exponential';

export interface CltSourceMeta {
  key: CltSourceKey;
  label: string;
  formulaLatex: string;
  mean: number;
  variance: number;
  domain: [number, number];
  sample: () => number;
  description: string;
}

export const CLT_SOURCES: Record<CltSourceKey, CltSourceMeta> = {
  exponential: {
    key: 'exponential',
    label: '指数分布 Exp(1)',
    formulaLatex: 'X \\sim Exp(1),\\; \\mu = 1,\\; \\sigma^2 = 1',
    mean: 1,
    variance: 1,
    domain: [0, 4.2],
    sample: () => -Math.log(1 - Math.random()),
    description: '显著右偏的母体分布，能最直观地看到样本均值的钟形收敛过程。',
  },
  uniform: {
    key: 'uniform',
    label: '均匀分布 U(0, 1)',
    formulaLatex: 'X \\sim U(0, 1),\\; \\mu = 0.5,\\; \\sigma^2 = \\tfrac{1}{12}',
    mean: 0.5,
    variance: 1 / 12,
    domain: [0, 1],
    sample: () => Math.random(),
    description: '平直无峰的母体分布，n = 2 时呈现三角峰，n = 10 时已高度接近正态曲线。',
  },
  bernoulli: {
    key: 'bernoulli',
    label: '两点分布 B(1, 0.3)',
    formulaLatex: 'X \\sim B(1, 0.3),\\; \\mu = 0.3,\\; \\sigma^2 = 0.21',
    mean: 0.3,
    variance: 0.21,
    domain: [0, 1],
    sample: () => (Math.random() < 0.3 ? 1 : 0),
    description: '只有 0 与 1 两个取值的离散非对称母体，对应棣莫弗 拉普拉斯定理。',
  },
};
