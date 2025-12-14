/**
 * 查询结果显示组件
 */

import React, { useState, useMemo } from 'react'
import { Card, Table, Typography, Tag, Space, Button, Alert } from 'antd'
import { DownloadOutlined, TableOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { QueryResult } from '@/types'

const { Title, Text } = Typography

interface QueryResultProps {
  result?: QueryResult
  loading?: boolean
  error?: string
}

export const QueryResult: React.FC<QueryResultProps> = ({ result, loading, error }) => {
  const [pageSize, setPageSize] = useState(50)

  // 格式化单元格值
  const formatCellValue = (value: any) => {
    if (value === null || value === undefined) {
      return <Text type="secondary">NULL</Text>
    }

    if (typeof value === 'number') {
      return value.toLocaleString()
    }

    if (typeof value === 'string' && value.length > 100) {
      return <Text title={value}>{value.substring(0, 100)}...</Text>
    }

    return String(value)
  }

  // 获取类型颜色
  const getTypeColor = (type: string) => {
    const typeColors: Record<string, string> = {
      'INTEGER': 'blue',
      'BIGINT': 'blue',
      'DOUBLE': 'green',
      'VARCHAR': 'orange',
      'DATE': 'purple',
      'TIMESTAMP': 'purple',
      'BOOLEAN': 'cyan'
    }
    return typeColors[type.toUpperCase()] || 'default'
  }

  // 生成表格列
  const tableColumns: ColumnsType<any> = useMemo(() => {
    if (!result?.columns) return []

    return result.columns.map((col, index) => ({
      key: col.name,
      title: (
        <Space>
          <Text strong>{col.name}</Text>
          <Tag color={getTypeColor(col.type)} style={{ fontSize: '11px' }}>
            {col.type}
          </Tag>
        </Space>
      ),
      dataIndex: `col_${index}`,
      ellipsis: true,
      width: 200,
      render: (_, record) => formatCellValue(record[`col_${index}`])
    }))
  }, [result?.columns])

  // 转换数据格式
  const tableData = useMemo(() => {
    if (!result?.rows) return []

    return result.rows.map(row => {
      const rowData: Record<string, any> = { key: Math.random() }
      row.forEach((value, index) => {
        rowData[`col_${index}`] = value
      })
      return rowData
    })
  }, [result?.rows])

  // 导出为 CSV
  const handleExportCSV = () => {
    if (!result) return

    const headers = result.columns.map(col => col.name).join(',')
    const rows = result.rows.map(row =>
      row.map(value => {
        if (value === null || value === undefined) return ''
        const stringValue = String(value)
        // 如果包含逗号或引号，需要用引号包裹
        if (stringValue.includes(',') || stringValue.includes('"')) {
          return `"${stringValue.replace(/"/g, '""')}"`
        }
        return stringValue
      }).join(',')
    )

    const csvContent = [headers, ...rows].join('\n')

    // 下载文件
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `query_result_${Date.now()}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // 显示错误信息
  if (error) {
    return (
      <Card title="查询结果" size="small">
        <Alert
          message="查询执行失败"
          description={error}
          type="error"
          showIcon
        />
      </Card>
    )
  }

  // 显示加载状态
  if (loading) {
    return (
      <Card title="查询结果" size="small">
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Text type="secondary">正在执行查询...</Text>
        </div>
      </Card>
    )
  }

  // 无结果
  if (!result) {
    return (
      <Card title="查询结果" size="small">
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Text type="secondary">
            执行查询后结果将在此显示
          </Text>
        </div>
      </Card>
    )
  }

  return (
    <Card
      title={
        <Space>
          <Title level={5} style={{ margin: 0 }}>查询结果</Title>
          <Text type="secondary">
            ({result.totalCount.toLocaleString()} 行, {result.columns.length} 列)
          </Text>
          <Text type="secondary">
            耗时: {result.executionTime}ms
          </Text>
        </Space>
      }
      size="small"
      extra={
        result.totalCount > 0 && (
          <Button
            type="text"
            icon={<DownloadOutlined />}
            onClick={handleExportCSV}
            size="small"
          >
            导出CSV
          </Button>
        )
      }
    >
      {result.totalCount === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <TableOutlined style={{ fontSize: '24px', color: '#d9d9d9' }} />
          <div style={{ marginTop: 8 }}>
            <Text type="secondary">查询无结果</Text>
          </div>
        </div>
      ) : (
        <Table
          columns={tableColumns}
          dataSource={tableData}
          pagination={{
            pageSize,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 行，共 ${total.toLocaleString()} 行`,
            pageSizeOptions: ['20', '50', '100', '200'],
            onShowSizeChange: (_, size) => setPageSize(size)
          }}
          scroll={{ x: 'max-content', y: 400 }}
          size="small"
          bordered
        />
      )}
    </Card>
  )
}