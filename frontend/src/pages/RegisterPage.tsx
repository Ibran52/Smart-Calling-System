import { useState } from 'react'
import { Form, Input, Button, Card, message, Typography, Divider, Select } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, TeamOutlined, UserAddOutlined } from '@ant-design/icons'
import { useNavigate, Link } from 'react-router-dom'
import apiClient from '../services/api'

const { Title, Text } = Typography
const { Option } = Select

interface RegisterFormData {
  username: string
  email: string
  password: string
  confirmPassword: string
  role: string
}

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const navigate = useNavigate()

  const handleRegister = async (values: RegisterFormData) => {
    if (values.password !== values.confirmPassword) {
      message.error('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      await apiClient.post('/api/v1/auth/register', {
        username: values.username,
        email: values.email,
        password: values.password,
        role: values.role || 'caller',
      })

      message.success('Registration successful! Please sign in.')
      navigate('/login')
    } catch (error: any) {
      message.error(error.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-secondary)',
      padding: '20px'
    }}>
      <Card 
        style={{
          width: '100%',
          maxWidth: '480px',
          boxShadow: 'var(--shadow-lg)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          background: 'var(--bg-primary)'
        }}
        bodyStyle={{ padding: '40px 32px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '56px',
            height: '56px',
            margin: '0 auto 16px',
            background: 'var(--primary)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: '24px'
          }}>
            <UserAddOutlined />
          </div>
          <Title level={2} style={{ 
            margin: 0, 
            marginBottom: '8px',
            fontSize: '24px',
            fontWeight: 500,
            color: 'var(--text-primary)'
          }}>
            Create account
          </Title>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            to get started with AI Calling System
          </Text>
        </div>

        <Form
          form={form}
          name="register"
          onFinish={handleRegister}
          layout="vertical"
          requiredMark={false}
          size="large"
        >
          <Form.Item
            name="username"
            label="Username"
            rules={[
              { required: true, message: 'Please enter a username' },
              { min: 3, message: 'Username must be at least 3 characters' },
            ]}
          >
            <Input 
              prefix={<UserOutlined style={{ color: 'var(--text-secondary)' }} />}
              placeholder="Choose a username"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input 
              prefix={<MailOutlined style={{ color: 'var(--text-secondary)' }} />}
              placeholder="name@example.com"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            name="role"
            label="Role"
            initialValue="caller"
            rules={[{ required: true, message: 'Please select a role' }]}
          >
            <Select 
              placeholder="Select your role"
              style={{ width: '100%' }}
              suffixIcon={<TeamOutlined style={{ color: 'var(--text-secondary)' }} />}
            >
              <Option value="caller">Caller</Option>
              <Option value="admin">Administrator</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Please enter a password' },
              { min: 8, message: 'Password must be at least 8 characters' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: 'var(--text-secondary)' }} />}
              placeholder="Create a strong password"
              autoComplete="new-password"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirm Password"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Please confirm your password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('Passwords do not match'))
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: 'var(--text-secondary)' }} />}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: '16px', marginTop: '24px' }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{
                height: '44px',
                fontSize: '15px',
                fontWeight: 500,
                borderRadius: 'var(--radius-md)'
              }}
            >
              Create account
            </Button>
          </Form.Item>

          <Divider style={{ margin: '24px 0', borderColor: 'var(--border)' }} />

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary" style={{ fontSize: '14px' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ 
                fontWeight: 500, 
                color: 'var(--primary)',
                textDecoration: 'none'
              }}>
                Sign in
              </Link>
            </Text>
          </div>
        </Form>

        <div style={{ 
          marginTop: '24px',
          padding: '12px',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            By creating an account, you agree to our Terms of Service and Privacy Policy
          </Text>
        </div>
      </Card>
    </div>
  )
}
