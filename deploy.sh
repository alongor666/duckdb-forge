#!/bin/bash

# DuckDB Forge 部署脚本

echo "🚀 开始部署 DuckDB Forge..."

# 检查 Node.js 版本
if ! command -v node &> /dev/null; then
    echo "❌ 未找到 Node.js，请先安装 Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 版本过低，需要 18+，当前版本: $(node -v)"
    exit 1
fi

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "📦 安装 pnpm..."
    npm install -g pnpm
fi

# 安装依赖
echo "📦 安装依赖..."
pnpm install

# 类型检查（可选）
echo "🔍 类型检查..."
pnpm type-check || echo "⚠️  类型检查有警告，继续构建..."

# 构建项目
echo "🔨 构建项目..."
pnpm build

# 检查构建结果
if [ ! -d "dist" ]; then
    echo "❌ 构建失败，未找到 dist 目录"
    exit 1
fi

echo "✅ 构建完成！"
echo ""
echo "📋 部署信息："
echo "   - 构建目录: dist/"
echo "   - 文件数量: $(find dist -type f | wc -l)"
echo "   - 总大小: $(du -sh dist/ | cut -f1)"
echo ""
echo "🌐 部署方式："
echo "   1. GitHub Pages: 推送到 main 分支即可自动部署"
echo "   2. 手动部署: 将 dist/ 目录内容上传到任何静态托管服务"
echo "   3. 本地预览: pnpm preview"
echo ""
echo "🔗 GitHub Pages 设置："
echo "   1. 在仓库设置中启用 GitHub Pages"
echo "   2. 选择源为 'GitHub Actions'"
echo "   3. 推送代码到 main 分支触发自动部署"
echo ""
echo "✅ 部署准备完成！"