/**
 * DuckDB Forge 平台类型定义
 */

// 文件上传相关类型
export interface UploadedFile {
  id: string
  name: string
  size: number
  status: 'pending' | 'uploading' | 'success' | 'error'
  error?: string
  progress?: number
}

// 数据表信息
export interface TableInfo {
  name: string
  rowCount: number
  columnCount: number
  columns: ColumnInfo[]
  size: number
}

// 列信息
export interface ColumnInfo {
  name: string
  type: string
  nullable: boolean
  description?: string
}

// 查询配置
export interface QueryConfig {
  sql: string
  limit: number
  offset: number
}

// 查询结果
export interface QueryResult {
  columns: ColumnInfo[]
  rows: any[][]
  totalCount: number
  executionTime: number
}

// 图表配置
export interface ChartConfig {
  type: 'bar' | 'line' | 'pie' | 'scatter' | 'table'
  title: string
  xAxis?: string
  yAxis?: string | string[]
  groupBy?: string
  aggregation?: 'sum' | 'avg' | 'count' | 'max' | 'min'
  limit?: number
}

// 应用状态
export interface AppState {
  // 数据库状态
  db: any
  isDbReady: boolean
  dbError?: string

  // 文件管理
  uploadedFiles: UploadedFile[]
  tables: TableInfo[]
  activeTable?: string

  // 查询状态
  currentQuery: string
  queryResult?: QueryResult
  isQuerying: boolean

  // 可视化状态
  charts: ChartConfig[]
  activeChart?: ChartConfig

  // 应用配置
  maxFileSize: number // 2MB
  maxFileCount: number // 100
}