/**
 * 数据表管理组件
 */

import React, { useState, useEffect } from 'react'
import { Card, Table, Typography, Space, Button, Tag, Modal, Descriptions } from 'antd'
import { EyeOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useDuckDB } from '@/hooks/useDuckDB'
import { TableInfo } from '@/types'

const { Title, Text } = Typography

export const DataTable: React.FC = () => {
  const { tables, queryResult, executeQuery } = useDuckDB()
  const [selectedTable, setSelectedTable] = useState<TableInfo | null>(null)
  const [previewModalVisible, setPreviewModalVisible] = useState(false)
  const [infoModalVisible, setInfoModalVisible] = useState(false)

  // 表格列定义
  const columns: ColumnsType<TableInfo> = [
    {
      title: '表名',
      dataIndex: 'name',
      key: 'name',
      render: (name) => (
        <Button
          type="link"
          onClick={() => handlePreviewTable(name)}
          style={{ padding: 0 }}
        >
          {name}
        </Button>
      )
    },
    {
      title: '行数',
      dataIndex: 'rowCount',
      key: 'rowCount',
      render: (count) => count.toLocaleString(),
      sorter: (a, b) => a.rowCount - b.rowCount
    },
    {
      title: '列数',
      dataIndex: 'columnCount',
      key: 'columnCount',
      sorter: (a, b) => a.columnCount - b.columnCount
    },
    {
      title: '主要列',
      dataIndex: 'columns',
      key: 'columns',
      render: (columns) => (
        <Space wrap>
          {columns.slice(0, 3).map(col => (
            <Tag key={col.name} color="blue" style={{ fontSize: '11px' }}>
              {col.name}
            </Tag>
          ))}
          {columns.length > 3 && (
            <Tag color="default" style={{ fontSize: '11px' }}>
              +{columns.length - 3}
            </Tag>
          )}
        </Space>
      )
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handlePreviewTable(record.name)}
            size="small"
          >
            预览
          </Button>
          <Button
            type="text"
            icon={<InfoCircleOutlined />}
            onClick={() => handleShowInfo(record)}
            size="small"
          >
            详情
          </Button>
        </Space>
      )
    }
  ]

  // 预览表数据
  const handlePreviewTable = async (tableName: string) => {
    try {
      setSelectedTable(tables.find(t => t.name === tableName) || null)
      await executeQuery(`SELECT * FROM ${tableName} LIMIT 10`)
      setPreviewModalVisible(true)
    } catch (error) {
      console.error('预览表失败:', error)
    }
  }

  // 显示表详情
  const handleShowInfo = (table: TableInfo) => {
    setSelectedTable(table)
    setInfoModalVisible(true)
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

  return (
    <div>
      <Card
        title={
          <Space>
            <Title level={5} style={{ margin: 0 }}>数据表</Title>
            <Tag color="blue">{tables.length}</Tag>
          </Space>
        }
        size="small"
      >
        {tables.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Text type="secondary">
              暂无数据表，请先上传 CSV 文件
            </Text>
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={tables}
            rowKey="name"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 个表`
            }}
            size="small"
          />
        )}
      </Card>

      {/* 预览模态框 */}
      <Modal
        title={
          <Space>
            <span>预览表: {selectedTable?.name}</span>
            <Tag color="blue">{selectedTable?.rowCount.toLocaleString()} 行</Tag>
          </Space>
        }
        open={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewModalVisible(false)}>
            关闭
          </Button>
        ]}
        width={1000}
        style={{ top: 20 }}
      >
        {queryResult && (
          <Table
            columns={queryResult.columns.map((col, index) => ({
              title: (
                <Space>
                  <span>{col.name}</span>
                  <Tag color={getTypeColor(col.type)} style={{ fontSize: '11px' }}>
                    {col.type}
                  </Tag>
                </Space>
              ),
              dataIndex: `col_${index}`,
              key: col.name,
              ellipsis: true,
              render: (_, record) => {
                const value = record[`col_${index}`]
                if (value === null || value === undefined) {
                  return <Text type="secondary">NULL</Text>
                }
                return String(value)
              }
            }))}
            dataSource={queryResult.rows.map((row, index) => ({
              key: index,
              ...row.reduce((acc, value, colIndex) => {
                acc[`col_${colIndex}`] = value
                return acc
              }, {} as Record<string, any>)
            }))}
            pagination={{ pageSize: 5 }}
            scroll={{ x: 'max-content' }}
            size="small"
            bordered
          />
        )}
      </Modal>

      {/* 详情模态框 */}
      <Modal
        title={`表详情: ${selectedTable?.name}`}
        open={infoModalVisible}
        onCancel={() => setInfoModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setInfoModalVisible(false)}>
            关闭
          </Button>
        ]}
        width={800}
      >
        {selectedTable && (
          <div>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="表名">{selectedTable.name}</Descriptions.Item>
              <Descriptions.Item label="行数">
                {selectedTable.rowCount.toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="列数">{selectedTable.columnCount}</Descriptions.Item>
            </Descriptions>

            <Title level={5} style={{ marginTop: 16, marginBottom: 8 }}>列信息</Title>
            <Table
              columns={[
                {
                  title: '列名',
                  dataIndex: 'name',
                  key: 'name',
                },
                {
                  title: '数据类型',
                  dataIndex: 'type',
                  key: 'type',
                  render: (type) => (
                    <Tag color={getTypeColor(type)}>{type}</Tag>
                  )
                },
                {
                  title: '可空',
                  dataIndex: 'nullable',
                  key: 'nullable',
                  render: (nullable) => (
                    <Tag color={nullable ? 'green' : 'red'}>
                      {nullable ? '是' : '否'}
                    </Tag>
                  )
                }
              ]}
              dataSource={selectedTable.columns}
              rowKey="name"
              pagination={false}
              size="small"
              scroll={{ y: 300 }}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}