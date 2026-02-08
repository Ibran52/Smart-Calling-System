import { useState } from 'react'
import {
  Card,
  Row,
  Col,
  Statistic,
  Typography,
  Space,
  theme,
  DatePicker,
  Select,
  Button,
  Table,
  Tag,
  Progress,
  Segmented,
  Tooltip,
} from 'antd'
import {
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  DownloadOutlined,
  FilterOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  RiseOutlined,
  FallOutlined,
  UserOutlined,
  CalendarOutlined,
  FileTextOutlined,
  ThunderboltOutlined,
  StarOutlined,
} from '@ant-design/icons'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { useThemeStore } from '../store/themeStore'
import MainLayout from '../components/Layout/MainLayout'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

export default function AnalyticsPage() {
  const { mode } = useThemeStore()
  const { token } = theme.useToken()
  const [chartType, setChartType] = useState<'line' | 'bar' | 'area'>('area')
  const [timeRange, setTimeRange] = useState('7d')
  const [viewType, setViewType] = useState<'overview' | 'detailed'>('overview')

  // State for analytics data - to be populated from API
  const [callTrendsData, setCallTrendsData] = useState<any[]>([])
  const [callDistributionData, setCallDistributionData] = useState<any[]>([])
  const [performanceData, setPerformanceData] = useState<any[]>([])
  const [topPerformersData, setTopPerformersData] = useState<any[]>([])
  const [recentCallsData, setRecentCallsData] = useState<any[]>([])

  // TODO: Fetch real data from backend API
  // useEffect(() => {
  //   const fetchAnalyticsData = async () => {
  //     try {
  //       const response = await fetch('/api/analytics')
  //       const data = await response.json()
  //       setCallTrendsData(data.callTrends)
  //       setCallDistributionData(data.callDistribution)
  //       setPerformanceData(data.performance)
  //       setTopPerformersData(data.topPerformers)
  //       setRecentCallsData(data.recentCalls)
  //     } catch (error) {
  //       console.error('Error fetching analytics:', error)
  //     }
  //   }
  //   fetchAnalyticsData()
  // }, [timeRange])

  const handleExport = (format: 'csv' | 'pdf' | 'excel') => {
    console.log(`Exporting as ${format}...`)
    // Implement export logic here
  }

  const statsCards = [
    {
      title: 'Total Calls Today',
      value: 0, // Will be populated from API
      icon: <PhoneOutlined />,
      change: 'N/A',
      trend: 'up',
      color: token.colorPrimary,
      bgGradient:
        mode === 'dark'
          ? 'linear-gradient(135deg, rgba(138, 180, 248, 0.15), rgba(138, 180, 248, 0.05))'
          : 'linear-gradient(135deg, rgba(26, 115, 232, 0.1), rgba(26, 115, 232, 0.02))',
    },
    {
      title: 'Success Rate',
      value: '0%', // Will be populated from API
      icon: <CheckCircleOutlined />,
      change: 'N/A',
      trend: 'up',
      color: token.colorSuccess,
      bgGradient:
        mode === 'dark'
          ? 'linear-gradient(135deg, rgba(129, 201, 149, 0.15), rgba(129, 201, 149, 0.05))'
          : 'linear-gradient(135deg, rgba(30, 142, 62, 0.1), rgba(30, 142, 62, 0.02))',
    },
    {
      title: 'Avg Duration',
      value: '0:00', // Will be populated from API
      icon: <ClockCircleOutlined />,
      change: 'N/A',
      trend: 'down',
      color: token.colorWarning,
      bgGradient:
        mode === 'dark'
          ? 'linear-gradient(135deg, rgba(253, 214, 99, 0.15), rgba(253, 214, 99, 0.05))'
          : 'linear-gradient(135deg, rgba(249, 171, 0, 0.1), rgba(249, 171, 0, 0.02))',
    },
    {
      title: 'Conversion Rate',
      value: '0%', // Will be populated from API
      icon: <TrophyOutlined />,
      change: 'N/A',
      trend: 'up',
      color: '#9254de',
      bgGradient:
        mode === 'dark'
          ? 'linear-gradient(135deg, rgba(146, 84, 222, 0.15), rgba(146, 84, 222, 0.05))'
          : 'linear-gradient(135deg, rgba(146, 84, 222, 0.1), rgba(146, 84, 222, 0.02))',
    },
  ]

  const columns = [
    {
      title: '#',
      key: 'index',
      width: 60,
      render: (_: any, __: any, index: number) => (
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
          {index + 1}
        </div>
      ),
    },
    {
      title: 'Lead',
      dataIndex: 'lead',
      key: 'lead',
      render: (text: string) => (
        <Space>
          <UserOutlined style={{ color: token.colorTextSecondary }} />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => (
        <Text style={{ fontFamily: 'monospace', fontSize: '13px' }}>{phone}</Text>
      ),
    },
    {
      title: 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration: string) => (
        <Tag icon={<ClockCircleOutlined />} color="blue">
          {duration}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const configs: Record<string, { color: string; text: string }> = {
          excellent: { color: 'success', text: 'Excellent' },
          good: { color: 'processing', text: 'Good' },
          average: { color: 'warning', text: 'Average' },
          poor: { color: 'error', text: 'Poor' },
        }
        const config = configs[status] || configs.average
        return <Tag color={config.color}>{config.text}</Tag>
      },
    },
    {
      title: 'Agent',
      dataIndex: 'agent',
      key: 'agent',
    },
    {
      title: 'Time',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (time: string) => (
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {time}
        </Text>
      ),
    },
  ]

  return (
    <MainLayout>
      <div>
        {/* Header Section */}
        <div
          style={{
            marginBottom: '32px',
            padding: '24px',
            borderRadius: '16px',
            background:
              mode === 'dark'
                ? 'linear-gradient(135deg, rgba(26, 115, 232, 0.15), rgba(26, 115, 232, 0.05))'
                : 'linear-gradient(135deg, rgba(26, 115, 232, 0.1), rgba(26, 115, 232, 0.02))',
            border: `1px solid ${mode === 'dark' ? 'rgba(138, 180, 248, 0.2)' : 'rgba(26, 115, 232, 0.15)'}`,
          }}
        >
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Space direction="vertical" size={4}>
                <Space>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: `0 4px 16px ${token.colorPrimary}40`,
                    }}
                  >
                    <BarChartOutlined style={{ fontSize: '24px', color: '#fff' }} />
                  </div>
                  <div>
                    <Title level={3} style={{ margin: 0, marginBottom: '4px' }}>
                      Analytics & Reports
                    </Title>
                    <Text type="secondary">Track performance and generate insights</Text>
                  </div>
                </Space>
              </Space>
            </Col>
            <Col xs={24} md={12} style={{ textAlign: 'right' }}>
              <Space wrap>
                <RangePicker
                  style={{ borderRadius: '8px' }}
                  defaultValue={[dayjs().subtract(7, 'day'), dayjs()]}
                />
                <Select
                  defaultValue="all"
                  style={{ width: 140, borderRadius: '8px' }}
                  options={[
                    { label: 'All Agents', value: 'all' },
                    { label: 'John Doe', value: 'john' },
                    { label: 'Jane Smith', value: 'jane' },
                  ]}
                />
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  style={{
                    borderRadius: '8px',
                    background: `linear-gradient(135deg, ${token.colorSuccess}, ${token.colorSuccessActive})`,
                    border: 'none',
                  }}
                  onClick={() => handleExport('csv')}
                >
                  Export
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        {/* Stats Cards */}
        <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
          {statsCards.map((stat, index) => (
            <Col xs={24} sm={12} lg={6} key={index}>
              <Card
                style={{
                  background: stat.bgGradient,
                  border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                  borderRadius: '16px',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                }}
                bodyStyle={{ padding: '24px' }}
                className="stat-card"
              >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Text type="secondary" style={{ fontSize: '14px', fontWeight: 500 }}>
                      {stat.title}
                    </Text>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        background: `linear-gradient(135deg, ${stat.color}, ${stat.color}dd)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        color: '#fff',
                        boxShadow: `0 4px 16px ${stat.color}40`,
                      }}
                    >
                      {stat.icon}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '32px', fontWeight: 700, color: stat.color, lineHeight: 1 }}>
                      {stat.value}
                    </div>
                    <Space size={4} style={{ marginTop: '8px' }}>
                      {stat.trend === 'up' ? (
                        <RiseOutlined style={{ color: token.colorSuccess, fontSize: '14px' }} />
                      ) : (
                        <FallOutlined style={{ color: token.colorError, fontSize: '14px' }} />
                      )}
                      <Text
                        style={{
                          color: stat.trend === 'up' ? token.colorSuccess : token.colorError,
                          fontSize: '13px',
                          fontWeight: 600,
                        }}
                      >
                        {stat.change}
                      </Text>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        vs last period
                      </Text>
                    </Space>
                  </div>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>

        {/* View Toggle */}
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <Segmented
            size="large"
            value={viewType}
            onChange={(value) => setViewType(value as any)}
            options={[
              {
                label: (
                  <Space>
                    <BarChartOutlined />
                    Overview
                  </Space>
                ),
                value: 'overview',
              },
              {
                label: (
                  <Space>
                    <FileTextOutlined />
                    Detailed
                  </Space>
                ),
                value: 'detailed',
              },
            ]}
            style={{
              padding: '4px',
              background: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
              borderRadius: '12px',
            }}
          />
        </div>

        {/* Charts Section */}
        <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
          {/* Call Trends Chart */}
          <Col xs={24} lg={16}>
            <Card
              title={
                <Space>
                  <LineChartOutlined style={{ color: token.colorPrimary }} />
                  <Text strong>Call Trends</Text>
                </Space>
              }
              extra={
                <Segmented
                  value={chartType}
                  onChange={(value) => setChartType(value as any)}
                  options={[
                    { label: 'Area', value: 'area', icon: <LineChartOutlined /> },
                    { label: 'Line', value: 'line', icon: <LineChartOutlined /> },
                    { label: 'Bar', value: 'bar', icon: <BarChartOutlined /> },
                  ]}
                />
              }
              style={{
                borderRadius: '16px',
                border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                background:
                  mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
              }}
            >
              <ResponsiveContainer width="100%" height={350}>
                {chartType === 'area' ? (
                  <AreaChart data={callTrendsData}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={token.colorPrimary} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={token.colorPrimary} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={token.colorSuccess} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={token.colorSuccess} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="date" stroke={token.colorTextSecondary} />
                    <YAxis stroke={token.colorTextSecondary} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: mode === 'dark' ? '#1f1f1f' : '#fff',
                        border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke={token.colorPrimary}
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorTotal)"
                      name="Total Calls"
                    />
                    <Area
                      type="monotone"
                      dataKey="successful"
                      stroke={token.colorSuccess}
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorSuccess)"
                      name="Successful"
                    />
                  </AreaChart>
                ) : chartType === 'line' ? (
                  <LineChart data={callTrendsData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="date" stroke={token.colorTextSecondary} />
                    <YAxis stroke={token.colorTextSecondary} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: mode === 'dark' ? '#1f1f1f' : '#fff',
                        border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="total"
                      stroke={token.colorPrimary}
                      strokeWidth={3}
                      name="Total Calls"
                    />
                    <Line
                      type="monotone"
                      dataKey="successful"
                      stroke={token.colorSuccess}
                      strokeWidth={3}
                      name="Successful"
                    />
                    <Line
                      type="monotone"
                      dataKey="failed"
                      stroke={token.colorError}
                      strokeWidth={3}
                      name="Failed"
                    />
                  </LineChart>
                ) : (
                  <BarChart data={callTrendsData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="date" stroke={token.colorTextSecondary} />
                    <YAxis stroke={token.colorTextSecondary} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: mode === 'dark' ? '#1f1f1f' : '#fff',
                        border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="total" fill={token.colorPrimary} radius={[8, 8, 0, 0]} name="Total Calls" />
                    <Bar dataKey="successful" fill={token.colorSuccess} radius={[8, 8, 0, 0]} name="Successful" />
                    <Bar dataKey="failed" fill={token.colorError} radius={[8, 8, 0, 0]} name="Failed" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </Card>
          </Col>

          {/* Call Distribution Pie Chart */}
          <Col xs={24} lg={8}>
            <Card
              title={
                <Space>
                  <PieChartOutlined style={{ color: token.colorSuccess }} />
                  <Text strong>Call Quality Distribution</Text>
                </Space>
              }
              style={{
                borderRadius: '16px',
                border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                background:
                  mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
              }}
            >
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={callDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {callDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: mode === 'dark' ? '#1f1f1f' : '#fff',
                      border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <Space direction="vertical" size="small" style={{ width: '100%', marginTop: '16px' }}>
                {callDistributionData.map((item) => (
                  <div
                    key={item.name}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                    }}
                  >
                    <Space>
                      <div
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '3px',
                          background: item.color,
                        }}
                      />
                      <Text>{item.name}</Text>
                    </Space>
                    <Text strong>{item.value}</Text>
                  </div>
                ))}
              </Space>
            </Card>
          </Col>
        </Row>

        {/* Performance by Hour & Top Performers */}
        <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
          {/* Performance by Hour */}
          <Col xs={24} lg={14}>
            <Card
              title={
                <Space>
                  <ThunderboltOutlined style={{ color: token.colorWarning }} />
                  <Text strong>Performance by Hour</Text>
                </Space>
              }
              style={{
                borderRadius: '16px',
                border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                background:
                  mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
              }}
            >
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="hour" stroke={token.colorTextSecondary} />
                  <YAxis yAxisId="left" stroke={token.colorTextSecondary} />
                  <YAxis yAxisId="right" orientation="right" stroke={token.colorTextSecondary} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: mode === 'dark' ? '#1f1f1f' : '#fff',
                      border: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="calls" fill={token.colorPrimary} radius={[8, 8, 0, 0]} name="Calls" />
                  <Bar
                    yAxisId="right"
                    dataKey="avgDuration"
                    fill={token.colorWarning}
                    radius={[8, 8, 0, 0]}
                    name="Avg Duration (min)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          {/* Top Performers */}
          <Col xs={24} lg={10}>
            <Card
              title={
                <Space>
                  <StarOutlined style={{ color: '#faad14' }} />
                  <Text strong>Top Performers</Text>
                </Space>
              }
              style={{
                borderRadius: '16px',
                border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                background:
                  mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
              }}
            >
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                {topPerformersData.map((performer, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      background:
                        mode === 'dark'
                          ? 'linear-gradient(135deg, rgba(138, 180, 248, 0.08), rgba(138, 180, 248, 0.02))'
                          : 'linear-gradient(135deg, rgba(26, 115, 232, 0.05), rgba(26, 115, 232, 0.01))',
                      border: `1px solid ${mode === 'dark' ? 'rgba(138, 180, 248, 0.15)' : 'rgba(26, 115, 232, 0.1)'}`,
                      transition: 'all 0.3s ease',
                    }}
                    className="performer-card"
                  >
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Space>
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            background:
                              index === 0
                                ? 'linear-gradient(135deg, #ffd700, #ffed4e)'
                                : index === 1
                                ? 'linear-gradient(135deg, #c0c0c0, #e8e8e8)'
                                : index === 2
                                ? 'linear-gradient(135deg, #cd7f32, #e59866)'
                                : `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            color: '#fff',
                            fontSize: '16px',
                          }}
                        >
                          {index + 1}
                        </div>
                        <div>
                          <Text strong style={{ display: 'block' }}>
                            {performer.name}
                          </Text>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            {performer.calls} calls • ${performer.revenue.toLocaleString()} revenue
                          </Text>
                        </div>
                      </Space>
                      <Tooltip title={`${performer.success}/${performer.calls} successful calls`}>
                        <Progress
                          type="circle"
                          percent={performer.rate}
                          width={50}
                          strokeColor={{
                            '0%': token.colorSuccess,
                            '100%': token.colorSuccessActive,
                          }}
                        />
                      </Tooltip>
                    </Space>
                  </div>
                ))}
              </Space>
            </Card>
          </Col>
        </Row>

        {/* Recent Calls Table */}
        <Card
          title={
            <Space>
              <CalendarOutlined style={{ color: token.colorPrimary }} />
              <Text strong>Recent Calls</Text>
            </Space>
          }
          extra={
            <Button type="text" icon={<FilterOutlined />}>
              Filters
            </Button>
          }
          style={{
            borderRadius: '16px',
            border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
            background:
              mode === 'dark'
                ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
          }}
        >
          <Table
            dataSource={recentCallsData}
            columns={columns}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} calls`,
            }}
            scroll={{ x: 1000 }}
          />
        </Card>

        {/* Animations */}
        <style>{`
          .stat-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 24px ${mode === 'dark' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.1)'};
          }

          .stat-card {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }

          .performer-card:hover {
            transform: translateX(4px);
            box-shadow: 0 8px 16px ${mode === 'dark' ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.08)'};
          }

          .performer-card {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
        `}</style>
      </div>
    </MainLayout>
  )
}
