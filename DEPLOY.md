# 🚀 DuckDB Forge 部署指南

## 快速部署到 GitHub Pages

### 1. 创建 GitHub 仓库

```bash
# 如果还没有 Git 仓库
git init
git add .
git commit -m "Initial commit: DuckDB Forge"

# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/YOUR_USERNAME/duckdb-forge.git
git branch -M main
git push -u origin main
```

### 2. 启用 GitHub Pages

1. 进入你的 GitHub 仓库
2. 点击 **Settings** 标签
3. 找到 **Pages** 选项
4. 在 "Source" 下拉菜单中选择 **GitHub Actions**

### 3. 自动部署

项目已配置 GitHub Actions 工作流，当代码推送到 `main` 分支时会自动部署：

```bash
# 推送代码触发部署
git push origin main
```

### 4. 访问应用

部署完成后，应用将在以下地址可用：

```
https://YOUR_USERNAME.github.io/duckdb-forge
```

## 本地开发

### 环境要求

- Node.js 18+
- pnpm (推荐) 或 npm

### 安装和运行

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 预览构建结果
pnpm preview
```

## 手动部署到其他静态托管

### 1. 构建项目

```bash
pnpm build
```

### 2. 部署到 Netlify

1. 将 `dist` 目录拖拽到 Netlify 部署页面
2. 或连接 GitHub 仓库自动部署

### 3. 部署到 Vercel

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel --prod
```

### 4. 部署到 Firebase Hosting

```bash
# 安装 Firebase CLI
npm install -g firebase-tools

# 初始化 Firebase 项目
firebase init hosting

# 部署
firebase deploy
```

## 部署配置

### Vite 配置调整

在 `vite.config.ts` 中修改 `base` 路径：

```typescript
export default defineConfig({
  // ...
  base: '/your-subpath/', // 如果部署到子路径
})
```

### 环境变量

创建 `.env.production` 文件：

```env
VITE_APP_TITLE=DuckDB Forge
VITE_APP_VERSION=1.0.0
```

## 故障排除

### 1. DuckDB-WASM 加载失败

- 确保 HTTPS 环境（DuckDB-WASM 需要 HTTPS）
- 检查浏览器控制台错误信息
- 清除浏览器缓存重试

### 2. 文件上传问题

- 检查文件大小限制（2MB）
- 确认文件格式为 CSV
- 查看浏览器网络请求状态

### 3. GitHub Pages 部署失败

- 检查 GitHub Actions 日志
- 确认仓库设置正确启用了 Pages
- 验证工作流文件 `.github/workflows/deploy.yml`

### 4. 性能优化

- 大文件处理：启用 Worker 线程
- 内存优化：调整批处理大小
- 缓存策略：配置 Service Worker

## 监控和分析

### 1. 性能监控

添加 Google Analytics：

```html
<!-- 在 index.html 中 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
```

### 2. 错误追踪

集成 Sentry：

```bash
pnpm add @sentry/react @sentry/tracing
```

### 3. 用户分析

使用 Plausible 或 Fathom 进行隐私友好的分析。

## 安全考虑

- ✅ 所有数据处理在浏览器本地完成
- ✅ 无数据上传到服务器
- ✅ 支持 Content Security Policy
- ⚠️ 需要 HTTPS 环境（WASM 要求）
- ⚠️ 大文件可能影响内存使用

## 维护和更新

### 1. 更新依赖

```bash
# 检查过时依赖
pnpm outdated

# 更新依赖
pnpm update
```

### 2. 版本发布

```bash
# 更新版本号
npm version patch  # 或 minor, major

# 推送标签
git push origin --tags
```

### 3. 备份数据

用户数据存储在浏览器中，建议用户定期导出重要数据。

## 支持和反馈

- 📖 查看 [README.md](./README.md) 了解详细功能
- 🐛 报告问题：[GitHub Issues](https://github.com/YOUR_USERNAME/duckdb-forge/issues)
- 💬 功能讨论：[GitHub Discussions](https://github.com/YOUR_USERNAME/duckdb-forge/discussions)
- 📧 联系：your-email@example.com

---

**🎉 部署成功！你的 DuckDB Forge 应用现在可以使用了！**