import { useState, useEffect } from 'react'
import { Card, Button, Upload, Table, Tag, Space, message, Radio, Form, Input, Progress, Statistic, Row, Col, theme, Typography } from 'antd'
import { 
  UploadOutlined, 
  PhoneOutlined, 
  CheckOutlined, 
  CloseOutlined,
  PlayCircleOutlined,
  UserOutlined,
  RocketOutlined,
  FireOutlined,
} from '@ant-design/icons'
import { useThemeStore } from '../store/themeStore'
import MainLayout from '../components/Layout/MainLayout'
import apiClient from '../services/api'
import { ENDPOINTS } from '../config/api'

const { Title, Text } = Typography

interface Lead {
  id?: number
  phone_number: string
  first_name?: string
  last_name?: string
  company?: string
  status?: string
}

interface CallSession {
  currentIndex: number
  leads: Lead[]
  isActive: boolean
  startTime?: Date
  completedCalls: number
}

type FeedbackType = 'excellent' | 'good' | 'average' | 'poor'

export default function CallingWorkflowPage() {
  const { mode } = useThemeStore()
  const { token } = theme.useToken()
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [callSession, setCallSession] = useState<CallSession>({
    currentIndex: 0,
    leads: [],
    isActive: false,
    completedCalls: 0
  })
  const [currentCall, setCurrentCall] = useState<any>(null)
  const [feedback, setFeedback] = useState<FeedbackType | null>(null)
  const [notes, setNotes] = useState('')
  const [callDuration, setCallDuration] = useState(0)

  // Timer effect
  useEffect(() => {
    let interval: number | undefined
    if (currentCall && callSession.isActive) {
      interval = window.setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [currentCall, callSession.isActive])

  // Parse CSV file
  const parseCSV = (text: string): Lead[] => {
    const lines = text.split('\n').filter(line => line.trim())
    if (lines.length === 0) return []

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
    const phoneIndex = headers.findIndex(h => h.includes('phone'))
    
    if (phoneIndex === -1) {
      message.error('CSV must contain a phone number column')
      return []
    }

    const firstNameIndex = headers.findIndex(h => h.includes('first') || h.includes('name'))
    const lastNameIndex = headers.findIndex(h => h.includes('last'))
    const companyIndex = headers.findIndex(h => h.includes('company'))

    const parsedLeads: Lead[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim())
      const phoneNumber = values[phoneIndex]

      if (phoneNumber && phoneNumber.length > 0) {
        parsedLeads.push({
          phone_number: phoneNumber,
          first_name: firstNameIndex >= 0 ? values[firstNameIndex] : undefined,
          last_name: lastNameIndex >= 0 ? values[lastNameIndex] : undefined,
          company: companyIndex >= 0 ? values[companyIndex] : undefined,
          status: 'pending'
        })
      }
    }

    return parsedLeads
  }

  const handleFileUpload = async (file: File) => {
    setLoading(true)
    try {
      const text = await file.text()
      const parsedLeads = parseCSV(text)
      
      if (parsedLeads.length === 0) {
        message.error('No valid leads found in file')
        return false
      }

      // Upload leads to backend
      const response = await apiClient.post(ENDPOINTS.LEADS_UPLOAD, {
        leads: parsedLeads
      })

      setLeads(response.data.leads || parsedLeads)
      message.success(`Successfully uploaded ${parsedLeads.length} leads to database`)
    } catch (error: any) {
      message.error(error.response?.data?.detail || 'Failed to upload leads')
      console.error(error)
    } finally {
      setLoading(false)
    }
    return false
  }

  const startCalling = () => {
    if (leads.length === 0) {
      message.error('Please upload a file with leads first')
      return
    }

    setCallSession({
      currentIndex: 0,
      leads: [...leads],
      isActive: true,
      startTime: new Date(),
      completedCalls: 0
    })

    initiateCall(leads[0])
    message.success('Calling session started')
  }

  const initiateCall = async (lead: Lead) => {
    setLoading(true)
    setFeedback(null)
    setNotes('')
    setCallDuration(0)

    try {
      setCurrentCall({
        id: Date.now(),
        lead: lead,
        startTime: new Date(),
        status: 'in_progress'
      })

      message.info(`Calling ${lead.first_name || 'Contact'}`)
    } catch (error: any) {
      message.error('Failed to initiate call')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const submitFeedbackAndNext = async () => {
    if (!feedback) {
      message.error('Please select a feedback rating')
      return
    }

    if (!currentCall) return

    setLoading(true)

    try {
      const updatedLeads = [...callSession.leads]
      updatedLeads[callSession.currentIndex].status = `called_${feedback}`

      setCallSession(prev => ({
        ...prev,
        leads: updatedLeads,
        completedCalls: prev.completedCalls + 1
      }))

      const mainLeads = [...leads]
      mainLeads[callSession.currentIndex].status = `called_${feedback}`
      setLeads(mainLeads)

      message.success(`Feedback submitted: ${feedback.toUpperCase()}`)

      const nextIndex = callSession.currentIndex + 1

      if (nextIndex < callSession.leads.length) {
        setCallSession(prev => ({
          ...prev,
          currentIndex: nextIndex
        }))

        setTimeout(() => {
          initiateCall(callSession.leads[nextIndex])
        }, 1000)
      } else {
        setCallSession(prev => ({ ...prev, isActive: false }))
        setCurrentCall(null)
        message.success('All calls completed successfully')
      }
    } catch (error: any) {
      message.error('Failed to submit feedback')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const skipCall = () => {
    const nextIndex = callSession.currentIndex + 1

    if (nextIndex < callSession.leads.length) {
      setCallSession(prev => ({
        ...prev,
        currentIndex: nextIndex
      }))
      initiateCall(callSession.leads[nextIndex])
    } else {
      setCallSession(prev => ({ ...prev, isActive: false }))
      setCurrentCall(null)
      message.info('Session ended')
    }
  }

  const endSession = () => {
    setCallSession({ currentIndex: 0, leads: [], isActive: false, completedCalls: 0 })
    setCurrentCall(null)
    message.info('Calling session ended')
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const completionRate = callSession.leads.length > 0 
    ? Math.round((callSession.completedCalls / callSession.leads.length) * 100)
    : 0

  const columns = [
    {
      title: '#',
      key: 'index',
      width: 60,
      render: (_: any, __: any, index: number) => (
        <div style={{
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
        }}>
          {index + 1}
        </div>
      )
    },
    {
      title: 'Name',
      key: 'name',
      render: (record: Lead) => (
        <Space>
          <UserOutlined style={{ color: token.colorTextSecondary }} />
          <span>{`${record.first_name || ''} ${record.last_name || ''}`.trim() || 'N/A'}</span>
        </Space>
      )
    },
    {
      title: 'Phone',
      dataIndex: 'phone_number',
      key: 'phone_number',
      render: (phone: string) => (
        <Text style={{ fontFamily: 'monospace', fontSize: '13px' }}>{phone}</Text>
      )
    },
    {
      title: 'Company',
      dataIndex: 'company',
      key: 'company',
      render: (company: string) => company || 'N/A'
    },
    {
      title: 'Status',
      key: 'status',
      render: (record: Lead) => {
        const status = record.status || 'pending'
        const configs: Record<string, { color: string; text: string }> = {
          pending: { color: 'default', text: 'Pending' },
          called_excellent: { color: 'success', text: 'Excellent' },
          called_good: { color: 'processing', text: 'Good' },
          called_average: { color: 'warning', text: 'Average' },
          called_poor: { color: 'error', text: 'Poor' }
        }
        const config = configs[status] || configs.pending
        return <Tag color={config.color}>{config.text}</Tag>
      }
    }
  ]

  return (
    <MainLayout>
      <div>
      {/* Stats Row (Only show when session is active) */}
      {callSession.isActive && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={12} sm={6}>
            <Card style={{
              borderRadius: '16px',
              background: mode === 'dark'
                ? 'linear-gradient(135deg, rgba(138, 180, 248, 0.1), rgba(138, 180, 248, 0.05))'
                : 'linear-gradient(135deg, rgba(26, 115, 232, 0.08), rgba(26, 115, 232, 0.02))',
              border: `1px solid ${mode === 'dark' ? 'rgba(138, 180, 248, 0.2)' : 'rgba(26, 115, 232, 0.15)'}`,
            }}>
              <Statistic
                title="Progress"
                value={completionRate}
                suffix="%"
                valueStyle={{ color: token.colorPrimary, fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card style={{
              borderRadius: '16px',
              background: mode === 'dark'
                ? 'linear-gradient(135deg, rgba(129, 201, 149, 0.1), rgba(129, 201, 149, 0.05))'
                : 'linear-gradient(135deg, rgba(30, 142, 62, 0.08), rgba(30, 142, 62, 0.02))',
              border: `1px solid ${mode === 'dark' ? 'rgba(129, 201, 149, 0.2)' : 'rgba(30, 142, 62, 0.15)'}`,
            }}>
              <Statistic
                title="Completed"
                value={callSession.completedCalls}
                suffix={`/ ${callSession.leads.length}`}
                valueStyle={{ color: token.colorSuccess, fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card style={{
              borderRadius: '16px',
              background: mode === 'dark'
                ? 'linear-gradient(135deg, rgba(253, 214, 99, 0.1), rgba(253, 214, 99, 0.05))'
                : 'linear-gradient(135deg, rgba(249, 171, 0, 0.08), rgba(249, 171, 0, 0.02))',
              border: `1px solid ${mode === 'dark' ? 'rgba(253, 214, 99, 0.2)' : 'rgba(249, 171, 0, 0.15)'}`,
            }}>
              <Statistic
                title="Current Call"
                value={callSession.currentIndex + 1}
                valueStyle={{ color: token.colorWarning, fontWeight: 700 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card style={{
              borderRadius: '16px',
              background: mode === 'dark'
                ? 'linear-gradient(135deg, rgba(138, 180, 248, 0.1), rgba(138, 180, 248, 0.05))'
                : 'linear-gradient(135deg, rgba(26, 115, 232, 0.08), rgba(26, 115, 232, 0.02))',
              border: `1px solid ${mode === 'dark' ? 'rgba(138, 180, 248, 0.2)' : 'rgba(26, 115, 232, 0.15)'}`,
            }}>
              <Statistic
                title="Duration"
                value={formatTime(callDuration)}
                valueStyle={{ fontFamily: 'monospace', fontWeight: 700 }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* File Upload Section */}
      {!callSession.isActive && (
        <Card style={{ 
          marginBottom: '24px',
          borderRadius: '16px',
          border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
          background: mode === 'dark'
            ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
            : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
        }}>
          <div style={{ textAlign: 'center', padding: '32px 24px' }}>
            <div style={{
              width: '80px',
              height: '80px',
              margin: '0 auto 24px',
              borderRadius: '20px',
              background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 8px 24px ${token.colorPrimary}40`,
            }}>
              <RocketOutlined style={{ fontSize: '40px', color: '#fff' }} />
            </div>

            <Title level={3} style={{ marginBottom: '8px' }}>Upload Your Leads</Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: '32px', fontSize: '14px' }}>
              Upload a CSV or Excel file to begin your calling session
            </Text>

            <Upload.Dragger
              accept=".csv,.xlsx,.xls"
              beforeUpload={handleFileUpload}
              showUploadList={false}
              disabled={loading}
              style={{ 
                marginBottom: '24px',
                borderRadius: '12px',
                border: `2px dashed ${mode === 'dark' ? 'rgba(138, 180, 248, 0.3)' : 'rgba(26, 115, 232, 0.3)'}`,
                background: mode === 'dark' ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.02)',
              }}
            >
              <p style={{ fontSize: '48px', color: token.colorPrimary, margin: '16px 0' }}>
                <UploadOutlined />
              </p>
              <Text style={{ fontSize: '16px', display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                Click or drag file to upload
              </Text>
              <Text type="secondary" style={{ fontSize: '13px' }}>
                Required: phone_number, first_name, last_name, company
              </Text>
            </Upload.Dragger>

            {leads.length > 0 && (
              <div style={{ 
                marginTop: '32px',
                padding: '24px',
                borderRadius: '12px',
                background: mode === 'dark'
                  ? 'linear-gradient(135deg, rgba(129, 201, 149, 0.15), rgba(129, 201, 149, 0.05))'
                  : 'linear-gradient(135deg, rgba(30, 142, 62, 0.08), rgba(30, 142, 62, 0.02))',
                border: `1px solid ${mode === 'dark' ? 'rgba(129, 201, 149, 0.3)' : 'rgba(30, 142, 62, 0.15)'}`,
              }}>
                <Space direction="vertical" size="middle" style={{ width: '100%', textAlign: 'center' }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    margin: '0 auto',
                    borderRadius: '14px',
                    background: `linear-gradient(135deg, ${token.colorSuccess}, ${token.colorSuccessActive})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 4px 16px ${token.colorSuccess}50`,
                  }}>
                    <FireOutlined style={{ fontSize: '28px', color: '#fff' }} />
                  </div>
                  <div>
                    <Title level={4} style={{ margin: 0, color: token.colorSuccess }}>
                      {leads.length} Leads Ready
                    </Title>
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                      Start your calling session now
                    </Text>
                  </div>
                  <Button
                    type="primary"
                    size="large"
                    icon={<PlayCircleOutlined />}
                    onClick={startCalling}
                    style={{
                      height: '48px',
                      fontSize: '16px',
                      fontWeight: 600,
                      minWidth: '200px',
                      borderRadius: '12px',
                      background: `linear-gradient(135deg, ${token.colorSuccess}, ${token.colorSuccessActive})`,
                      border: 'none',
                      boxShadow: `0 4px 16px ${token.colorSuccess}40`,
                    }}
                  >
                    Start Calling Session
                  </Button>
                </Space>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Active Call Interface */}
      {callSession.isActive && currentCall && (
        <Card style={{ 
          marginBottom: '24px',
          borderRadius: '16px',
          border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
          background: mode === 'dark'
            ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
            : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
        }}>
          <Progress
            percent={completionRate}
            strokeColor={{
              '0%': token.colorPrimary,
              '100%': token.colorSuccess,
            }}
            style={{ marginBottom: '32px' }}
          />

          <div style={{ textAlign: 'center', padding: '24px' }}>
            <div style={{
              width: '100px',
              height: '100px',
              margin: '0 auto 24px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 8px 24px ${token.colorPrimary}50`,
              animation: 'pulse 2s infinite',
            }}>
              <PhoneOutlined style={{ fontSize: '48px', color: '#fff' }} />
            </div>

            <Title level={2} style={{ marginBottom: '8px' }}>
              {currentCall.lead.first_name || 'Contact'} {currentCall.lead.last_name || ''}
            </Title>
            
            <Text type="secondary" style={{ fontSize: '18px', display: 'block', marginBottom: '8px' }}>
              {currentCall.lead.phone_number}
            </Text>

            {currentCall.lead.company && (
              <Tag color={token.colorPrimary} style={{ 
                marginTop: '8px',
                padding: '4px 12px',
                fontSize: '13px',
                borderRadius: '8px',
              }}>
                {currentCall.lead.company}
              </Tag>
            )}

            <Space size="large" style={{ marginTop: '16px' }}>
              <Text type="secondary" style={{ fontSize: '14px' }}>
                Call {callSession.currentIndex + 1} of {callSession.leads.length}
              </Text>
              <Text strong style={{ fontSize: '16px', fontFamily: 'monospace' }}>
                {formatTime(callDuration)}
              </Text>
            </Space>
          </div>

          <div style={{ padding: '0 24px 24px' }}>
            <Form layout="vertical">
              <Form.Item label={<Text strong>Call Feedback</Text>} required>
                <Radio.Group
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    {[
                      { value: 'excellent', label: 'Excellent', desc: 'Very interested, high potential', color: token.colorSuccess },
                      { value: 'good', label: 'Good', desc: 'Interested, follow up needed', color: token.colorPrimary },
                      { value: 'average', label: 'Average', desc: 'Neutral response', color: token.colorWarning },
                      { value: 'poor', label: 'Poor', desc: 'Not interested', color: token.colorError },
                    ].map(item => (
                      <Radio 
                        key={item.value} 
                        value={item.value} 
                        style={{ 
                          width: '100%', 
                          padding: '16px',
                          borderRadius: '12px',
                          border: `2px solid ${feedback === item.value ? item.color : 'transparent'}`,
                          background: feedback === item.value 
                            ? mode === 'dark' ? `${item.color}20` : `${item.color}10`
                            : mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                          transition: 'all 0.3s ease',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '15px', color: feedback === item.value ? item.color : undefined }}>
                            {item.label}
                          </div>
                          <Text type="secondary" style={{ fontSize: '12px' }}>{item.desc}</Text>
                        </div>
                      </Radio>
                    ))}
                  </Space>
                </Radio.Group>
              </Form.Item>

              <Form.Item label={<Text strong>Notes (Optional)</Text>}>
                <Input.TextArea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Add any notes about this call..."
                  style={{ borderRadius: '12px' }}
                />
              </Form.Item>
            </Form>

            <Space size="middle" style={{ width: '100%', justifyContent: 'center', marginTop: '24px' }}>
              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={submitFeedbackAndNext}
                loading={loading}
                disabled={!feedback}
                size="large"
                style={{
                  minWidth: '160px',
                  height: '48px',
                  borderRadius: '12px',
                  fontWeight: 600,
                  background: feedback ? `linear-gradient(135deg, ${token.colorSuccess}, ${token.colorSuccessActive})` : undefined,
                  border: 'none',
                  boxShadow: feedback ? `0 4px 16px ${token.colorSuccess}40` : undefined,
                }}
              >
                Submit & Continue
              </Button>

              <Button 
                onClick={skipCall} 
                size="large" 
                icon={<PlayCircleOutlined />}
                style={{ minWidth: '120px', height: '48px', borderRadius: '12px', fontWeight: 600 }}
              >
                Skip
              </Button>

              <Button 
                danger 
                onClick={endSession} 
                size="large" 
                icon={<CloseOutlined />}
                style={{ minWidth: '120px', height: '48px', borderRadius: '12px', fontWeight: 600 }}
              >
                End Session
              </Button>
            </Space>
          </div>
        </Card>
      )}

      {/* Leads Table */}
      {leads.length > 0 && (
        <Card 
          title={<Text strong style={{ fontSize: '16px' }}>Leads Overview</Text>}
          style={{
            borderRadius: '16px',
            border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
            background: mode === 'dark'
              ? 'linear-gradient(135deg, rgba(26, 29, 35, 0.6), rgba(15, 17, 21, 0.8))'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(248, 249, 250, 0.9))',
          }}
        >
          <Table
            dataSource={leads}
            columns={columns}
            rowKey={(record, index) => `${record.phone_number}-${index}`}
            pagination={{ 
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} leads`
            }}
            scroll={{ x: 800 }}
          />
        </Card>
      )}

      {/* Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 8px 24px ${token.colorPrimary}50;
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 12px 32px ${token.colorPrimary}70;
          }
        }
      `}</style>
    </div>
  </MainLayout>
  )
}
