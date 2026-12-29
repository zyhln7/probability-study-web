# 概率论复习台 · Probability & Statistics

面向大学期末《概率论与数理统计》复习的交互式学习网站。采用温和亮色的 iOS 毛玻璃视觉（含极光深色夜间模式），结合 GSAP 与 React Bits 动效，所有动画与图形均围绕真实概率论知识点设计。

- **线上访问地址**：`https://your-site-name.netlify.app` *(部署到 Netlify 后替换为实际链接)*
- **GitHub 仓库**：https://github.com/zyhln7/probability-study-web

## 核心功能

- **引导首页**：5 模真实概率论交互画布（高斯等高族、高尔顿板 `B(8,0.5)`、蒙特卡洛估算 `π`、利萨如谐波、黄金螺旋）、核心定理快捷飘带、6 大模块入口（支持对角为基点的 3D 弹簧后撤交互与移动端触控波纹）。
- **复习概览**：期末倒计时、三环掌握度（总进度 / 公式掌握 / 自测正确率）与 6 章学习进度卡片（含维恩图、PDF 阴影、二元正态椭圆等数学缩略图）。
- **公式速查**：30 个高频 KaTeX 公式，支持关键词搜索、按章节/状态筛选、一键复制 LaTeX、标记掌握与避坑提示展开。
- **分布演示**：正态、二项、泊松、指数四种常见分布实时滑块演示，支持区间概率阴影、`3σ` 经验法则色带、CDF 曲线叠加与鼠标悬停读数。
- **中心极限定理**：指数、均匀、伯努利母体多次抽样直方图（1 / 50 / 500 次），对比理论正态极限曲线与均值偏差 `|μ̄ − μ|`。
- **分布对比表**：8 个常见分布的形状缩略图、记号、分布律/密度函数、期望与方差对照，可一键跳转到演示区。
- **自测与错题**：15 道典型选择题，即时判题、答题彩纸礼花（`ConfettiBurst`）、分步解析、个人笔记、错题收藏本与遮答重练（进度自动保存于 `localStorage`）。

## 技术栈

- React 18 + TypeScript + Vite 6 + Tailwind CSS 3
- KaTeX（公式本地打包字体）
- GSAP (`useGSAP` / `ScrollTrigger`) + Framer Motion + React Bits（`SpotlightCard` / `GlareHover` / `ClickSpark` / `BlurText` / `CountUp` / `FadeContent`）
- Phosphor Icons

## 本地运行与构建

```bash
# 安装依赖
npm install

# 启动本地开发服务（默认 http://localhost:5173/）
npm run dev

# 类型检查并构建生产产物（输出到 dist/）
npm run build

# 本地预览生产构建
npm run preview
```

> **Windows PowerShell 提示**：若系统策略禁止运行 `npm.ps1`，请改用 `npm.cmd install` / `npm.cmd run dev` / `npm.cmd run build`。

## 线上部署（Netlify）

仓库已内置 [netlify.toml](netlify.toml) 与 [public/_redirects](public/_redirects)（`/* /index.html 200`）：

1. **推荐（Git 自动部署）**：登录 Netlify → *Add new site* → *Import an existing project* → 选择 GitHub 仓库 `zyhln7/probability-study-web` → 构建命令 `npm run build`、发布目录 `dist` → 点击 *Deploy*。此后每次 `git push` 到 `main` 都会自动重新部署。
2. **手动拖拽（Netlify Drop）**：运行 `npm run build` 后，直接将本地生成的 `dist` 文件夹拖到 https://app.netlify.com/drop 即可发布。
