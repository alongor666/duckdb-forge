/**
 * SQL 查询编辑器
 */

import React, { useState, useRef } from 'react'
import { Card, Input, Button, Space, Select, Typography, Divider } from 'antd'
import { PlayCircleOutlined, ClearOutlined, HistoryOutlined } from '@ant-design/icons'
import { useDuckDB } from '@/hooks/useDuckDB'

const { TextArea } = Input
const { Title, Text } = Typography

interface QueryEditorProps {
  onQueryExecute?: (result: any) => void
}

export const QueryEditor: React.FC<QueryEditorProps> = ({ onQueryExecute }) => {
  const { currentQuery, setCurrentQuery, executeQuery, isQuerying, tables } = useDuckDB()
  const [queryHistory, setQueryHistory] = useState<string[]>([])
  const [showHistory, setShowHistory] = useState(false)

  // 预定义查询模板
  const queryTemplates = [
    { label: '查看所有表', value: 'SHOW TABLES;' },
    { label: '查看表结构', value: 'SELECT * FROM information_schema.columns WHERE table_name = \'{表名}\';' },
    { label: '统计行数', value: 'SELECT COUNT(*) as 总行数 FROM {表名};' },
    { label: '查看前10行', value: 'SELECT * FROM {表名} LIMIT 10;' },
    { label: '基础分组统计', value: 'SELECT {列名}, COUNT(*) as 数量 FROM {表名} GROUP BY {列名};' }
  ]

  // 执行查询
  const handleExecuteQuery = async () => {
    if (!currentQuery.trim()) {
      return
    }

    try {
      const result = await executeQuery(currentQuery)

      // 添加到历史记录
      if (!queryHistory.includes(currentQuery)) {
        setQueryHistory(prev => [currentQuery, ...prev.slice(0, 9)]) // 保留最近10条
      }

      onQueryExecute?.(result)
    } catch (error) {
      // 错误会由 useDuckDB Hook 处理
      console.error('查询执行失败:', error)
    }
  }

  // 选择查询模板
  const handleTemplateSelect = (template: string) => {
    setCurrentQuery(template)
  }

  // 从历史记录选择
  const handleHistorySelect = (query: string) => {
    setCurrentQuery(query)
    setShowHistory(false)
  }

  // 清空查询
  const handleClear = () => {
    setCurrentQuery('')
  }

  // 获取表名建议
  const getTableNames = () => {
    return tables.map(table => ({ value: table.name, label: table.name }))
  }

  return (
    <Card title="SQL 查询" size="small">
      {/* 快捷工具栏 */}
      <Space style={{ marginBottom: 8 }}>
        <Select
          placeholder="查询模板"
          options={queryTemplates}
          onSelect={handleTemplateSelect}
          style={{ width: 180 }}
          size="small"
        />

        <Select
          placeholder="插入表名"
          options={getTableNames()}
          onSelect={(tableName) => {
            const tableText = `'${tableName}'`
            navigator.clipboard.writeText(tableText)
          }}
          style={{ width: 150 }}
          size="small"
        />

        <Button
          type="text"
          icon={<HistoryOutlined />}
          onClick={() => setShowHistory(!showHistory)}
          size="small"
        >
          历史
        </Button>

        <Button
          type="text"
          icon={<ClearOutlined />}
          onClick={handleClear}
          size="small"
        >
          清空
        </Button>
      </Space>

      {/* SQL 编辑器 */}
      <TextArea
        value={currentQuery}
        onChange={(e) => setCurrentQuery(e.target.value)}
        placeholder="输入 SQL 查询语句..."
        rows={6}
        style={{
          fontFamily: 'Consolas, Monaco, "Courier New", monospace',
          fontSize: '14px'
        }}
      />

      {/* 执行按钮 */}
      <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between' }}>
        <Space>
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={handleExecuteQuery}
            loading={isQuerying}
            disabled={!currentQuery.trim()}
          >
            {isQuerying ? '执行中...' : '执行查询'}
          </Button>

          <Text type="secondary" style={{ fontSize: '12px' }}>
            按 Ctrl+Enter 快速执行
          </Text>
        </Space>

        {currentQuery && (
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {currentQuery.length} 字符
          </Text>
        )}
      </div>

      {/* 查询历史 */}
      {showHistory && queryHistory.length > 0 && (
        <>
          <Divider style={{ margin: '12px 0' }} />
          <Title level={5}>查询历史</Title>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {queryHistory.map((query, index) => (
              <div
                key={index}
                style={{
                  padding: '4px 8px',
                  margin: '2px 0',
                  backgroundColor: '#f5f5f5',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
                onClick={() => handleHistorySelect(query)}
              >
                <Text>{query}</Text>
              </div>
            ))}
          </div>
        </>
      )}

      {/* 快捷键提示 */}
      <div style={{ marginTop: 8 }}>
        <Text type="secondary" style={{ fontSize: '11px' }}>
          快捷键：Ctrl+Enter 执行查询 | Ctrl+/ 注释/取消注释
        </Text>
      </div>
    </Card>
  )
}