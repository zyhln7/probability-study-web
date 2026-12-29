import { ChapterId } from './chapters';

export interface QuizOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface QuizQuestion {
  id: string;
  chapterId: ChapterId;
  difficulty: '基础' | '进阶' | '综合';
  title: string;
  stem: string;
  options: QuizOption[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  steps: string[];
  takeaway: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    chapterId: 'events',
    difficulty: '基础',
    title: '条件概率与容斥计算',
    stem: '设随机事件 $A, B$ 满足 $P(A)=0.4$，$P(B)=0.5$，$P(A \\cup B)=0.7$，则条件概率 $P(\\bar{A} \\mid B)$ 等于：',
    options: [
      { key: 'A', text: '$0.3$' },
      { key: 'B', text: '$0.4$' },
      { key: 'C', text: '$0.6$' },
      { key: 'D', text: '$0.75$' },
    ],
    correctKey: 'C',
    steps: [
      '由加法公式计算交事件概率：$P(AB) = P(A) + P(B) - P(A \\cup B) = 0.4 + 0.5 - 0.7 = 0.2$。',
      '再求 $P(\\bar{A}B) = P(B) - P(AB) = 0.5 - 0.2 = 0.3$。',
      '代入条件概率定义：$P(\\bar{A} \\mid B) = \\frac{P(\\bar{A}B)}{P(B)} = \\frac{0.3}{0.5} = 0.6$。',
    ],
    takeaway: '遇到带补集的条件概率，直接用 $P(\\bar{A}\\mid B) = 1 - P(A\\mid B)$ 也能一步得出 $1 - 0.4 = 0.6$。',
  },
  {
    id: 'q2',
    chapterId: 'events',
    difficulty: '基础',
    title: '全概率公式经典应用',
    stem: '某工厂由甲、乙、丙三个车间生产同一零件，产量占比分别为 $20\\%$、$30\\%$、$50\\%$，各车间次品率分别为 $4\\%$、$2\\%$、$1\\%$。现从全厂随机抽取一件零件，该件为次品的概率是：',
    options: [
      { key: 'A', text: '$0.015$' },
      { key: 'B', text: '$0.019$' },
      { key: 'C', text: '$0.023$' },
      { key: 'D', text: '$0.070$' },
    ],
    correctKey: 'B',
    steps: [
      '设 $A_1, A_2, A_3$ 分别表示零件来自甲、乙、丙车间，$D$ 表示抽到次品，三车间构成完备事件组。',
      '由全概率公式：$P(D) = P(A_1)P(D\\mid A_1) + P(A_2)P(D\\mid A_2) + P(A_3)P(D\\mid A_3)$。',
      '代入数值：$0.2 \\times 0.04 + 0.3 \\times 0.02 + 0.5 \\times 0.01 = 0.008 + 0.006 + 0.005 = 0.019$。',
    ],
    takeaway: '全概率就是“按来源加权平均次品率”，切忌直接把三个次品率相加。',
  },
  {
    id: 'q3',
    chapterId: 'events',
    difficulty: '进阶',
    title: '贝叶斯逆概率溯源',
    stem: '沿用上一题工厂数据（产量占 $20\\%, 30\\%, 50\\%$，次品率 $4\\%, 2\\%, 1\\%$）。若已发现抽到的零件是次品，它来自甲车间的概率约为：',
    options: [
      { key: 'A', text: '$\\dfrac{4}{19}$' },
      { key: 'B', text: '$\\dfrac{6}{19}$' },
      { key: 'C', text: '$\\dfrac{8}{19}$' },
      { key: 'D', text: '$\\dfrac{5}{19}$' },
    ],
    correctKey: 'C',
    steps: [
      '全概率分母已求得：$P(D) = 0.019$。',
      '甲车间贡献的次品分子为：$P(A_1)P(D\\mid A_1) = 0.2 \\times 0.04 = 0.008$。',
      '由贝叶斯公式：$P(A_1 \\mid D) = \\frac{0.008}{0.019} = \\frac{8}{19} \\approx 0.421$。',
    ],
    takeaway: '虽然甲车间产量最小，但次品率最高，发现次品后其后验嫌疑升至超过 42%。',
  },
  {
    id: 'q4',
    chapterId: 'events',
    difficulty: '基础',
    title: '独立事件“至少发生一个”',
    stem: '三名同学各自独立求解同一道题，解出的概率分别为 $0.2$、$0.3$、$0.5$。则这道题至少被一人解出的概率为：',
    options: [
      { key: 'A', text: '$0.28$' },
      { key: 'B', text: '$0.64$' },
      { key: 'C', text: '$0.72$' },
      { key: 'D', text: '$0.97$' },
    ],
    correctKey: 'C',
    steps: [
      '利用对立事件转化：“至少一人解出”的对立面是“三人都未解出”。',
      '由于相互独立，$P(\\text{均未解出}) = (1-0.2)(1-0.3)(1-0.5) = 0.8 \\times 0.7 \\times 0.5 = 0.28$。',
      '因此所求概率为 $1 - 0.28 = 0.72$。',
    ],
    takeaway: '见到“至少一次 / 至少一个”优先考虑对立事件连乘，可避免繁琐的分类相加。',
  },
  {
    id: 'q5',
    chapterId: 'rv1d',
    difficulty: '进阶',
    title: '指数分布无记忆性',
    stem: '设某元器件寿命 $X \\sim Exp(\\lambda)$（单位：百小时），且已知平均寿命 $E(X) = 2$。若该元器件已正常工作超过 $3$ 百小时，则它能继续正常工作至超过 $5$ 百小时的条件概率为：',
    options: [
      { key: 'A', text: '$e^{-1}$' },
      { key: 'B', text: '$e^{-2}$' },
      { key: 'C', text: '$e^{-2.5}$' },
      { key: 'D', text: '$1 - e^{-1}$' },
    ],
    correctKey: 'A',
    steps: [
      '指数分布满足 $E(X) = \\frac{1}{\\lambda} = 2$，故参数 $\\lambda = \\frac{1}{2}$。',
      '由无记忆性：$P(X > 5 \\mid X > 3) = P(X > 3 + 2 \\mid X > 3) = P(X > 2)$。',
      '代入尾概率公式：$P(X > 2) = e^{-\\lambda \\cdot 2} = e^{-\\frac{1}{2} \\times 2} = e^{-1}$。',
    ],
    takeaway: '先由均值倒推 $\\lambda$，再把总时长减去已工作时长，是指数分布最常见的命题套路。',
  },
  {
    id: 'q6',
    chapterId: 'rv1d',
    difficulty: '基础',
    title: '正态分布区间概率标准化',
    stem: '设某课程成绩 $X \\sim N(75, 16)$，已知标准正态分布函数值 $\\Phi(1.5) = 0.9332$。则成绩落在 $(69, 81)$ 内的概率为：',
    options: [
      { key: 'A', text: '$0.4332$' },
      { key: 'B', text: '$0.6826$' },
      { key: 'C', text: '$0.8664$' },
      { key: 'D', text: '$0.9332$' },
    ],
    correctKey: 'C',
    steps: [
      '从 $N(75, 16)$ 读出均值 $\\mu = 75$，标准差 $\\sigma = \\sqrt{16} = 4$。',
      '标准化端点：$\\frac{69-75}{4} = -1.5$，$\\frac{81-75}{4} = 1.5$。',
      '利用对称性：$P(-1.5 < Z < 1.5) = 2\\Phi(1.5) - 1 = 2 \\times 0.9332 - 1 = 0.8664$。',
    ],
    takeaway: '务必养成习惯：见到 $N(\\mu, \\sigma^2)$ 第一步就圈出并开方标准差 $\\sigma$。',
  },
  {
    id: 'q7',
    chapterId: 'rv1d',
    difficulty: '基础',
    title: '连续型密度归一化与积分',
    stem: '设连续型随机变量 $X$ 的概率密度为 $f(x) = c x^2$（$0 \\le x \\le 2$），其余处为 $0$。则常数 $c$ 与概率 $P(X > 1)$ 分别为：',
    options: [
      { key: 'A', text: '$c = \\frac{3}{8},\\; P(X>1) = \\frac{7}{8}$' },
      { key: 'B', text: '$c = \\frac{3}{4},\\; P(X>1) = \\frac{1}{2}$' },
      { key: 'C', text: '$c = \\frac{1}{2},\\; P(X>1) = \\frac{3}{4}$' },
      { key: 'D', text: '$c = \\frac{3}{8},\\; P(X>1) = \\frac{1}{8}$' },
    ],
    correctKey: 'A',
    steps: [
      '由归一化条件：$\\int_0^2 c x^2\\,dx = c \\cdot \\left[\\frac{x^3}{3}\\right]_0^2 = \\frac{8}{3}c = 1$，得 $c = \\frac{3}{8}$。',
      '积分求区间概率：$P(X > 1) = \\int_1^2 \\frac{3}{8} x^2\\,dx = \\frac{1}{8}(2^3 - 1^3) = \\frac{7}{8}$。',
    ],
    takeaway: '单点概率在连续型中为零，因此 $P(X > 1)$ 与 $P(X \\ge 1)$ 完全相同。',
  },
  {
    id: 'q8',
    chapterId: 'rv2d',
    difficulty: '进阶',
    title: '二维联合密度区域概率',
    stem: '设二维随机变量 $(X, Y)$ 的联合概率密度为 $f(x, y) = 4xy$（$0 < x < 1,\\; 0 < y < 1$），其余处为 $0$。则概率 $P(X < Y)$ 等于：',
    options: [
      { key: 'A', text: '$\\dfrac{1}{4}$' },
      { key: 'B', text: '$\\dfrac{1}{3}$' },
      { key: 'C', text: '$\\dfrac{1}{2}$' },
      { key: 'D', text: '$\\dfrac{2}{3}$' },
    ],
    correctKey: 'C',
    steps: [
      '直接积分验证：$\\iint_{x<y} 4xy\\,dx\\,dy = \\int_0^1 \\left(\\int_0^y 4xy\\,dx\\right)dy$。',
      '内层积分：$\\int_0^y 4xy\\,dx = [2x^2y]_0^y = 2y^3$。',
      '外层积分：$\\int_0^1 2y^3\\,dy = \\left[\\frac{1}{2}y^4\\right]_0^1 = \\frac{1}{2}$。亦可由 $x, y$ 对称性秒得。',
    ],
    takeaway: '若联合密度与支撑集关于直线 $y = x$ 完全对称，则 $P(X < Y) = P(X > Y) = 1/2$。',
  },
  {
    id: 'q9',
    chapterId: 'rv2d',
    difficulty: '进阶',
    title: '独立指数变量的最小值分布',
    stem: '设 $X, Y$ 相互独立且均服从参数为 $\\lambda = 1$ 的指数分布 $Exp(1)$，令 $Z = \\min(X, Y)$。则 $Z$ 服从的分布是：',
    options: [
      { key: 'A', text: '$Exp\\!\\left(\\frac{1}{2}\\right)$' },
      { key: 'B', text: '$Exp(1)$' },
      { key: 'C', text: '$Exp(2)$' },
      { key: 'D', text: '$\\chi^2(2)$' },
    ],
    correctKey: 'C',
    steps: [
      '对于 $z > 0$，利用最小值尾概率：$P(Z > z) = P(X > z,\\, Y > z)$。',
      '因 $X, Y$ 独立：$P(Z > z) = P(X > z)P(Y > z) = e^{-z} \\cdot e^{-z} = e^{-2z}$。',
      '因此 $F_Z(z) = 1 - e^{-2z}\\,(z>0)$，正好是参数为 $\\lambda = 2$ 的指数分布。',
    ],
    takeaway: '记忆结论：独立 $Exp(\\lambda_i)$ 的最小值服从 $Exp(\\sum \\lambda_i)$，并联系统最短寿命更短！',
  },
  {
    id: 'q10',
    chapterId: 'moments',
    difficulty: '综合',
    title: '方差线性组合与协方差展开',
    stem: '已知 $D(X) = 4$，$D(Y) = 9$，相关系数 $\\rho_{XY} = 0.5$。则 $D(2X - Y + 3)$ 等于：',
    options: [
      { key: 'A', text: '$13$' },
      { key: 'B', text: '$19$' },
      { key: 'C', text: '$25$' },
      { key: 'D', text: '$37$' },
    ],
    correctKey: 'A',
    steps: [
      '先求协方差：$\\mathrm{Cov}(X, Y) = \\rho_{XY}\\sqrt{D(X)D(Y)} = 0.5 \\times 2 \\times 3 = 3$。',
      '常数项平移不影响方差：$D(2X - Y + 3) = D(2X - Y)$。',
      '展开得：$4D(X) + D(Y) - 4\\mathrm{Cov}(X, Y) = 4 \\times 4 + 9 - 4 \\times 3 = 16 + 9 - 12 = 13$。',
    ],
    takeaway: '系数前有 $2$ 与 $-1$，交叉项是 $2 \\times 2 \\times (-1) = -4$，漏掉因子 $2$ 是最常见失分点。',
  },
  {
    id: 'q11',
    chapterId: 'moments',
    difficulty: '基础',
    title: '不相关与独立性辨析',
    stem: '对于任意存在有限方差的随机变量 $X, Y$，若相关系数 $\\rho_{XY} = 0$，下列结论中必定成立的是：',
    options: [
      { key: 'A', text: '$X$ 与 $Y$ 相互独立' },
      { key: 'B', text: '$D(X + Y) = D(X) + D(Y)$' },
      { key: 'C', text: '$X^2$ 与 $Y^2$ 也必定不相关' },
      { key: 'D', text: '$E(X) = E(Y) = 0$' },
    ],
    correctKey: 'B',
    steps: [
      '$\\rho_{XY} = 0$ 等价于 $\\mathrm{Cov}(X, Y) = 0$，也等价于 $E(XY) = E(X)E(Y)$。',
      '代入 $D(X + Y) = D(X) + D(Y) + 2\\mathrm{Cov}(X, Y)$ 即得 $D(X+Y) = D(X)+D(Y)$。',
      '反例可排除 A 与 C（例如 $X \\sim N(0,1), Y = X^2$）；均值也不必为零，故 D 错。',
    ],
    takeaway: '一般分布下“独立 $\\Rightarrow$ 不相关”，反向成立需要联合正态分布这一强条件。',
  },
  {
    id: 'q12',
    chapterId: 'moments',
    difficulty: '基础',
    title: '切比雪夫不等式估算',
    stem: '设随机变量 $X$ 满足 $E(X) = 10$，$D(X) = 4$，分布类型未知。由切比雪夫不等式可知，$P(6 < X < 14)$ 至少为：',
    options: [
      { key: 'A', text: '$\\dfrac{1}{4}$' },
      { key: 'B', text: '$\\dfrac{1}{2}$' },
      { key: 'C', text: '$\\dfrac{3}{4}$' },
      { key: 'D', text: '$\\dfrac{7}{8}$' },
    ],
    correctKey: 'C',
    steps: [
      '将区间改写为中心对称形式：$6 < X < 14 \\iff |X - 10| < 4$，故 $\\varepsilon = 4$。',
      '套用切比雪夫不等式：$P(|X - \\mu| < \\varepsilon) \\ge 1 - \\frac{D(X)}{\\varepsilon^2}$。',
      '代入得：$1 - \\frac{4}{4^2} = 1 - \\frac{1}{4} = \\frac{3}{4} = 0.75$。',
    ],
    takeaway: '分母是 $\\varepsilon^2$ 而不是 $\\varepsilon$，分子是方差 $D(X)$ 而不是标准差 $\\sigma$。',
  },
  {
    id: 'q13',
    chapterId: 'limit',
    difficulty: '进阶',
    title: '中心极限定理近似计算',
    stem: '独立重复抛掷一枚均匀硬币 $100$ 次，记正面朝上次数为 $S_{100}$。已知 $\\Phi(1) = 0.8413$，利用中心极限定理（不做连续性修正），$P(45 \\le S_{100} \\le 55)$ 约为：',
    options: [
      { key: 'A', text: '$0.5000$' },
      { key: 'B', text: '$0.6826$' },
      { key: 'C', text: '$0.8413$' },
      { key: 'D', text: '$0.9544$' },
    ],
    correctKey: 'B',
    steps: [
      '$S_{100} \\sim B(100, 0.5)$，故 $\\mu = np = 50$，$\\sigma^2 = np(1-p) = 25$，标准差 $\\sigma = 5$。',
      '标准化：$P\\!\\left(\\frac{45-50}{5} \\le Z \\le \\frac{55-50}{5}\\right) = P(-1 \\le Z \\le 1)$。',
      '得 $2\\Phi(1) - 1 = 2 \\times 0.8413 - 1 = 0.6826$。',
    ],
    takeaway: '记住二项近似均值 $np$、标准差 $\\sqrt{np(1-p)}$，正好落入 $1\\sigma$ 法则区间。',
  },
  {
    id: 'q14',
    chapterId: 'inference',
    difficulty: '综合',
    title: '指数分布极大似然估计',
    stem: '设 $X_1, X_2, \\dots, X_n$ 是来自指数分布 $Exp(\\lambda)$（密度 $f(x;\\lambda)=\\lambda e^{-\\lambda x}, x>0$）的简单随机样本，则参数 $\\lambda$ 的极大似然估计量 $\\hat{\\lambda}$ 为：',
    options: [
      { key: 'A', text: '$\\bar{X}$' },
      { key: 'B', text: '$\\dfrac{1}{\\bar{X}}$' },
      { key: 'C', text: '$\\dfrac{n-1}{\\sum_{i=1}^n X_i}$' },
      { key: 'D', text: '$\\max_{1\\le i\\le n} X_i$' },
    ],
    correctKey: 'B',
    steps: [
      '写出似然函数：$L(\\lambda) = \\prod_{i=1}^n \\lambda e^{-\\lambda x_i} = \\lambda^n e^{-\\lambda \\sum_{i=1}^n x_i}$。',
      '取自然对数：$\\ln L(\\lambda) = n\\ln\\lambda - \\lambda \\sum_{i=1}^n x_i$。',
      '对 $\\lambda$ 求导置零：$\\frac{n}{\\lambda} - \\sum_{i=1}^n x_i = 0 \\implies \\hat{\\lambda} = \\frac{n}{\\sum_{i=1}^n X_i} = \\frac{1}{\\bar{X}}$。',
    ],
    takeaway: '顺便注意：选项 C 的 $(n-1)/\\sum X_i$ 才是 $\\lambda$ 的无偏估计，这是常考综合第二问！',
  },
  {
    id: 'q15',
    chapterId: 'inference',
    difficulty: '进阶',
    title: '置信区间宽度与第一类错误',
    stem: '对正态总体均值 $\\mu$（方差 $\\sigma^2$ 已知）做推断时，若固定样本量 $n$ 不变而将置信度 $1-\\alpha$ 从 $95\\%$ 提高到 $99\\%$，下列说法正确的是：',
    options: [
      { key: 'A', text: '置信区间变窄；第一类错误是“接受了错误的 $H_0$”' },
      { key: 'B', text: '置信区间变宽；第一类错误是“拒绝了真实的 $H_0$”' },
      { key: 'C', text: '置信区间宽度不变；第二类错误概率 $\\beta$ 减小' },
      { key: 'D', text: '置信区间变窄；第一类错误概率记为 $\\beta$' },
    ],
    correctKey: 'B',
    steps: [
      '双侧置信区间宽度为 $2 z_{\\alpha/2} \\frac{\\sigma}{\\sqrt{n}}$；置信度提高时 $\\alpha$ 变小，临界值 $z_{\\alpha/2}$ 从 $1.96$ 增至 $2.58$，区间显著变宽。',
      '第一类错误（弃真错误）定义为 $H_0$ 实际为真时错误地拒绝了 $H_0$，其概率上界为显著性水平 $\\alpha$。',
    ],
    takeaway: '提高把握度就必须牺牲区间精确度；只有增大样本量 $n$ 才能兼得窄区间与高置信度。',
  },
];
