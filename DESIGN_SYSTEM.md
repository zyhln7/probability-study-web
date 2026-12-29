# 概率论复习台 · 设计与动效系统规范

## 1. 五大工具职责分工
- **ui-ux-pro-max-skill**：主导信息架构、导航流、对比度（日/夜双模式正文均 `>= 4.5:1`）、键盘聚焦环与触控热区（`>= 40px`），颜色状态配图标/文字双提示。
- **design-taste-frontend (taste-skill)**：去除廉价装饰与冗长文艺命名，保留直白中文模块名（`概率论复习台`、`复习概览`、`公式速查`、`分布演示`、`中心极限定理`、`分布对比表`、`自测与错题`），每个视觉元素均对应真实概率论知识点。
- **ai-design-skills (`landing-page-design` + `figma-designer`)**：落实双层语义 CSS 变量、`Manrope` + `Geist Mono` 字体策略、命名排版类（`heading-*`、`title-*`、`body-*`、`button-*`、`caption-*`）、B2 间距阶梯（`0/2/4/8/12/16/24/32/40/48/64/80/96px`）、同心圆角（`24 / 16 / 12px`）及全四边高光描边（使用 `.divider-h` 分隔行）。
- **gsap-skills (`gsap-core` / `gsap-react` / `gsap-scrolltrigger`)**：集中于 `src/lib/gsap.ts` 注册 `useGSAP` 与 `ScrollTrigger`，负责首页错落入场时间线、工作台视图切换、三环掌握度推进、`FormulaVaultView` 与 `QuizSection` 的 `ScrollTrigger.batch()` 滚动显影；全部通过 `gsap.matchMedia()` 遵守 `prefers-reduced-motion`。
- **react-bits**：从 `https://reactbits.dev/r/registry.json` 核验并引入 6 个官方免费组件至 `src/components/bits/`：`SpotlightCard`、`GlareHover`、`FadeContent`、`BlurText`、`CountUp`、`ClickSpark`（保留 MIT 许可注释，`CountUp`/`BlurText` 已适配项目现有 `framer-motion` 避免重复打包动效库）。

## 2. 零暖橙 · 温和亮色毛玻璃配色
- **日间模式（Pearl Mist Frosted Glass）**：底色 `#F3F6F6`，毛玻璃面 `rgba(255,255,255,0.72)` + `blur(26px) saturate(170%)`，主色海盐鼠尾草绿 `#217865`、辅色雾感紫藤蓝 `#595FB8`、晴雾冰蓝 `#2279A3`、错题与边界柔粉海棠 `#B44D73`。
- **夜间模式（Aurora Velvet Obsidian）**：底色 `#0A0F17`，深色毛玻璃 `rgba(18,25,37,0.72)`，对应浅薄荷 `#4FD1B2`、雾紫 `#9CA2FF`、天青 `#5AC8F5`、柔粉 `#F28FB3`。

## 3. 与真实概率论知识点绑定的动效与图形
- **首页 5 模交互画布 (`MathGeoCanvas.tsx`)**：高斯等高族、高尔顿板模拟（二项分布 `B(8,0.5)` 落球直方图）、蒙特卡洛估算 `π = 4k/N`、利萨如谐波、黄金螺旋。
- **核心定理快捷飘带**：8 个真实高频定理按钮，悬浮暂停，点击直跳对应章节公式。
- **章节与分布缩略图 (`MathMotifs.tsx`)**：维恩交集、PDF 阴影面积、二元正态椭圆等高线、期望力矩支点、CLT 直方图、置信区间括号，以及 8 种分布形状缩略图。
- **三环掌握度与答题礼花**：Dashboard 三环分别对应总进度/公式掌握/自测正确率；Quiz 答对触发保留的棱镜彩纸礼花与 `1σ / 2σ` 置信扩散环（`ConfettiBurst.tsx`）。
