/**
 * DuckDB-WASM 初始化和管理
 */

import { AsyncDuckDB, AsyncDuckDBConnection, DuckDBConfig } from '@duckdb/duckdb-wasm'

export class DuckDBManager {
  private db: AsyncDuckDB | null = null
  private conn: AsyncDuckDBConnection | null = null
  private isInitialized = false

  /**
   * 初始化 DuckDB-WASM
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return

    try {
      // 获取 DuckDB-WASM 包
      const duckdbModule = await import('@duckdb/duckdb-wasm')

      // 选择 Worker bundle
      const DUCKDB_WASM_BUNDLE = duckdbModule.DUCKDB_WASM_APP_BUNDLE

      // 手动实例化 DuckDB
      const logger = new duckdbModule.ConsoleLogger()
      const worker = new duckdbModule.DuckDBWorker()

      const db = new AsyncDuckDB(logger, worker)

      // 配置 DuckDB
      const config: DuckDBConfig = {
        path: ':memory:',
        query: {
          castBigIntToDouble: true,
          progressBar: false,
          useDirectIO: false,
        }
      }

      await db.instantiate(config)

      this.db = db
      this.conn = await db.connect()
      this.isInitialized = true

      console.log('✅ DuckDB-WASM 初始化成功')

      // 创建扩展
      await this.conn.query(`
        INSTALL httpfs;
        LOAD httpfs;
      `)

    } catch (error) {
      console.error('❌ DuckDB-WASM 初始化失败:', error)
      throw new Error(`DuckDB初始化失败: ${error}`)
    }
  }

  /**
   * 检查是否已初始化
   */
  isReady(): boolean {
    return this.isInitialized && this.db !== null && this.conn !== null
  }

  /**
   * 执行 SQL 查询
   */
  async query(sql: string): Promise<any> {
    if (!this.isReady()) {
      throw new Error('DuckDB 未初始化')
    }

    try {
      const result = await this.conn!.query(sql)
      return result
    } catch (error) {
      console.error('查询执行失败:', error)
      throw new Error(`查询失败: ${error}`)
    }
  }

  /**
   * 从 CSV 创建表
   */
  async createTableFromCSV(tableName: string, csvContent: string, options: {
    delimiter?: string
    header?: boolean
    skipRows?: number
    detectTypes?: boolean
  } = {}): Promise<void> {
    const {
      delimiter = ',',
      header = true,
      skipRows = 0,
      detectTypes = true
    } = options

    // 创建临时表并导入CSV数据
    const sql = `
      CREATE OR REPLACE TABLE ${tableName} AS
      SELECT *
      FROM read_csv_auto(
        '${csvContent}',
        delim='${delimiter}',
        header=${header},
        skip=${skipRows},
        auto_detect=${detectTypes}
      )
    `

    await this.query(sql)
    console.log(`✅ 表 '${tableName}' 创建成功`)
  }

  /**
   * 获取所有表信息
   */
  async getTables(): Promise<string[]> {
    const result = await this.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'main'
      AND table_type = 'BASE TABLE'
    `)

    return result.toArray().map((row: any) => row.table_name)
  }

  /**
   * 获取表结构信息
   */
  async getTableInfo(tableName: string): Promise<{
    name: string
    columns: Array<{
      name: string
      type: string
      nullable: boolean
    }>
    rowCount: number
  }> {
    // 获取列信息
    const columnsResult = await this.query(`
      SELECT
        column_name,
        data_type,
        is_nullable
      FROM information_schema.columns
      WHERE table_name = '${tableName}'
      ORDER BY ordinal_position
    `)

    // 获取行数
    const countResult = await this.query(`
      SELECT COUNT(*) as count FROM ${tableName}
    `)

    const columns = columnsResult.toArray().map((col: any) => ({
      name: col.column_name,
      type: col.data_type,
      nullable: col.is_nullable === 'YES'
    }))

    return {
      name: tableName,
      columns,
      rowCount: countResult.toArray()[0].count
    }
  }

  /**
   * 执行分析查询
   */
  async analyzeTable(tableName: string): Promise<{
    summary: Record<string, any>
    sampleRows: any[]
  }> {
    // 基础统计信息
    const summaryResult = await this.query(`
      SELECT
        COUNT(*) as total_rows,
        COUNT(DISTINCT *) as unique_rows
      FROM ${tableName}
    `)

    const summary = summaryResult.toArray()[0]

    // 获取前10行样本数据
    const sampleResult = await this.query(`
      SELECT * FROM ${tableName}
      LIMIT 10
    `)

    return {
      summary,
      sampleRows: sampleResult.toArray()
    }
  }

  /**
   * 导出表为 CSV
   */
  async exportTableToCSV(tableName: string): Promise<string> {
    const result = await this.query(`
      COPY ${tableName} TO 'result.csv' (FORMAT CSV, HEADER)
    `)

    // 这里需要根据实际的 DuckDB-WASM API 调整
    return `表 ${tableName} 的 CSV 数据`
  }

  /**
   * 关闭连接
   */
  async close(): Promise<void> {
    if (this.conn) {
      await this.conn.close()
      this.conn = null
    }

    if (this.db) {
      await this.db.terminate()
      this.db = null
    }

    this.isInitialized = false
    console.log('✅ DuckDB 连接已关闭')
  }
}

// 导出单例实例
export const duckdbManager = new DuckDBManager()