import { Card, Row, Col, Statistic, Typography, Space, theme, Button, Progress, Spin } from 'antd'
import {
  PhoneOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  TrophyOutlined,
  RiseOutlined,
  PlayCircleOutlined,
  BarChartOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../store/authStore'
import { useThemeStore } from '../store/themeStore'
import MainLayout from '../components/Layout/MainLayout'
import apiClient from '../services/api'
import { ENDPOINTS } from '../config/api'

const { Title, Text } = Typography

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { mode } = useThemeStore()
  const { token } = theme.useToken()
  const navigate = useNavigate()

  // Fetch dashboard stats from API
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const response = await apiClient.get(ENDPOINTS.DASHBOARD_STATS)
      return response.data
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  const stats = [
    {
      title: 'Total Calls',
      value: dashboardData?.total_calls || 0,
      icon: <PhoneOutlined />,
      color: token.colorPrimary,
      bgGradient: mode === 'dark' 
        ? 'linear-gradient(135deg, rgba(138, 180, 248, 0.1), rgba(138, 180, 248, 0.05))'
        : 'linear-gradient(135deg, rgba(26, 115, 232, 0.08), rgba(26, 115, 232, 0.02))',
    },
    {
      title: 'Completed',
      value: dashboardData?.completed_calls || 0,
      icon: <CheckCircleOutlined />,
      color: token.colorSuccess,
      bgGradient: mode === 'dark'
        ? 'linear-gradient(135deg, rgba(129, 201, 149, 0.1), rgba(129, 201, 149, 0.05))'
        : 'linear-gradient(135deg, rgba(30, 142, 62, 0.08), rgba(30, 142, 62, 0.02))',
    },
    {
      title: 'Pending',
      value: dashboardData?.pending_calls || 0,
      icon: <ClockCircleOutlined />,
      color: token.colorWarning,
      bgGradient: mode === 'dark'
        ? 'linear-gradient(135deg, rgba(253, 214, 99, 0.1), rgba(253, 214, 99, 0.05))'
        : 'linear-gradient(135deg, rgba(249, 171, 0, 0.08), rgba(249, 171, 0, 0.02))',
    },
    {
      title: 'Total Leads',
      value: dashboardData?.total_leads || 0,
      icon: <TeamOutlined />,
      color: token.colorInfo,
      bgGradient: mode === 'dark'
        ? 'linear-gradient(135deg, rgba(138, 180, 248, 0.1), rgba(138, 180, 248, 0.05))'
        : 'linear-gradient(135deg, rgba(26, 115, 232, 0.08), rgba(26, 115, 232, 0.02))',
    },
  ]

  if (isLoading) {
    return (
      <MainLayout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <Spin size="large" tip="Loading dashboard..." />
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div>
      {/* Stats Cards with Gradient */}
      <Row gutter={[24, 24]} style={{ marginBottom: '32px' }}>
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card
              style={{
                background: stat.bgGradient,
                border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                borderRadius: '16px',
                overflow: 'hidden',
                position: 'relative',
                transition: 'all 0.3s ease',
              }}
              bodyStyle={{ padding: '24px' }}
              className="stat-card"
            >
              <div style={{ position: 'relative', zIndex: 1 }}>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Text type="secondary" style={{ fontSize: '14px', fontWeight: 500 }}>
                      {stat.title}
                    </Text>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: `linear-gradient(135deg, ${stat.color}, ${stat.color}dd)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      color: '#fff',
                      boxShadow: `0 4px 12px ${stat.color}40`,
                    }}>
                      {stat.icon}
                    </div>
                  </div>
                  <Statistic
                    value={stat.value}
                    valueStyle={{ 
                      fontSize: '32px', 
                      fontWeight: 700,
                      color: stat.color,
                      lineHeight: 1,
                    }}
                  />
                </Space>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Main Content Grid */}
      <Row gutter={[24, 24]}>
        {/* Quick Actions Card */}
        <Col xs={24} lg={14}>
          <Card
            title={
              <Space>
                <PlayCircleOutlined style={{ color: token.colorPrimary }} />
                <Text strong>Quick Actions</Text>
              </Space>
            }
            style={{
              borderRadius: '16px',
              border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
              background: mode === 'dark'
                ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
            }}
          >
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              {/* Start Calling Action */}
              <div
                onClick={() => navigate('/calling')}
                style={{
                  padding: '24px',
                  borderRadius: '12px',
                  background: mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(26, 115, 232, 0.15), rgba(26, 115, 232, 0.05))'
                    : 'linear-gradient(135deg, rgba(26, 115, 232, 0.08), rgba(26, 115, 232, 0.02))',
                  border: `1px solid ${mode === 'dark' ? 'rgba(26, 115, 232, 0.3)' : 'rgba(26, 115, 232, 0.15)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                }}
                className="action-card"
              >
                <Space size="middle" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space>
                    <div style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '14px',
                      background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '28px',
                      color: '#fff',
                      boxShadow: `0 4px 16px ${token.colorPrimary}50`,
                    }}>
                      <PhoneOutlined />
                    </div>
                    <div>
                      <Title level={5} style={{ margin: 0, marginBottom: '4px' }}>
                        Start Calling Session
                      </Title>
                      <Text type="secondary" style={{ fontSize: '13px' }}>
                        Upload leads and begin your calling workflow
                      </Text>
                    </div>
                  </Space>
                  <Button type="primary" icon={<PlayCircleOutlined />} size="large">
                    Start
                  </Button>
                </Space>
              </div>

              {/* View Analytics Action */}
              <div
                onClick={() => navigate('/analytics')}
                style={{
                  padding: '24px',
                  borderRadius: '12px',
                  background: mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(129, 201, 149, 0.15), rgba(129, 201, 149, 0.05))'
                    : 'linear-gradient(135deg, rgba(30, 142, 62, 0.08), rgba(30, 142, 62, 0.02))',
                  border: `1px solid ${mode === 'dark' ? 'rgba(129, 201, 149, 0.3)' : 'rgba(30, 142, 62, 0.15)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                }}
                className="action-card"
              >
                <Space size="middle" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space>
                    <div style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '14px',
                      background: `linear-gradient(135deg, ${token.colorSuccess}, ${token.colorSuccessActive})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '28px',
                      color: '#fff',
                      boxShadow: `0 4px 16px ${token.colorSuccess}50`,
                    }}>
                      <BarChartOutlined />
                    </div>
                    <div>
                      <Title level={5} style={{ margin: 0, marginBottom: '4px' }}>
                        View Analytics
                      </Title>
                      <Text type="secondary" style={{ fontSize: '13px' }}>
                        Track performance and view detailed reports
                      </Text>
                    </div>
                  </Space>
                  <Button icon={<RiseOutlined />} size="large">
                    View
                  </Button>
                </Space>
              </div>

              {/* Manage Leads Action */}
              <div
                onClick={() => navigate('/leads')}
                style={{
                  padding: '24px',
                  borderRadius: '12px',
                  background: mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(253, 214, 99, 0.15), rgba(253, 214, 99, 0.05))'
                    : 'linear-gradient(135deg, rgba(249, 171, 0, 0.08), rgba(249, 171, 0, 0.02))',
                  border: `1px solid ${mode === 'dark' ? 'rgba(253, 214, 99, 0.3)' : 'rgba(249, 171, 0, 0.15)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                }}
                className="action-card"
              >
                <Space size="middle" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space>
                    <div style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '14px',
                      background: `linear-gradient(135deg, ${token.colorWarning}, ${token.colorWarningActive})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '28px',
                      color: '#fff',
                      boxShadow: `0 4px 16px ${token.colorWarning}50`,
                    }}>
                      <TeamOutlined />
                    </div>
                    <div>
                      <Title level={5} style={{ margin: 0, marginBottom: '4px' }}>
                        Manage Leads
                      </Title>
                      <Text type="secondary" style={{ fontSize: '13px' }}>
                        View and organize your contact database
                      </Text>
                    </div>
                  </Space>
                  <Button icon={<TeamOutlined />} size="large">
                    Manage
                  </Button>
                </Space>
              </div>
            </Space>
          </Card>
        </Col>

        {/* Performance Card */}
        <Col xs={24} lg={10}>
          <Card
            title={
              <Space>
                <TrophyOutlined style={{ color: token.colorWarning }} />
                <Text strong>Performance Overview</Text>
              </Space>
            }
            style={{
              borderRadius: '16px',
              border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
              background: mode === 'dark'
                ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
              height: '100%',
            }}
          >
            <Space direction="vertical" size="large" style={{ width: '100%', textAlign: 'center' }}>
              <div style={{
                width: '120px',
                height: '120px',
                margin: '20px auto',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${token.colorWarning}, ${token.colorWarningActive})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 8px 24px ${token.colorWarning}40`,
              }}>
                <TrophyOutlined style={{ fontSize: '64px', color: '#fff' }} />
              </div>

              <div>
                <Title level={2} style={{ margin: 0, fontSize: '48px', fontWeight: 700 }}>
                  0%
                </Title>
                <Text type="secondary" style={{ fontSize: '14px' }}>
                  Success Rate
                </Text>
              </div>

              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Text type="secondary">Conversion</Text>
                    <Text strong>0%</Text>
                  </div>
                  <Progress percent={0} strokeColor={{
                    '0%': token.colorSuccess,
                    '100%': token.colorSuccessActive,
                  }} />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Text type="secondary">Engagement</Text>
                    <Text strong>0%</Text>
                  </div>
                  <Progress percent={0} strokeColor={{
                    '0%': token.colorPrimary,
                    '100%': token.colorPrimaryActive,
                  }} />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Text type="secondary">Call Quality</Text>
                    <Text strong>0%</Text>
                  </div>
                  <Progress percent={0} strokeColor={{
                    '0%': token.colorWarning,
                    '100%': token.colorWarningActive,
                  }} />
                </div>
              </Space>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Styles */}
      <style>{`
        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px ${mode === 'dark' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.1)'};
        }

        .action-card:hover {
          transform: translateX(4px);
          box-shadow: 0 8px 16px ${mode === 'dark' ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.08)'};
        }

        .stat-card, .action-card {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
      </div>
    </MainLayout>
  )
}
