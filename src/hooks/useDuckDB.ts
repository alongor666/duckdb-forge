/**
 * DuckDB 状态管理 Hook
 */

import { useState, useEffect, useCallback } from 'react'
import { duckdbManager } from '@/lib/duckdb'
import { UploadedFile, TableInfo, QueryResult, AppState } from '@/types'

export function useDuckDB() {
  const [state, setState] = useState<AppState>({
    db: null,
    isDbReady: false,
    uploadedFiles: [],
    tables: [],
    currentQuery: '',
    queryResult: undefined,
    isQuerying: false,
    charts: [],
    maxFileSize: 2 * 1024 * 1024, // 2MB
    maxFileCount: 100,
  })

  // 初始化 DuckDB
  useEffect(() => {
    const initializeDB = async () => {
      try {
        setState(prev => ({ ...prev, isDbReady: false, dbError: undefined }))
        await duckdbManager.initialize()
        setState(prev => ({
          ...prev,
          isDbReady: true,
          db: duckdbManager as any
        }))

        // 初始化后获取表列表
        await refreshTables()
      } catch (error) {
        setState(prev => ({
          ...prev,
          isDbReady: false,
          dbError: error instanceof Error ? error.message : '数据库初始化失败'
        }))
      }
    }

    initializeDB()
  }, [])

  // 刷新表列表
  const refreshTables = useCallback(async () => {
    if (!duckdbManager.isReady()) return

    try {
      const tableNames = await duckdbManager.getTables()
      const tables: TableInfo[] = []

      for (const name of tableNames) {
        const info = await duckdbManager.getTableInfo(name)
        tables.push({
          name: info.name,
          columnCount: info.columns.length,
          columns: info.columns.map(col => ({
            name: col.name,
            type: col.type,
            nullable: col.nullable
          })),
          rowCount: info.rowCount,
          size: 0 // DuckDB-WASM 不支持获取表大小
        })
      }

      setState(prev => ({ ...prev, tables }))
    } catch (error) {
      console.error('刷新表列表失败:', error)
    }
  }, [])

  // 执行查询
  const executeQuery = useCallback(async (sql: string, limit = 100) => {
    if (!duckdbManager.isReady()) {
      throw new Error('数据库未就绪')
    }

    setState(prev => ({ ...prev, isQuerying: true }))

    try {
      const startTime = Date.now()

      // 添加 LIMIT 子句（如果没有的话）
      const limitedSQL = sql.toLowerCase().includes('limit')
        ? sql
        : `${sql} LIMIT ${limit}`

      const result = await duckdbManager.query(limitedSQL)
      const executionTime = Date.now() - startTime

      // 转换结果格式
      const columns = result.schema.fields.map((field: any) => ({
        name: field.name,
        type: field.type.toString(),
        nullable: true
      }))

      const rows = result.toArray()
      const totalCount = rows.length

      setState(prev => ({
        ...prev,
        queryResult: {
          columns,
          rows,
          totalCount,
          executionTime
        },
        isQuerying: false
      }))

      return result
    } catch (error) {
      setState(prev => ({ ...prev, isQuerying: false }))
      throw error
    }
  }, [])

  // 添加文件到列表
  const addFiles = useCallback((files: File[]) => {
    const uploadedFiles: UploadedFile[] = files.map(file => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      size: file.size,
      status: 'pending'
    }))

    setState(prev => ({
      ...prev,
      uploadedFiles: [...prev.uploadedFiles, ...uploadedFiles]
    }))
  }, [])

  // 更新文件状态
  const updateFileStatus = useCallback((id: string, status: UploadedFile['status'], error?: string) => {
    setState(prev => ({
      ...prev,
      uploadedFiles: prev.uploadedFiles.map(file =>
        file.id === id ? { ...file, status, error } : file
      )
    }))
  }, [])

  // 清空文件列表
  const clearFiles = useCallback(() => {
    setState(prev => ({ ...prev, uploadedFiles: [] }))
  }, [])

  // 更新当前查询
  const setCurrentQuery = useCallback((query: string) => {
    setState(prev => ({ ...prev, currentQuery: query }))
  }, [])

  // 添加图表配置
  const addChart = useCallback((chartConfig: any) => {
    setState(prev => ({
      ...prev,
      charts: [...prev.charts, chartConfig],
      activeChart: chartConfig
    }))
  }, [])

  // 删除图表
  const removeChart = useCallback((chartId: string) => {
    setState(prev => ({
      ...prev,
      charts: prev.charts.filter(chart => chart.id !== chartId)
    }))
  }, [])

  // 设置活动图表
  const setActiveChart = useCallback((chart: any) => {
    setState(prev => ({ ...prev, activeChart: chart }))
  }, [])

  return {
    ...state,
    refreshTables,
    executeQuery,
    addFiles,
    updateFileStatus,
    clearFiles,
    setCurrentQuery,
    addChart,
    removeChart,
    setActiveChart,
  }
}