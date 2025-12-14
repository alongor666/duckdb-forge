/**
 * 文件上传组件 - 支持拖拽和批量上传
 */

import React, { useCallback } from 'react'
import { Upload, Button, Progress, List, Typography, Space, Alert } from 'antd'
import { InboxOutlined, DeleteOutlined } from '@ant-design/icons'
import { useDropzone } from 'react-dropzone'
import { useDuckDB } from '@/hooks/useDuckDB'
import { csvProcessor } from '@/lib/csv-processor'
import { UploadedFile } from '@/types'

const { Dragger } = Upload
const { Title, Text } = Typography

interface FileUploadProps {
  onFileProcessed?: (result: any) => void
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileProcessed }) => {
  const {
    uploadedFiles,
    addFiles,
    updateFileStatus,
    clearFiles,
    executeQuery,
    refreshTables
  } = useDuckDB()

  // 处理文件上传
  const handleFileUpload = useCallback(async (files: File[]) => {
    // 添加到文件列表
    addFiles(files)

    // 逐个处理文件
    for (const file of files) {
      try {
        // 验证文件
        const validation = csvProcessor.validateFile(file)
        if (!validation.valid) {
          updateFileStatus(file.name, 'error', validation.error)
          continue
        }

        // 预览文件
        updateFileStatus(file.name, 'uploading')

        const preview = await csvProcessor.previewCSV(file)

        if (!preview.success) {
          updateFileStatus(file.name, 'error', preview.error)
          continue
        }

        // 创建表并导入数据
        await executeQuery(`
          CREATE TABLE ${preview.tableName} AS
          SELECT * FROM read_csv_auto(
            '${file.name}',
            header=true,
            auto_detect=true
          )
        `)

        updateFileStatus(file.name, 'success')
        onFileProcessed?.(preview)

        // 刷新表列表
        await refreshTables()

      } catch (error) {
        updateFileStatus(file.name, 'error', error instanceof Error ? error.message : '处理失败')
      }
    }
  }, [addFiles, updateFileStatus, executeQuery, refreshTables, onFileProcessed])

  // 拖拽上传配置
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleFileUpload,
    accept: {
      'text/csv': ['.csv'],
      'application/csv': ['.csv']
    },
    maxSize: 2 * 1024 * 1024, // 2MB
    maxFiles: 100, // 最多100个文件
    multiple: true
  })

  // 文件状态显示
  const getStatusColor = (status: UploadedFile['status']) => {
    switch (status) {
      case 'success': return '#52c41a'
      case 'error': return '#ff4d4f'
      case 'uploading': return '#1890ff'
      default: return '#d9d9d9'
    }
  }

  const getStatusText = (status: UploadedFile['status']) => {
    switch (status) {
      case 'success': return '✅ 成功'
      case 'error': return '❌ 失败'
      case 'uploading': return '📤 上传中'
      default: return '⏳ 等待'
    }
  }

  return (
    <div className="file-upload">
      {/* 拖拽上传区域 */}
      <div {...getRootProps()}>
        <input {...getInputProps()} />
        <Dragger
          showUploadList={false}
          multiple
          accept=".csv"
          disabled={isDragActive}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">
            {isDragActive ? '释放以上传文件' : '点击或拖拽 CSV 文件到此区域上传'}
          </p>
          <p className="ant-upload-hint">
            支持单个或批量上传，最多 100 个文件，每个文件不超过 2MB
          </p>
        </Dragger>
      </div>

      {/* 使用提示 */}
      <Alert
        message="使用说明"
        description={
          <div>
            <p>• 支持 CSV 格式文件，自动检测表头和数据类型</p>
            <p>• 文件名中的数字和特殊字符会自动转换为下划线</p>
            <p>• 大文件会被分批处理以避免内存溢出</p>
            <p>• 上传后可以在数据表页面查看和分析数据</p>
          </div>
        }
        type="info"
        showIcon
        style={{ marginTop: 16 }}
      />

      {/* 上传文件列表 */}
      {uploadedFiles.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Title level={5}>上传文件 ({uploadedFiles.length})</Title>
            <Button
              type="text"
              icon={<DeleteOutlined />}
              onClick={clearFiles}
              size="small"
            >
              清空列表
            </Button>
          </div>

          <List
            dataSource={uploadedFiles}
            renderItem={(file) => (
              <List.Item
                key={file.id}
                actions={[
                  <Text type="secondary">
                    {(file.size / 1024).toFixed(1)} KB
                  </Text>
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <Text>{file.name}</Text>
                      <Text style={{ color: getStatusColor(file.status) }}>
                        {getStatusText(file.status)}
                      </Text>
                    </Space>
                  }
                  description={
                    file.error && (
                      <Text type="danger" style={{ fontSize: '12px' }}>
                        {file.error}
                      </Text>
                    )
                  }
                />
                {file.status === 'uploading' && <Progress size="small" />}
              </List.Item>
            )}
          />
        </div>
      )}
    </div>
  )
}