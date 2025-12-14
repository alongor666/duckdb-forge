/**
 * 主应用组件
 */

import React, { useState } from 'react'
import { Layout, Tabs, Typography, Alert, Space } from 'antd'
import {
  DatabaseOutlined,
  TableOutlined,
  FileSearchOutlined,
  BarChartOutlined,
  CloudUploadOutlined
} from '@ant-design/icons'
import { FileUpload } from '@/components/FileUpload'
import { DataTable } from '@/components/DataTable'
import { QueryEditor } from '@/components/QueryEditor'
import { QueryResult } from '@/components/QueryResult'
import { Charts } from '@/components/Charts'
import { useDuckDB } from '@/hooks/useDuckDB'

const { Header, Content, Sider } = Layout
const { Title, Text } = Typography
const { TabPane } = Tabs

function App() {
  const { isDbReady, dbError, queryResult, executeQuery } = useDuckDB()
  const [activeTab, setActiveTab] = useState('upload')

  // 处理文件上传完成
  const handleFileProcessed = (result: any) => {
    // 自动切换到数据表页面
    setActiveTab('tables')
  }

  // 处理查询执行
  const handleQueryExecute = (result: any) => {
    // 可以在这里添加额外的查询后处理
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 顶部导航 */}
      <Header style={{
        background: '#fff',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px'
      }}>
        <Space>
          <DatabaseOutlined style={{ fontSize: '20px', color: '#1890ff' }} />
          <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
            DuckDB Forge
          </Title>
          <Text type="secondary">在线数据处理与可视化平台</Text>
        </Space>

        <div style={{ marginLeft: 'auto' }}>
          <Space>
            <Text type={isDbReady ? 'success' : 'warning'}>
              {isDbReady ? '🟢 数据库就绪' : '🟡 初始化中...'}
            </Text>
            <Text type="secondary">支持100个CSV文件，每个最大2MB</Text>
          </Space>
        </div>
      </Header>

      <Layout>
        {/* 主要内容区域 */}
        <Content style={{ padding: '24px', background: '#f5f5f5' }}>
          {/* 错误提示 */}
          {dbError && (
            <Alert
              message="数据库错误"
              description={dbError}
              type="error"
              showIcon
              closable
              style={{ marginBottom: 16 }}
            />
          )}

          {/* 数据库未就绪提示 */}
          {!isDbReady && !dbError && (
            <Alert
              message="正在初始化数据库"
              description="DuckDB-WASM 正在加载，请稍候..."
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          {/* 功能标签页 */}
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            type="card"
            size="large"
          >
            <TabPane
              tab={
                <span>
                  <CloudUploadOutlined />
                  文件上传
                </span>
              }
              key="upload"
            >
              <FileUpload onFileProcessed={handleFileProcessed} />
            </TabPane>

            <TabPane
              tab={
                <span>
                  <TableOutlined />
                  数据表
                </span>
              }
              key="tables"
            >
              <DataTable />
            </TabPane>

            <TabPane
              tab={
                <span>
                  <FileSearchOutlined />
                  SQL查询
                </span>
              }
              key="query"
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                <QueryEditor onQueryExecute={handleQueryExecute} />
                <QueryResult result={queryResult} />
              </div>
            </TabPane>

            <TabPane
              tab={
                <span>
                  <BarChartOutlined />
                  数据可视化
                </span>
              }
              key="charts"
            >
              <Charts />
            </TabPane>
          </Tabs>
        </Content>
      </Layout>

      {/* 底部信息 */}
      <Layout.Footer style={{ textAlign: 'center', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
        <Space split={<span>|</span>}>
          <Text type="secondary">
            基于 DuckDB-WASM 构建
          </Text>
          <Text type="secondary">
            纯前端数据处理
          </Text>
          <Text type="secondary">
            支持大规模CSV分析
          </Text>
        </Space>
      </Layout.Footer>
    </Layout>
  )
}

export default App