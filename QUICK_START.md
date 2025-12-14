# 🚀 DuckDB Forge 快速开始

## 5分钟部署到 GitHub Pages

### 1️⃣ Fork 这个仓库

访问 https://github.com/YOUR_USERNAME/duckdb-forge 并点击右上角的 "Fork" 按钮

### 2️⃣ 启用 GitHub Pages

1. 进入你 fork 的仓库
2. 点击 **Settings** 标签
3. 在左侧菜单找到 **Pages**
4. 在 "Source" 下拉菜单中选择 **GitHub Actions**

### 3️⃣ 访问你的应用

几分钟后，你的应用将在以下地址可用：

```
https://YOUR_USERNAME.github.io/duckdb-forge
```

## ✨ 主要功能

- 📁 **批量上传**: 最多100个CSV文件，每个最大2MB
- 🗄️ **DuckDB引擎**: 浏览器端高性能数据库
- 🔍 **SQL查询**: 完整的SQL支持，实时查询
- 📊 **数据可视化**: 柱状图、折线图、饼图
- 💾 **数据导出**: 查询结果导出为CSV

## 🎯 使用示例

### 1. 上传CSV文件
拖拽或点击上传区域，选择你的CSV文件

### 2. 查看数据
- 切换到"数据表"标签查看已导入的表
- 点击表名预览数据

### 3. SQL查询
```sql
-- 查看所有表
SHOW TABLES;

-- 统计行数
SELECT COUNT(*) FROM your_table_name;

-- 分组统计
SELECT column_name, COUNT(*)
FROM your_table_name
GROUP BY column_name;
```

### 4. 创建图表
1. 切换到"数据可视化"标签
2. 选择数据表
3. 选择X轴和Y轴列
4. 点击"生成图表"

## 🛠 技术特性

- **纯前端**: 无需后端服务器
- **高性能**: DuckDB-WASM 引擎
- **零配置**: 开箱即用
- **响应式**: 支持移动设备
- **安全**: 数据完全本地处理

## 📋 支持的CSV格式

- 标准CSV格式（逗号分隔）
- 自动检测表头
- UTF-8编码
- 最大文件大小：2MB
- 最大文件数量：100个

## 🔧 常见问题

### Q: 为什么需要HTTPS？
A: DuckDB-WASM基于WebAssembly，出于安全考虑需要在HTTPS环境下运行。

### Q: 数据存储在哪里？
A: 所有数据都存储在浏览器内存中，刷新页面会丢失数据。

### Q: 可以处理多大的数据集？
A: 建议总数据量不超过200MB（100个文件×2MB），以确保良好性能。

### Q: 支持哪些数据库操作？
A: 支持标准SQL，包括SELECT、JOIN、GROUP BY、窗口函数等。

### Q: 如何导出数据？
A: 查询结果可以导出为CSV格式，点击"导出CSV"按钮即可。

## 🎉 开始使用

现在访问你的应用地址，开始探索数据吧！

🔗 **应用地址**: https://YOUR_USERNAME.github.io/duckdb-forge

💡 **提示**: 第一次使用时，DuckDB引擎需要下载一些资源，请耐心等待。

## 📞 获取帮助

- 📖 [完整文档](./README.md)
- 🐛 [报告问题](https://github.com/YOUR_USERNAME/duckdb-forge/issues)
- 💬 [功能讨论](https://github.com/YOUR_USERNAME/duckdb-forge/discussions)

---

**祝你使用愉快！** 🎊