/**
 * 数据可视化组件
 */

import React, { useState, useMemo } from 'react'
import { Card, Select, Typography, Space, Button, Row, Col } from 'antd'
import { BarChartOutlined, LineChartOutlined, PieChartOutlined } from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { useDuckDB } from '@/hooks/useDuckDB'

const { Title, Text } = Typography
const { Option } = Select

interface ChartConfig {
  id: string
  type: 'bar' | 'line' | 'pie'
  title: string
  xColumn?: string
  yColumns?: string[]
  groupBy?: string
  limit?: number
}

export const Charts: React.FC = () => {
  const { tables, executeQuery, queryResult, addChart, charts } = useDuckDB()
  const [selectedTable, setSelectedTable] = useState<string>('')
  const [chartConfig, setChartConfig] = useState<ChartConfig>({
    id: '',
    type: 'bar',
    title: '',
    xColumn: '',
    yColumns: [],
    limit: 10
  })

  // 获取当前选中表的列
  const tableColumns = useMemo(() => {
    const table = tables.find(t => t.name === selectedTable)
    return table?.columns || []
  }, [tables, selectedTable])

  // 获取数值类型的列（用于Y轴）
  const numericColumns = useMemo(() => {
    return tableColumns.filter(col =>
      col.type.toLowerCase().includes('integer') ||
      col.type.toLowerCase().includes('double') ||
      col.type.toLowerCase().includes('decimal') ||
      col.type.toLowerCase().includes('numeric')
    )
  }, [tableColumns])

  // 获取分类型的列（用于X轴）
  const categoryColumns = useMemo(() => {
    return tableColumns.filter(col =>
      !col.type.toLowerCase().includes('integer') &&
      !col.type.toLowerCase().includes('double') &&
      !col.type.toLowerCase().includes('decimal')
    )
  }, [tableColumns])

  // 生成图表选项
  const generateChartOption = () => {
    if (!queryResult?.rows.length) return {}

    const data = queryResult.rows
    const xAxisData = data.map(row => row[0]) // 第一列作为X轴
    const yAxisData = data.map(row => row[1]) // 第二列作为Y轴

    const baseOption = {
      title: {
        text: chartConfig.title || '数据可视化',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: chartConfig.yColumns,
        top: 30
      }
    }

    switch (chartConfig.type) {
      case 'bar':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: xAxisData,
            axisLabel: {
              rotate: 45
            }
          },
          yAxis: {
            type: 'value'
          },
          series: [{
            name: chartConfig.yColumns?.[0] || '数值',
            type: 'bar',
            data: yAxisData,
            itemStyle: {
              color: '#1890ff'
            }
          }]
        }

      case 'line':
        return {
          ...baseOption,
          xAxis: {
            type: 'category',
            data: xAxisData
          },
          yAxis: {
            type: 'value'
          },
          series: [{
            name: chartConfig.yColumns?.[0] || '数值',
            type: 'line',
            data: yAxisData,
            smooth: true,
            itemStyle: {
              color: '#52c41a'
            }
          }]
        }

      case 'pie':
        const pieData = xAxisData.map((x, index) => ({
          name: x,
          value: yAxisData[index]
        }))

        return {
          ...baseOption,
          tooltip: {
            trigger: 'item'
          },
          series: [{
            name: '分布',
            type: 'pie',
            radius: '60%',
            data: pieData,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }]
        }

      default:
        return baseOption
    }
  }

  // 执行查询并生成图表
  const handleGenerateChart = async () => {
    if (!selectedTable || !chartConfig.xColumn || !chartConfig.yColumns?.length) {
      return
    }

    const { type, xColumn, yColumns, groupBy, limit } = chartConfig

    let sql = ''

    if (type === 'pie') {
      // 饼图需要分组统计
      sql = `
        SELECT ${xColumn} as x_axis, SUM(${yColumns[0]}) as y_value
        FROM ${selectedTable}
        GROUP BY ${xColumn}
        ORDER BY y_value DESC
        LIMIT ${limit || 10}
      `
    } else {
      // 柱状图和折线图
      if (groupBy) {
        sql = `
          SELECT ${xColumn} as x_axis, ${yColumns[0]} as y_value
          FROM ${selectedTable}
          GROUP BY ${xColumn}, ${groupBy}
          ORDER BY ${yColumns[0]} DESC
          LIMIT ${limit || 10}
        `
      } else {
        sql = `
          SELECT ${xColumn} as x_axis, ${yColumns[0]} as y_value
          FROM ${selectedTable}
          ORDER BY ${yColumns[0]} DESC
          LIMIT ${limit || 10}
        `
      }
    }

    try {
      await executeQuery(sql)
      const newChart = {
        ...chartConfig,
        id: Date.now().toString()
      }
      addChart(newChart)
    } catch (error) {
      console.error('生成图表失败:', error)
    }
  }

  // 快速生成分析图表
  const quickAnalysis = async () => {
    if (!selectedTable) return

    // 尝试自动识别数值列并进行基础分析
    const numCol = numericColumns[0]
    const catCol = categoryColumns[0]

    if (numCol && catCol) {
      setChartConfig(prev => ({
        ...prev,
        xColumn: catCol.name,
        yColumns: [numCol.name],
        type: 'bar',
        title: `${catCol.name} - ${numCol.name} 分析`
      }))

      setTimeout(() => {
        handleGenerateChart()
      }, 100)
    }
  }

  return (
    <div>
      <Card title="数据可视化" size="small">
        <Space direction="vertical" style={{ width: '100%' }}>
          {/* 图表配置 */}
          <Row gutter={16}>
            <Col span={6}>
              <Text strong>选择数据表:</Text>
              <Select
                style={{ width: '100%', marginTop: 4 }}
                placeholder="选择表"
                value={selectedTable}
                onChange={setSelectedTable}
              >
                {tables.map(table => (
                  <Option key={table.name} value={table.name}>
                    {table.name} ({table.rowCount.toLocaleString()} 行)
                  </Option>
                ))}
              </Select>
            </Col>

            <Col span={4}>
              <Text strong>图表类型:</Text>
              <Select
                style={{ width: '100%', marginTop: 4 }}
                value={chartConfig.type}
                onChange={(type) => setChartConfig(prev => ({ ...prev, type }))}
              >
                <Option value="bar">
                  <BarChartOutlined /> 柱状图
                </Option>
                <Option value="line">
                  <LineChartOutlined /> 折线图
                </Option>
                <Option value="pie">
                  <PieChartOutlined /> 饼图
                </Option>
              </Select>
            </Col>

            <Col span={5}>
              <Text strong>X轴 (类别):</Text>
              <Select
                style={{ width: '100%', marginTop: 4 }}
                placeholder="选择X轴列"
                value={chartConfig.xColumn}
                onChange={(xColumn) => setChartConfig(prev => ({ ...prev, xColumn }))}
                disabled={!selectedTable}
              >
                {categoryColumns.map(col => (
                  <Option key={col.name} value={col.name}>
                    {col.name} ({col.type})
                  </Option>
                ))}
              </Select>
            </Col>

            <Col span={5}>
              <Text strong>Y轴 (数值):</Text>
              <Select
                style={{ width: '100%', marginTop: 4 }}
                placeholder="选择Y轴列"
                value={chartConfig.yColumns?.[0]}
                onChange={(yColumn) => setChartConfig(prev => ({
                  ...prev,
                  yColumns: [yColumn]
                }))}
                disabled={!selectedTable}
              >
                {numericColumns.map(col => (
                  <Option key={col.name} value={col.name}>
                    {col.name} ({col.type})
                  </Option>
                ))}
              </Select>
            </Col>

            <Col span={4}>
              <Space style={{ marginTop: 20 }}>
                <Button
                  type="primary"
                  onClick={handleGenerateChart}
                  disabled={!selectedTable || !chartConfig.xColumn || !chartConfig.yColumns?.length}
                >
                  生成图表
                </Button>
                <Button
                  onClick={quickAnalysis}
                  disabled={!selectedTable || numericColumns.length === 0}
                >
                  智能分析
                </Button>
              </Space>
            </Col>
          </Row>

          {/* 图表显示 */}
          {queryResult && queryResult.rows.length > 0 && (
            <Card
              title={chartConfig.title || '数据可视化'}
              size="small"
              style={{ marginTop: 16 }}
            >
              <ReactECharts
                option={generateChartOption()}
                style={{ height: '400px' }}
                notMerge={true}
                lazyUpdate={true}
              />
            </Card>
          )}

          {/* 无数据提示 */}
          {!queryResult && selectedTable && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Text type="secondary">
                选择X轴和Y轴列，然后点击"生成图表"开始可视化分析
              </Text>
            </div>
          )}

          {!selectedTable && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Text type="secondary">
                请先选择一个数据表
              </Text>
            </div>
          )}
        </Space>
      </Card>
    </div>
  )
}