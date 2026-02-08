import { useState } from 'react'
import { Card, Button, Typography, Space, Tag, message, Modal, Form, Input, Select, Rate, Spin } from 'antd'
import { PhoneOutlined, UserOutlined, EnvironmentOutlined, BankOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '../services/api'
import { ENDPOINTS } from '../config/api'
import MainLayout from '../components/Layout/MainLayout'

const { Title, Text } = Typography
const { TextArea } = Input

export default function CallerPage() {
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false)
  const [form] = Form.useForm()
  const queryClient = useQueryClient()

  // Get current call
  const { data: currentCall, isLoading } = useQuery({
    queryKey: ['currentCall'],
    queryFn: async () => {
      const response = await apiClient.get(ENDPOINTS.CALLS_CURRENT)
      return response.data
    },
    refetchInterval: 5000, // Check every 5 seconds
  })

  // Get next lead
  const { data: nextLead } = useQuery({
    queryKey: ['nextLead'],
    queryFn: async () => {
      const response = await apiClient.get(ENDPOINTS.CALLS_NEXT_LEAD)
      return response.data
    },
    enabled: !currentCall, // Only fetch when no current call
  })

  // Initiate call mutation
  const initiateMutation = useMutation({
    mutationFn: async (leadId: number) => {
      const response = await apiClient.post(ENDPOINTS.CALLS_INITIATE, {
        lead_id: leadId,
      })
      return response.data
    },
    onSuccess: () => {
      message.success('Call initiated!')
      queryClient.invalidateQueries({ queryKey: ['currentCall'] })
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || 'Failed to initiate call')
    },
  })

  // Submit feedback mutation
  const feedbackMutation = useMutation({
    mutationFn: async (values: any) => {
      const response = await apiClient.post(ENDPOINTS.FEEDBACK, {
        call_id: currentCall.id,
        ...values,
      })
      return response.data
    },
    onSuccess: async () => {
      message.success('Feedback submitted!')
      setFeedbackModalVisible(false)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['currentCall'] })
      
      // Auto-trigger next call
      try {
        await apiClient.post(ENDPOINTS.CALLS_NEXT)
        message.info('Starting next call...')
        queryClient.invalidateQueries({ queryKey: ['currentCall'] })
      } catch (error: any) {
        if (error.response?.status === 404) {
          message.info('No more leads to call')
        }
      }
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || 'Failed to submit feedback')
    },
  })

  const handleStartCall = () => {
    if (nextLead?.lead?.id) {
      initiateMutation.mutate(nextLead.lead.id)
    }
  }

  const handleCompleteCall = () => {
    setFeedbackModalVisible(true)
  }

  const handleSubmitFeedback = (values: any) => {
    feedbackMutation.mutate(values)
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
          <Spin size="large" />
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Title level={2}>Calling Interface</Title>
          <Text type="secondary">Make calls and submit feedback</Text>
        </div>

        {/* Current Call or Next Lead */}
        {currentCall ? (
          <Card
            title={
              <Space>
                <PhoneOutlined style={{ color: '#52c41a' }} />
                <span>Active Call</span>
                <Tag color="green">In Progress</Tag>
              </Space>
            }
            extra={
              !currentCall.feedback_submitted && currentCall.status === 'completed' && (
                <Button type="primary" danger onClick={handleCompleteCall}>
                  Submit Feedback
                </Button>
              )
            }
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <Text strong>Customer:</Text>
                <Title level={4} style={{ margin: '8px 0' }}>
                  {currentCall.lead?.first_name} {currentCall.lead?.last_name}
                </Title>
              </div>

              <Space size="large" wrap>
                <div>
                  <PhoneOutlined style={{ marginRight: 8 }} />
                  <Text>{currentCall.lead?.phone_number}</Text>
                </div>
                {currentCall.lead?.company && (
                  <div>
                    <BankOutlined style={{ marginRight: 8 }} />
                    <Text>{currentCall.lead.company}</Text>
                  </div>
                )}
                {currentCall.lead?.location && (
                  <div>
                    <EnvironmentOutlined style={{ marginRight: 8 }} />
                    <Text>{currentCall.lead.location}</Text>
                  </div>
                )}
              </Space>

              <div>
                <Tag color={currentCall.status === 'completed' ? 'green' : 'blue'}>
                  {currentCall.status}
                </Tag>
                {currentCall.duration && (
                  <Text type="secondary"> Duration: {currentCall.duration}s</Text>
                )}
              </div>

              {!currentCall.feedback_submitted && currentCall.status === 'completed' && (
                <div style={{ 
                  padding: '16px', 
                  background: '#fffbe6', 
                  border: '1px solid #ffe58f',
                  borderRadius: 6
                }}>
                  <Text strong style={{ color: '#faad14' }}>
                    ⚠️ Please submit feedback before making the next call
                  </Text>
                </div>
              )}
            </Space>
          </Card>
        ) : (
          <Card
            title={
              <Space>
                <UserOutlined />
                <span>Next Lead</span>
              </Space>
            }
          >
            {nextLead?.lead ? (
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <div>
                  <Text strong>Customer:</Text>
                  <Title level={4} style={{ margin: '8px 0' }}>
                    {nextLead.lead.name || 'Unknown'}
                  </Title>
                </div>

                <Space size="large" wrap>
                  <div>
                    <PhoneOutlined style={{ marginRight: 8 }} />
                    <Text>{nextLead.lead.phone_number}</Text>
                  </div>
                  {nextLead.lead.company && (
                    <div>
                      <BankOutlined style={{ marginRight: 8 }} />
                      <Text>{nextLead.lead.company}</Text>
                    </div>
                  )}
                  <div>
                    <Text type="secondary">Attempts: {nextLead.lead.attempts || 0}</Text>
                  </div>
                </Space>

                <Button
                  type="primary"
                  size="large"
                  icon={<PhoneOutlined />}
                  onClick={handleStartCall}
                  loading={initiateMutation.isPending}
                  block
                  style={{ height: 50, fontSize: 16 }}
                >
                  Start Call
                </Button>
              </Space>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <Text type="secondary">No more leads to call</Text>
              </div>
            )}
          </Card>
        )}

        {/* Feedback Modal */}
        <Modal
          title="Submit Call Feedback"
          open={feedbackModalVisible}
          onCancel={() => setFeedbackModalVisible(false)}
          footer={null}
          width={600}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmitFeedback}
          >
            <Form.Item
              name="lead_status"
              label="Lead Status"
              rules={[{ required: true, message: 'Please select lead status' }]}
            >
              <Select size="large">
                <Select.Option value="interested">Interested</Select.Option>
                <Select.Option value="not_interested">Not Interested</Select.Option>
                <Select.Option value="callback">Callback Required</Select.Option>
                <Select.Option value="converted">Converted</Select.Option>
                <Select.Option value="invalid">Invalid Number</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="interest_level"
              label="Interest Level (1-5)"
            >
              <Rate count={5} />
            </Form.Item>

            <Form.Item
              name="notes"
              label="Notes"
              rules={[{ required: true, message: 'Please add notes' }]}
            >
              <TextArea
                rows={4}
                placeholder="Enter call notes, customer feedback, concerns, etc."
              />
            </Form.Item>

            <Form.Item
              name="next_action"
              label="Next Action"
            >
              <Input placeholder="e.g., Send proposal, Schedule demo" />
            </Form.Item>

            <Form.Item>
              <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button onClick={() => setFeedbackModalVisible(false)}>
                  Cancel
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={feedbackMutation.isPending}
                >
                  Submit & Start Next Call
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>
      </Space>
    </MainLayout>
  )
}
