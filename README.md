# Mock Studio

一个面向移动端页面的可视化模拟器。当前内置收益页模板，可直接修改页面文案、收益数据、项目列表、主题色、状态栏和设备尺寸，并导出 PNG 或 JSON 方案。

[在线使用](https://yueyanc.github.io/ui-mock-studio/)

## 功能

- 实时编辑页面中的全部主要数据
- 新增、复制、排序、删除项目，支持上传项目图标
- 切换 iOS / Android 状态栏、电量、信号、Wi-Fi、静音和充电状态
- 内置 iPhone 13、iPhone 15 Pro、iPhone 16 Pro Max、Pixel 9、小米 15
- 支持自定义设备宽高、圆角、平台和摄像头样式
- 本地自动保存、撤销 / 重做、JSON 导入 / 导出
- 2 倍高清 PNG 导出
- 桌面端与移动端均可完整操作

## 本地开发

需要 [Bun](https://bun.sh/) 1.3 或更高版本。

```bash
bun install
bun run dev:web
```

打开 `http://localhost:3000`。

## 验证

```bash
bun run check
```

## 部署

仓库使用 GitHub Actions 执行类型检查、测试和构建。生产环境由 Vercel Git 集成从 `main` 分支持续部署。
