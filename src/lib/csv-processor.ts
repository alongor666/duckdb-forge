/**
 * CSV 文件处理器 - 支持大规模批量处理
 */

import Papa from 'papaparse'
import { UploadedFile } from '@/types'

export interface CSVProcessingOptions {
  delimiter?: string
  header?: boolean
  skipEmptyLines?: boolean
  preview?: boolean
  maxPreviewRows?: number
}

export interface ProcessingResult {
  success: boolean
  tableName: string
  rowCount?: number
  columns?: string[]
  sampleData?: any[]
  error?: string
  processingTime?: number
}

export class CSVProcessor {
  private static readonly MAX_FILE_SIZE = 2 * 1024 * 1024 // 2MB
  private static readonly MAX_FILE_COUNT = 100
  private processingQueue: UploadedFile[] = []
  private isProcessing = false

  /**
   * 验证文件
   */
  validateFile(file: File): { valid: boolean; error?: string } {
    // 检查文件大小
    if (file.size > CSVProcessor.MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `文件大小超过限制 (最大 ${CSVProcessor.MAX_FILE_SIZE / 1024 / 1024}MB)`
      }
    }

    // 检查文件类型
    const validTypes = ['text/csv', 'application/csv', 'text/plain']
    const hasValidType = validTypes.includes(file.type) || file.name.toLowerCase().endsWith('.csv')

    if (!hasValidType) {
      return {
        valid: false,
        error: '仅支持 CSV 格式文件'
      }
    }

    return { valid: true }
  }

  /**
   * 生成安全的表名
   */
  generateTableName(fileName: string): string {
    // 移除文件扩展名和特殊字符
    const baseName = fileName
      .toLowerCase()
      .replace(/\.[^/.]+$/, '') // 移除扩展名
      .replace(/[^a-z0-9_]/g, '_') // 替换特殊字符为下划线
      .replace(/^[^a-z]/, 't') // 确保以字母开头
      .substring(0, 50) // 限制长度

    // 添加时间戳避免重复
    const timestamp = Date.now().toString(36)
    return `${baseName}_${timestamp}`
  }

  /**
   * 预览 CSV 文件
   */
  async previewCSV(
    file: File,
    options: CSVProcessingOptions = {}
  ): Promise<ProcessingResult> {
    const startTime = Date.now()

    try {
      const result = await this.parseCSV(file, {
        ...options,
        preview: true,
        maxPreviewRows: 10
      })

      return {
        success: true,
        tableName: this.generateTableName(file.name),
        rowCount: result.data.length,
        columns: result.meta.fields || [],
        sampleData: result.data,
        processingTime: Date.now() - startTime
      }

    } catch (error) {
      return {
        success: false,
        tableName: '',
        error: error instanceof Error ? error.message : '未知错误',
        processingTime: Date.now() - startTime
      }
    }
  }

  /**
   * 完整解析 CSV 文件
   */
  async parseCSV(
    file: File,
    options: CSVProcessingOptions = {}
  ): Promise<Papa.ParseResult<any>> {
    const {
      delimiter = '',
      header = true,
      skipEmptyLines = true,
      preview = false,
      maxPreviewRows = 10
    } = options

    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        delimiter,
        header,
        skipEmptyLines,
        complete: (result) => {
          if (result.errors.length > 0) {
            const errors = result.errors.map(err => err.message).join('; ')
            reject(new Error(`CSV解析错误: ${errors}`))
            return
          }

          // 如果是预览模式，只返回前几行
          if (preview && maxPreviewRows > 0) {
            result.data = result.data.slice(0, maxPreviewRows)
          }

          resolve(result)
        },
        error: (error) => {
          reject(new Error(`CSV解析失败: ${error.message}`))
        },
        encoding: 'UTF-8'
      })
    })
  }

  /**
   * 将 CSV 数据转换为 SQL INSERT 语句
   */
  generateInsertSQL(tableName: string, data: any[], columns: string[]): string {
    if (data.length === 0 || columns.length === 0) {
      return ''
    }

    const columnNames = columns.map(col => `"${col}"`).join(', ')
    const values = data.map(row => {
      const escapedValues = columns.map(col => {
        const value = row[col]
        if (value === null || value === undefined || value === '') {
          return 'NULL'
        }
        // 转义单引号并包装为字符串
        const escapedValue = String(value).replace(/'/g, "''")
        return `'${escapedValue}'`
      })
      return `(${escapedValues.join(', ')})`
    })

    return `INSERT INTO ${tableName} (${columnNames}) VALUES\n${values.join(',\n')};`
  }

  /**
   * 将 CSV 数据转换为 DuckDB 兼容的格式
   */
  async convertToDuckDBFormat(
    tableName: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<{
    tableName: string
    rowCount: number
    columns: Array<{ name: string; type: string }>
    sqlStatements: string[]
  }> {
    const startTime = Date.now()

    // 解析 CSV
    const result = await this.parseCSV(file)
    const { data, meta } = result

    if (!meta.fields || meta.fields.length === 0) {
      throw new Error('CSV文件没有有效的列')
    }

    // 生成列定义（DuckDB 会自动推断类型，这里简化处理）
    const columns = meta.fields.map(name => ({
      name,
      type: 'VARCHAR' // 默认字符串类型，DuckDB会自动优化
    }))

    // 创建表的SQL
    const createTableSQL = `
      CREATE TABLE ${tableName} (
        ${columns.map(col => `"${col.name}" ${col.type}`).join(', ')}
      );
    `

    // 批量插入数据（避免单次插入过多数据）
    const batchSize = 1000
    const sqlStatements = [createTableSQL]

    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize)
      const insertSQL = this.generateInsertSQL(tableName, batch, meta.fields)
      sqlStatements.push(insertSQL)

      // 报告进度
      if (onProgress) {
        const progress = Math.min((i + batch.length) / data.length * 100, 100)
        onProgress(progress)
      }
    }

    console.log(`✅ 文件 ${file.name} 处理完成，共 ${data.length} 行数据，耗时 ${Date.now() - startTime}ms`)

    return {
      tableName,
      rowCount: data.length,
      columns,
      sqlStatements
    }
  }

  /**
   * 批量处理多个文件
   */
  async processBatch(
    files: File[],
    onProgress?: (progress: number, currentFile: string) => void
  ): Promise<ProcessingResult[]> {
    if (files.length > CSVProcessor.MAX_FILE_COUNT) {
      throw new Error(`文件数量超过限制 (最多 ${CSVProcessor.MAX_FILE_COUNT} 个文件)`)
    }

    const results: ProcessingResult[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]

      try {
        // 验证文件
        const validation = this.validateFile(file)
        if (!validation.valid) {
          results.push({
            success: false,
            tableName: '',
            error: validation.error
          })
          continue
        }

        // 处理文件
        const result = await this.convertToDuckDBFormat(
          this.generateTableName(file.name),
          file,
          (progress) => {
            const totalProgress = (i / files.length) * 100 + (progress / files.length)
            onProgress?.(totalProgress, file.name)
          }
        )

        results.push({
          success: true,
          tableName: result.tableName,
          rowCount: result.rowCount,
          columns: result.columns.map(col => col.name),
          sampleData: []
        })

      } catch (error) {
        results.push({
          success: false,
          tableName: '',
          error: error instanceof Error ? error.message : '未知错误'
        })
      }
    }

    return results
  }

  /**
   * 获取支持的文件信息
   */
  getSupportInfo() {
    return {
      maxFileSize: CSVProcessor.MAX_FILE_SIZE,
      maxFileSizeMB: CSVProcessor.MAX_FILE_SIZE / 1024 / 1024,
      maxFileCount: CSVProcessor.MAX_FILE_COUNT,
      supportedFormats: ['.csv'],
      supportedEncodings: ['UTF-8', 'GBK', 'GB2312']
    }
  }
}

// 导出单例实例
export const csvProcessor = new CSVProcessor()