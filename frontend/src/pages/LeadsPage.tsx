import { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Modal,
  Form,
  message,
  Dropdown,
  Tooltip,
  Row,
  Col,
  Statistic,
  Upload,
  Drawer,
  Badge,
  Popconfirm,
  Typography,
  theme,
  DatePicker,
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  UploadOutlined,
  EditOutlined,
  DeleteOutlined,
  PhoneOutlined,
  MailOutlined,
  UserOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  MoreOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  StarOutlined,
  StarFilled,
  HomeOutlined,
  EnvironmentOutlined,
  TagsOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import MainLayout from '../components/Layout/MainLayout'
import { useThemeStore } from '../store/themeStore'
import apiClient from '../services/api'
import { ENDPOINTS } from '../config/api'
import dayjs from 'dayjs'

const { Title, Text, Paragraph } = Typography
const { Search } = Input
const { Option } = Select
const { RangePicker } = DatePicker

interface Lead {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string
  company?: string
  position?: string
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
  priority?: 'low' | 'medium' | 'high'
  source?: string
  address?: string
  city?: string
  country?: string
  notes?: string
  createdAt: string
  updatedAt: string
  lastContactedAt?: string
}

export default function LeadsPage() {
  const { mode } = useThemeStore()
  const { token } = theme.useToken()
  const queryClient = useQueryClient()

  // State management
  const [searchText, setSearchText] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [form] = Form.useForm()

  // Fetch leads from API
  const { data: leadsResponse, isLoading } = useQuery({
    queryKey: ['leads', searchText, filterStatus, filterPriority],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (searchText) params.append('search', searchText)
      if (filterStatus !== 'all') params.append('status', filterStatus)
      if (filterPriority !== 'all') params.append('priority', filterPriority)
      
      const response = await apiClient.get(`${ENDPOINTS.LEADS}?${params}`)
      return response.data
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  const leads = leadsResponse?.leads || []
  const total = leadsResponse?.total || 0

  // Create/Update lead mutation
  const saveMutation = useMutation({
    mutationFn: async (values: any) => {
      if (editingLead) {
        return await apiClient.put(ENDPOINTS.LEAD_BY_ID(editingLead.id), values)
      } else {
        return await apiClient.post(ENDPOINTS.LEADS, values)
      }
    },
    onSuccess: () => {
      message.success(editingLead ? 'Lead updated successfully' : 'Lead created successfully')
      setIsModalVisible(false)
      form.resetFields()
      setEditingLead(null)
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || 'Failed to save lead')
    },
  })

  // Delete lead mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiClient.delete(ENDPOINTS.LEAD_BY_ID(id))
    },
    onSuccess: () => {
      message.success('Lead deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || 'Failed to delete lead')
    },
  })

  // Bulk delete mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: React.Key[]) => {
      return await apiClient.post(ENDPOINTS.LEADS_BULK_DELETE, { ids })
    },
    onSuccess: () => {
      message.success(`${selectedRowKeys.length} leads deleted successfully`)
      setSelectedRowKeys([])
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || 'Failed to delete leads')
    },
  })

  // Handle add/edit lead
  const handleSaveLead = (values: any) => {
    saveMutation.mutate(values)
  }

  // Handle delete lead
  const handleDeleteLead = (id: number) => {
    deleteMutation.mutate(id)
  }

  // Handle bulk delete
  const handleBulkDelete = () => {
    bulkDeleteMutation.mutate(selectedRowKeys)
  }

  // Handle export
  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    try {
      const response = await apiClient.get(`${ENDPOINTS.LEADS_EXPORT}?format=${format}`, {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `leads_export.${format === 'excel' ? 'xlsx' : format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      message.success(`Leads exported successfully as ${format.toUpperCase()}`)
    } catch (error: any) {
      message.error(error.response?.data?.detail || 'Failed to export leads')
    }
  }

  // Handle import
  const handleImport = async (file: any) => {
    const isValidType = file.type === 'text/csv' || 
                        file.type === 'application/vnd.ms-excel' ||
                        file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    
    if (!isValidType) {
      message.error('You can only upload CSV or Excel files!')
      return false
    }

    try {
      const formData = new FormData()
      formData.append('file', file)
      
      await apiClient.post(ENDPOINTS.LEADS_UPLOAD, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      message.success(`${file.name} uploaded and processed successfully`)
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    } catch (error: any) {
      message.error(error.response?.data?.detail || 'Failed to import leads')
    }
    
    return false
  }

  // Status badge configuration
  const getStatusConfig = (status: string) => {
    const configs: Record<string, { color: string; icon: React.ReactNode; text: string }> = {
      new: { color: 'blue', icon: <ThunderboltOutlined />, text: 'New' },
      contacted: { color: 'cyan', icon: <PhoneOutlined />, text: 'Contacted' },
      qualified: { color: 'orange', icon: <CheckCircleOutlined />, text: 'Qualified' },
      converted: { color: 'green', icon: <CheckCircleOutlined />, text: 'Converted' },
      lost: { color: 'red', icon: <CloseCircleOutlined />, text: 'Lost' },
    }
    return configs[status] || configs.new
  }

  // Priority badge configuration
  const getPriorityConfig = (priority?: string) => {
    const configs: Record<string, { color: string; icon: React.ReactNode }> = {
      low: { color: 'default', icon: <StarOutlined /> },
      medium: { color: 'warning', icon: <StarFilled /> },
      high: { color: 'error', icon: <StarFilled /> },
    }
    return priority ? configs[priority] : configs.low
  }

  // Table columns
  const columns: ColumnsType<Lead> = [
    {
      title: '#',
      dataIndex: 'id',
      key: 'id',
      width: 60,
      fixed: 'left',
      render: (id: number) => (
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 600,
            fontSize: '12px',
          }}
        >
          {id}
        </div>
      ),
    },
    {
      title: 'Name',
      key: 'name',
      fixed: 'left',
      width: 200,
      render: (_, record) => (
        <Space>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: `linear-gradient(135deg, ${token.colorPrimary}30, ${token.colorPrimary}10)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: token.colorPrimary,
              fontSize: '16px',
              fontWeight: 600,
            }}
          >
            {record.firstName?.[0]}{record.lastName?.[0]}
          </div>
          <div>
            <Text strong style={{ display: 'block' }}>
              {record.firstName} {record.lastName}
            </Text>
            {record.position && (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.position}
              </Text>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: 'Contact',
      key: 'contact',
      width: 220,
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          <Space size={4}>
            <PhoneOutlined style={{ color: token.colorTextSecondary, fontSize: '12px' }} />
            <Text style={{ fontSize: '13px' }}>{record.phone}</Text>
          </Space>
          <Space size={4}>
            <MailOutlined style={{ color: token.colorTextSecondary, fontSize: '12px' }} />
            <Text style={{ fontSize: '13px' }}>{record.email}</Text>
          </Space>
        </Space>
      ),
    },
    {
      title: 'Company',
      dataIndex: 'company',
      key: 'company',
      width: 150,
      render: (company: string) => company || <Text type="secondary">-</Text>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      filters: [
        { text: 'New', value: 'new' },
        { text: 'Contacted', value: 'contacted' },
        { text: 'Qualified', value: 'qualified' },
        { text: 'Converted', value: 'converted' },
        { text: 'Lost', value: 'lost' },
      ],
      render: (status: string) => {
        const config = getStatusConfig(status)
        return (
          <Tag icon={config.icon} color={config.color} style={{ borderRadius: '6px' }}>
            {config.text}
          </Tag>
        )
      },
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      filters: [
        { text: 'High', value: 'high' },
        { text: 'Medium', value: 'medium' },
        { text: 'Low', value: 'low' },
      ],
      render: (priority?: string) => {
        const config = getPriorityConfig(priority)
        return (
          <Tag icon={config.icon} color={config.color} style={{ borderRadius: '6px' }}>
            {priority ? priority.charAt(0).toUpperCase() + priority.slice(1) : 'Low'}
          </Tag>
        )
      },
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      width: 120,
      render: (source: string) => source || <Text type="secondary">-</Text>,
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      sorter: true,
      render: (date: string) => (
        <Text style={{ fontSize: '12px' }}>{dayjs(date).format('MMM D, YYYY')}</Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button
              type="text"
              icon={<UserOutlined />}
              onClick={() => {
                setSelectedLead(record)
                setIsDetailDrawerVisible(true)
              }}
              style={{ color: token.colorPrimary }}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => {
                setEditingLead(record)
                form.setFieldsValue(record)
                setIsModalVisible(true)
              }}
              style={{ color: token.colorWarning }}
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Popconfirm
              title="Are you sure you want to delete this lead?"
              onConfirm={() => handleDeleteLead(record.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ]

  // Filtered leads
  const filteredLeads = leads.filter((lead: Lead) => {
    const matchesSearch = searchText === '' || 
      lead.firstName.toLowerCase().includes(searchText.toLowerCase()) ||
      lead.lastName.toLowerCase().includes(searchText.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchText.toLowerCase()) ||
      lead.phone.includes(searchText) ||
      (lead.company && lead.company.toLowerCase().includes(searchText.toLowerCase()))
    
    const matchesStatus = filterStatus === 'all' || lead.status === filterStatus
    const matchesPriority = filterPriority === 'all' || lead.priority === filterPriority

    return matchesSearch && matchesStatus && matchesPriority
  })

  // Stats
  const stats = {
    total: leads.length,
    new: leads.filter((l: Lead) => l.status === 'new').length,
    converted: leads.filter((l: Lead) => l.status === 'converted').length,
    qualified: leads.filter((l: Lead) => l.status === 'qualified').length,
  }

  return (
    <MainLayout>
      <div>
        {/* Stats Row */}
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={12} sm={6}>
            <Card
              style={{
                borderRadius: '16px',
                background: mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(138, 180, 248, 0.1), rgba(138, 180, 248, 0.05))'
                  : 'linear-gradient(135deg, rgba(26, 115, 232, 0.08), rgba(26, 115, 232, 0.02))',
                border: `1px solid ${mode === 'dark' ? 'rgba(138, 180, 248, 0.2)' : 'rgba(26, 115, 232, 0.15)'}`,
              }}
              bodyStyle={{ padding: '20px' }}
            >
              <Statistic
                title={<Text type="secondary">Total Leads</Text>}
                value={stats.total}
                prefix={<TeamOutlined style={{ color: token.colorPrimary }} />}
                valueStyle={{ color: token.colorPrimary, fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card
              style={{
                borderRadius: '16px',
                background: mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(253, 214, 99, 0.1), rgba(253, 214, 99, 0.05))'
                  : 'linear-gradient(135deg, rgba(249, 171, 0, 0.08), rgba(249, 171, 0, 0.02))',
                border: `1px solid ${mode === 'dark' ? 'rgba(253, 214, 99, 0.2)' : 'rgba(249, 171, 0, 0.15)'}`,
              }}
              bodyStyle={{ padding: '20px' }}
            >
              <Statistic
                title={<Text type="secondary">New Leads</Text>}
                value={stats.new}
                prefix={<ThunderboltOutlined style={{ color: token.colorWarning }} />}
                valueStyle={{ color: token.colorWarning, fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card
              style={{
                borderRadius: '16px',
                background: mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(129, 201, 149, 0.1), rgba(129, 201, 149, 0.05))'
                  : 'linear-gradient(135deg, rgba(30, 142, 62, 0.08), rgba(30, 142, 62, 0.02))',
                border: `1px solid ${mode === 'dark' ? 'rgba(129, 201, 149, 0.2)' : 'rgba(30, 142, 62, 0.15)'}`,
              }}
              bodyStyle={{ padding: '20px' }}
            >
              <Statistic
                title={<Text type="secondary">Converted</Text>}
                value={stats.converted}
                prefix={<CheckCircleOutlined style={{ color: token.colorSuccess }} />}
                valueStyle={{ color: token.colorSuccess, fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card
              style={{
                borderRadius: '16px',
                background: mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(250, 173, 20, 0.1), rgba(250, 173, 20, 0.05))'
                  : 'linear-gradient(135deg, rgba(250, 140, 22, 0.08), rgba(250, 140, 22, 0.02))',
                border: `1px solid ${mode === 'dark' ? 'rgba(250, 173, 20, 0.2)' : 'rgba(250, 140, 22, 0.15)'}`,
              }}
              bodyStyle={{ padding: '20px' }}
            >
              <Statistic
                title={<Text type="secondary">Qualified</Text>}
                value={stats.qualified}
                prefix={<StarFilled style={{ color: '#faad14' }} />}
                valueStyle={{ color: '#faad14', fontWeight: 700 }}
              />
            </Card>
          </Col>
        </Row>

        {/* Main Content Card */}
        <Card
          style={{
            borderRadius: '16px',
            border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
            background: mode === 'dark'
              ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
          }}
        >
          {/* Header Actions */}
          <div style={{ marginBottom: '24px' }}>
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} md={12}>
                <Search
                  placeholder="Search leads by name, email, phone, or company..."
                  allowClear
                  size="large"
                  prefix={<SearchOutlined style={{ color: token.colorTextSecondary }} />}
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ borderRadius: '12px' }}
                />
              </Col>
              <Col xs={24} md={12}>
                <Space wrap style={{ width: '100%', justifyContent: 'flex-end' }}>
                  <Select
                    value={filterStatus}
                    onChange={setFilterStatus}
                    style={{ width: 140, borderRadius: '12px' }}
                    size="large"
                  >
                    <Option value="all">All Status</Option>
                    <Option value="new">New</Option>
                    <Option value="contacted">Contacted</Option>
                    <Option value="qualified">Qualified</Option>
                    <Option value="converted">Converted</Option>
                    <Option value="lost">Lost</Option>
                  </Select>

                  <Select
                    value={filterPriority}
                    onChange={setFilterPriority}
                    style={{ width: 140, borderRadius: '12px' }}
                    size="large"
                  >
                    <Option value="all">All Priority</Option>
                    <Option value="high">High</Option>
                    <Option value="medium">Medium</Option>
                    <Option value="low">Low</Option>
                  </Select>

                  <Dropdown
                    menu={{
                      items: [
                        { key: 'csv', icon: <FileTextOutlined />, label: 'Export as CSV', onClick: () => handleExport('csv') },
                        { key: 'excel', icon: <FileExcelOutlined />, label: 'Export as Excel', onClick: () => handleExport('excel') },
                        { key: 'pdf', icon: <FilePdfOutlined />, label: 'Export as PDF', onClick: () => handleExport('pdf') },
                      ],
                    }}
                  >
                    <Button icon={<DownloadOutlined />} size="large" style={{ borderRadius: '12px' }}>
                      Export
                    </Button>
                  </Dropdown>

                  <Upload
                    accept=".csv,.xlsx,.xls"
                    beforeUpload={handleImport}
                    showUploadList={false}
                  >
                    <Button icon={<UploadOutlined />} size="large" style={{ borderRadius: '12px' }}>
                      Import
                    </Button>
                  </Upload>

                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {
                      setEditingLead(null)
                      form.resetFields()
                      setIsModalVisible(true)
                    }}
                    size="large"
                    style={{
                      borderRadius: '12px',
                      background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
                      border: 'none',
                      boxShadow: `0 4px 16px ${token.colorPrimary}40`,
                      fontWeight: 600,
                    }}
                  >
                    Add Lead
                  </Button>
                </Space>
              </Col>
            </Row>

            {/* Bulk Actions */}
            {selectedRowKeys.length > 0 && (
              <div
                style={{
                  marginTop: '16px',
                  padding: '16px',
                  borderRadius: '12px',
                  background: mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(26, 115, 232, 0.15), rgba(26, 115, 232, 0.05))'
                    : 'linear-gradient(135deg, rgba(26, 115, 232, 0.08), rgba(26, 115, 232, 0.02))',
                  border: `1px solid ${mode === 'dark' ? 'rgba(26, 115, 232, 0.3)' : 'rgba(26, 115, 232, 0.15)'}`,
                }}
              >
                <Space>
                  <Text strong style={{ color: token.colorPrimary }}>
                    {selectedRowKeys.length} lead(s) selected
                  </Text>
                  <Popconfirm
                    title={`Delete ${selectedRowKeys.length} lead(s)?`}
                    onConfirm={handleBulkDelete}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Button danger icon={<DeleteOutlined />} style={{ borderRadius: '8px' }}>
                      Delete Selected
                    </Button>
                  </Popconfirm>
                  <Button
                    icon={<CloseCircleOutlined />}
                    onClick={() => setSelectedRowKeys([])}
                    style={{ borderRadius: '8px' }}
                  >
                    Clear Selection
                  </Button>
                </Space>
              </div>
            )}
          </div>

          {/* Table */}
          <Table
            rowSelection={{
              selectedRowKeys,
              onChange: setSelectedRowKeys,
            }}
            columns={columns}
            dataSource={filteredLeads}
            rowKey="id"
            loading={isLoading}
            pagination={{
              current: 1,
              pageSize: 10,
              total: total,
              showSizeChanger: true,
              showTotal: (total: number) => `Total ${total} leads`,
            }}
            scroll={{ x: 1200 }}
            locale={{
              emptyText: (
                <div style={{ padding: '60px 20px', textAlign: 'center' }}>
                  <TeamOutlined style={{ fontSize: '64px', color: token.colorTextSecondary, marginBottom: '16px' }} />
                  <Title level={4} type="secondary">No Leads Found</Title>
                  <Paragraph type="secondary">
                    Start by adding your first lead or importing from a file
                  </Paragraph>
                  <Space>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => setIsModalVisible(true)}
                      style={{ borderRadius: '12px' }}
                    >
                      Add Lead
                    </Button>
                    <Upload accept=".csv,.xlsx,.xls" beforeUpload={handleImport} showUploadList={false}>
                      <Button icon={<UploadOutlined />} style={{ borderRadius: '12px' }}>
                        Import Leads
                      </Button>
                    </Upload>
                  </Space>
                </div>
              ),
            }}
          />
        </Card>

        {/* Add/Edit Modal */}
        <Modal
          title={
            <Space>
              {editingLead ? <EditOutlined /> : <PlusOutlined />}
              <Text strong>{editingLead ? 'Edit Lead' : 'Add New Lead'}</Text>
            </Space>
          }
          open={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false)
            form.resetFields()
            setEditingLead(null)
          }}
          footer={null}
          width={700}
          style={{ top: 20 }}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSaveLead}
            autoComplete="off"
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="First Name"
                  name="firstName"
                  rules={[{ required: true, message: 'Please enter first name' }]}
                >
                  <Input prefix={<UserOutlined />} placeholder="John" size="large" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Last Name"
                  name="lastName"
                  rules={[{ required: true, message: 'Please enter last name' }]}
                >
                  <Input prefix={<UserOutlined />} placeholder="Doe" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Email"
                  name="email"
                  rules={[
                    { required: true, message: 'Please enter email' },
                    { type: 'email', message: 'Please enter a valid email' },
                  ]}
                >
                  <Input prefix={<MailOutlined />} placeholder="john.doe@example.com" size="large" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Phone"
                  name="phone"
                  rules={[{ required: true, message: 'Please enter phone number' }]}
                >
                  <Input prefix={<PhoneOutlined />} placeholder="+1 (555) 123-4567" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="Company" name="company">
                  <Input prefix={<HomeOutlined />} placeholder="Acme Corp" size="large" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Position" name="position">
                  <Input prefix={<TagsOutlined />} placeholder="Sales Manager" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Status" name="status" initialValue="new">
                  <Select size="large">
                    <Option value="new">New</Option>
                    <Option value="contacted">Contacted</Option>
                    <Option value="qualified">Qualified</Option>
                    <Option value="converted">Converted</Option>
                    <Option value="lost">Lost</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Priority" name="priority" initialValue="low">
                  <Select size="large">
                    <Option value="low">Low</Option>
                    <Option value="medium">Medium</Option>
                    <Option value="high">High</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Source" name="source">
                  <Input placeholder="Website" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="Address" name="address">
              <Input prefix={<EnvironmentOutlined />} placeholder="123 Main St" size="large" />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="City" name="city">
                  <Input placeholder="New York" size="large" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Country" name="country">
                  <Input placeholder="USA" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="Notes" name="notes">
              <Input.TextArea rows={3} placeholder="Additional notes..." />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, marginTop: '24px' }}>
              <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button
                  onClick={() => {
                    setIsModalVisible(false)
                    form.resetFields()
                    setEditingLead(null)
                  }}
                  size="large"
                  style={{ borderRadius: '12px' }}
                >
                  Cancel
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={saveMutation.isPending}
                  size="large"
                  style={{
                    borderRadius: '12px',
                    background: `linear-gradient(135deg, ${token.colorSuccess}, ${token.colorSuccessActive})`,
                    border: 'none',
                    fontWeight: 600,
                  }}
                >
                  {editingLead ? 'Update Lead' : 'Create Lead'}
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>

        {/* Detail Drawer */}
        <Drawer
          title={
            <Space>
              <UserOutlined />
              <Text strong>Lead Details</Text>
            </Space>
          }
          placement="right"
          onClose={() => setIsDetailDrawerVisible(false)}
          open={isDetailDrawerVisible}
          width={480}
        >
          {selectedLead && (
            <div>
              <div
                style={{
                  padding: '24px',
                  borderRadius: '16px',
                  background: mode === 'dark'
                    ? `linear-gradient(135deg, ${token.colorPrimary}20, ${token.colorPrimary}10)`
                    : `linear-gradient(135deg, ${token.colorPrimary}15, ${token.colorPrimary}05)`,
                  marginBottom: '24px',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    margin: '0 auto 16px',
                    borderRadius: '20px',
                    background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: '32px',
                    fontWeight: 700,
                  }}
                >
                  {selectedLead.firstName?.[0]}{selectedLead.lastName?.[0]}
                </div>
                <Title level={4} style={{ marginBottom: '4px' }}>
                  {selectedLead.firstName} {selectedLead.lastName}
                </Title>
                {selectedLead.position && (
                  <Text type="secondary">{selectedLead.position}</Text>
                )}
              </div>

              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div>
                  <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>Status</Text>
                  <Tag icon={getStatusConfig(selectedLead.status).icon} color={getStatusConfig(selectedLead.status).color} style={{ borderRadius: '8px', padding: '6px 12px' }}>
                    {getStatusConfig(selectedLead.status).text}
                  </Tag>
                </div>

                <div>
                  <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>Contact Information</Text>
                  <Space direction="vertical" size="small" style={{ width: '100%' }}>
                    <Space>
                      <MailOutlined style={{ color: token.colorPrimary }} />
                      <Text>{selectedLead.email}</Text>
                    </Space>
                    <Space>
                      <PhoneOutlined style={{ color: token.colorPrimary }} />
                      <Text>{selectedLead.phone}</Text>
                    </Space>
                  </Space>
                </div>

                {selectedLead.company && (
                  <div>
                    <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>Company</Text>
                    <Text strong>{selectedLead.company}</Text>
                  </div>
                )}

                {selectedLead.address && (
                  <div>
                    <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>Address</Text>
                    <Text>{selectedLead.address}</Text>
                    {selectedLead.city && <Text>, {selectedLead.city}</Text>}
                    {selectedLead.country && <Text>, {selectedLead.country}</Text>}
                  </div>
                )}

                {selectedLead.notes && (
                  <div>
                    <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>Notes</Text>
                    <Paragraph>{selectedLead.notes}</Paragraph>
                  </div>
                )}

                <div>
                  <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>Created</Text>
                  <Text>{dayjs(selectedLead.createdAt).format('MMMM D, YYYY [at] h:mm A')}</Text>
                </div>
              </Space>
            </div>
          )}
        </Drawer>

        {/* Custom Styles */}
        <style>{`
          .ant-table-thead > tr > th {
            background: ${mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)'} !important;
            font-weight: 600;
            border-bottom: 2px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'} !important;
          }

          .ant-table-tbody > tr:hover > td {
            background: ${mode === 'dark' ? 'rgba(138, 180, 248, 0.08)' : 'rgba(26, 115, 232, 0.04)'} !important;
          }

          .ant-table-row {
            transition: all 0.3s ease;
          }
        `}</style>
      </div>
    </MainLayout>
  )
}
