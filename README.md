# DuckDB Forge - 在线数据处理与可视化平台

基于 DuckDB-WASM 的纯前端数据处理和可视化平台，支持大规模 CSV 文件批量处理。

## ✨ 特性

### 🚀 核心功能
- **批量文件上传**: 支持最多 100 个 CSV 文件，每个最大 2MB
- **实时数据处理**: 基于 DuckDB-WASM 的浏览器端数据库引擎
- **SQL 查询**: 完整的 SQL 支持，包括复杂查询和分析
- **数据可视化**: 柱状图、折线图、饼图等多种图表类型
- **数据管理**: 表结构查看、数据预览、导出功能

### 🛠 技术特性
- **纯前端**: 无需后端服务器，完全在浏览器中运行
- **高性能**: DuckDB-WASM 提供接近原生的查询性能
- **实时响应**: 流式处理和增量更新
- **跨平台**: 支持所有现代浏览器，包括移动端
- **离线可用**: 支持 PWA，可离线使用

## 🎯 使用场景

- 数据科学和统计分析
- 商业智能报表
- CSV 文件批量处理
- 临时数据探索
- 教学和演示
- 快速原型开发

## 📋 系统要求

- **浏览器**: Chrome 80+, Firefox 75+, Safari 13+, Edge 80+
- **内存**: 建议 4GB 以上（处理大文件时）
- **存储**: 浏览器可用空间（临时存储数据）

## 🚀 快速开始

### 在线使用

直接访问 GitHub Pages 部署的版本：
[https://yourusername.github.io/duckdb-forge](https://yourusername.github.io/duckdb-forge)

### 本地开发

1. **克隆项目**
```bash
git clone https://github.com/yourusername/duckdb-forge.git
cd duckdb-forge
```

2. **安装依赖**
```bash
npm install
# 或
pnpm install
```

3. **启动开发服务器**
```bash
npm run dev
# 或
pnpm dev
```

4. **访问应用**
打开浏览器访问 `http://localhost:3000`

### 构建部署

```bash
# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 📖 使用指南

### 1. 文件上传
- 点击或拖拽 CSV 文件到上传区域
- 支持单个或批量上传（最多 100 个文件）
- 自动检测文件格式和表头
- 实时显示上传进度和状态

### 2. 数据管理
- 查看已上传的数据表
- 预览表结构和数据样本
- 获取表的详细统计信息

### 3. SQL 查询
- 使用标准 SQL 语法查询数据
- 支持复杂的聚合、连接和窗口函数
- 查询结果表格显示和导出
- 查询历史记录

### 4. 数据可视化
- 拖拽式图表配置
- 支持柱状图、折线图、饼图
- 智能推荐分析维度
- 图表导出和分享

## 🏗 技术架构

### 前端技术栈
- **React 18**: 用户界面框架
- **TypeScript**: 类型安全的 JavaScript
- **Ant Design**: UI 组件库
- **ECharts**: 数据可视化
- **Vite**: 构建工具

### 数据处理
- **DuckDB-WASM**: 浏览器端分析型数据库
- **PapaParse**: CSV 解析库
- **React Dropzone**: 文件拖拽上传

### 部署平台
- **GitHub Pages**: 静态网站托管
- **PWA**: 渐进式 Web 应用

## 📊 性能指标

- **文件处理**: 2MB 文件 < 3 秒
- **查询响应**: 简单查询 < 100ms
- **并发处理**: 支持 100 个文件同时上传
- **内存使用**: 高效的流式处理，避免内存溢出

## 🔧 配置选项

### 文件上传限制
```typescript
const config = {
  maxFileSize: 2 * 1024 * 1024, // 2MB
  maxFileCount: 100,
  supportedFormats: ['.csv'],
  autoDetectHeaders: true,
  chunkSize: 1000 // 批处理大小
}
```

### DuckDB 配置
```typescript
const duckdbConfig = {
  path: ':memory:',
  query: {
    castBigIntToDouble: true,
    progressBar: false,
    useDirectIO: false,
  }
}
```

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程
1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 代码规范
- 使用 TypeScript 和 ESLint
- 遵循 React Hooks 最佳实践
- 添加适当的注释和文档
- 确保所有测试通过

## 📝 更新日志

### v1.0.0 (2024-01-15)
- ✨ 初始版本发布
- 🚀 支持批量 CSV 文件上传
- 📊 集成 ECharts 数据可视化
- 🔍 完整的 SQL 查询功能
- 📱 响应式设计

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [DuckDB](https://duckdb.org/) - 高性能分析型数据库
- [DuckDB-WASM](https://github.com/duckdb/duckdb-wasm) - WebAssembly 版本
- [Ant Design](https://ant.design/) - 企业级 UI 设计语言
- [ECharts](https://echarts.apache.org/) - 数据可视化图表库

## 📞 联系方式

- 项目主页: [https://github.com/yourusername/duckdb-forge](https://github.com/yourusername/duckdb-forge)
- 问题反馈: [Issues](https://github.com/yourusername/duckdb-forge/issues)
- 讨论交流: [Discussions](https://github.com/yourusername/duckdb-forge/discussions)

---

⭐ 如果这个项目对你有帮助，请给它一个 Star！