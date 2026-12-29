<div align="center">

# 🧶 FurWeave · 兽设无缝印花 & 2K 高清壁纸工坊

**零框架 · 零运行时依赖 · 极致轻量化数学 3×3 环绕无缝平铺图案工坊**
拖入兽设图自动提取 4 主色，一键生成爪印/狐耳/雪豹斑/龙鳞或自定义兽设头像的无缝印花，免费导出手机壁纸、2K 桌面、社媒头图与印刷级无缝 Tile PNG ✨

[![立即创作](https://img.shields.io/badge/🧶_在线创作兽设壁纸-FurWeave-38bdf8?style=for-the-badge)](https://lingxi-fur.github.io/furweave/)
[![反馈许愿](https://img.shields.io/badge/💬_免登录反馈_/_许愿新图腾-点击直达-ec4899?style=for-the-badge)](https://lingxi-fur.github.io/?app=furweave#feedback)
[![LingXi总站](https://img.shields.io/badge/🌐_全部开源项目总站-LingXi_Furry-111827?style=for-the-badge)](https://lingxi-fur.github.io/)

</div>

---

## ✨ 核心特色（100% 浏览器本地渲染零上传）

- **📐 100% 数学无缝衔接**：采用 3×3 环绕象限（Toroidal Wrap-Around）绘制算法，哪怕图案跨过边界、旋转任意角度也能四边完美对齐，毫无接缝！
- **🎨 兽设图一键自动提取 4 主色**：无需手动抄色号，选一张兽设图即可自动分析出协调的背景底色 + 主/副/高光三色，也内置 8 套兽圈人气配色预设。
- **🐾 7 大矢量兽圈图腾 + 自定义透明 PNG 头像平铺**：经典肉垫 / 狐狼剪影 / 雪豹玫瑰斑 / 星辉龙鳞 / 星月爪印 / 甜心蝴蝶结 / 学院菱格爪，或直接上传自己的 Q 版兽设透明 PNG 全屏平铺！
- **📦 4 大实用高清尺寸无水印免费导出**：
  - 📱 手机锁屏壁纸 (`1080 × 2400`)
  - 🖥️ 电脑 2K 桌面壁纸 (`2560 × 1440`)
  - 🟩 社交主页横幅 (`1500 × 500`, B 站 / 微博 / X 头图)
  - 🧩 印刷级无缝原砖 (`1024 × 1024 Tile`, 可直接拿去印痛包布料、桌垫、手机壳或做画师花纹笔刷！)

## 按自己的屏幕导出

从[兽设联动页](https://lingxi-fur.github.io/studio/)带入配色，或把本地图片拖到预览区域。点击「取本机屏幕尺寸」可以按浏览器报告的屏幕宽高和像素比估算壁纸尺寸，也可以交换宽高或手填。每边 64 到 4096 像素，总计不超过 840 万像素。

漫游只移动已画好的图层。预览离开屏幕或页面进入后台时自动暂停，系统开启减少动态效果时默认静止。分享自定义头像的配方前会提醒，链接不包含本地图片。需要完整成品时请直接导出 PNG。

## 💻 本地开发

```bash
npm install
npm test       # Vitest 单元测试
npm run build  # tsc 严格类型检查 + Vite 生产打包
```

📄 MIT License · 欢迎前往 [Discussions](https://github.com/LingXi-fur/furweave/discussions) 晒出你的专属兽设壁纸与印花配方！
