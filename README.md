# PetalDrop (`ChaHua`) — Sunlit Botanicals & Home Screen Vase

> **午后光影插花 · iPhone 桌面共养花瓶 · 3D 火漆信封礼赠**
>
> Live Demo (GitHub Pages): **https://whrun2021.github.io/ChaHua/**

PetalDrop 是一个面向移动端与出海社交场景打造的互动数字花艺工作室。你可以挑选写实花材与陶瓷花器、拖拽插花并感受微风摆动，将花束装入 3D 火漆信封后通过纯静态 URL（`#b=...`）寄给朋友，还支持 iPhone 桌面/锁屏小组件来花预演与高清画报导出。

---

## 核心功能 Highlights

- **写实静物插花工作室 (`Arrange`)**
  - 内置 9 种写实花材（粉芍药、粉雾玫瑰、奶油郁金香、洋甘菊、洋牡丹、勿忘我、向日葵、蓝绣球、白蝴蝶兰）、3 款陶瓷花器与尤加利叶材组合。
  - 花瓶口前唇三层遮挡关系 + 按植物学形态分化的根茎细节（刺、叶鞘、茎节、纤细枝蔓等）。
  - 60/120Hz 自适应固定子步长弹簧阻尼物理系统，支持轻扫拂风、拖拽花朵微调、摇晃花瓶与花瓣飘落。
- **5 套花艺主题一键切换 (`Theme Switcher`)**
  - 晨露法式花房 (`Morning Conservatory`)
  - 植物标本手账 (`Botanical Herbarium`)
  - 午后莫奈花室 (`Sunlit Monet Garden`)
  - 京都侘寂花道 (`Ikebana Tea Salon`)
  - 暮光秘密花店 (`Velvet Moonlit Florist`)
  - 支持同步切换花束画布光影，并通过 `localStorage` 自动记忆选择。
- **3D 火漆信封装封与拆封仪式 (`Envelope & Receiver`)**
  - 提供 4 种信纸款式（亚麻暖棉、玫瑰棉纸、青苔植物、暮夜丝绒）。
  - 送花时先将花卡滑入敞口信袋、合上信封盖再压上火漆印章；收花页支持点击火漆拆封、重看拆封与指定月/日延迟解锁。
  - 零后端 URL Hash（`#b=...`）分享机制，复制链接即可在任意浏览器还原完整花束与寄语。
- **iPhone 桌面与锁屏小组件实景 (`iPhone Widget`)**
  - iPhone 16 Pro 实景边框预览（主屏幕 Small / Medium 小组件 & 锁屏微件），支持「模拟对象/闺蜜发来一枝花」实时推送与入瓶回弹演出。
- **画报导出工坊 (`Poster Studio`) & 压花记忆本 (`Pressed Book`)**
  - 支持 `9:16` 锁屏/Story 与 `3:4` 小红书封面比例，提供杂志画报、拍立得典藏、极简锁屏壁纸 3 套棉纸排版高清 PNG 导出。
  - 自动根据浏览器语言匹配中文 / 英文（非中文环境默认回退英文）。

---

## 目录结构 Project Structure

```text
ChaHua/
├── .github/workflows/
│   └── deploy-pages.yml              # GitHub Actions 自动构建并部署 Pages
├── docs/
│   ├── 01-market-research-report.md  # 中美电子花束/互动礼物市场调研报告
│   └── 02-direction-a-mvp-and-monetization.md # 方向 A MVP 功能清单与变现模型
└── web-prototype/
    ├── public/
    │   ├── .nojekyll
    │   └── assets/botanicals/        # 13 张本地去底写实花材/花瓶/叶材 PNG
    ├── scripts/
    │   └── cutout.swift              # macOS Apple Vision 前景抠图工具源码
    ├── src/
    │   ├── components/               # BotanicalSVG, EnvelopeStage, PosterModal, ThemeSwitcher 等
    │   ├── data/botanicals.ts        # 花材物理参数、花语、信封、5 套页面主题配置
    │   └── utils/                    # 弹簧物理、URL 编解码、语言与主题持久化
    ├── package.json
    └── vite.config.ts                # 配置 base: './' 以适配 GitHub Pages 子路径
```

---

## 本地运行 Local Development

环境要求：Node.js `>= 18`（推荐 `22`）。

```bash
cd web-prototype
npm install
npm run dev
```

启动后访问：`http://127.0.0.1:5173/`

构建生产静态包：

```bash
cd web-prototype
npm run build
```

产物输出在 `web-prototype/dist/`，可直接托管于任意静态站点服务。

---

## 部署到 GitHub Pages Deployment

本仓库已内置 [deploy-pages.yml](.github/workflows/deploy-pages.yml) 工作流：

1. 进入仓库 **Settings → Pages**。
2. 将 **Build and deployment → Source** 设为 **GitHub Actions**（免费版账户需确认仓库为 **Public**）。
3. 每次推送到 `main` 分支，GitHub Actions 会自动构建 `web-prototype/dist` 并发布至 `https://<username>.github.io/<repo>/`。

---

## 技术栈 Tech Stack

- **Frontend**: React 19 + TypeScript + Vite 6 + Lucide React
- **Rendering & Physics**: SVG 分层构图 + 自研弹簧阻尼物理循环 + CSS 3D GPU 合成动画
- **Cutout Tooling**: macOS Apple Vision (`VNGenerateForegroundInstanceMaskRequest`)
