import { useState } from 'react'
import { Form, Input, Button, Card, message, Typography, Divider } from 'antd'
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import apiClient from '../services/api'

const { Title, Text } = Typography

interface LoginFormData {
  username: string
  password: string
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuthStore()

  const handleLogin = async (values: LoginFormData) => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('username', values.username)
      formData.append('password', values.password)

      const response = await apiClient.post('/api/v1/auth/login', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const { access_token, user } = response.data

      login(
        {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        access_token
      )

      message.success('Login successful')
      navigate('/dashboard')
    } catch (error: any) {
      message.error(error.response?.data?.detail || 'Login failed. Please check your credentials.')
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
          maxWidth: '420px',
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
            <LoginOutlined />
          </div>
          <Title level={2} style={{ 
            margin: 0, 
            marginBottom: '8px',
            fontSize: '24px',
            fontWeight: 500,
            color: 'var(--text-primary)'
          }}>
            Sign in
          </Title>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            to continue to AI Calling System
          </Text>
        </div>

        <Form
          name="login"
          onFinish={handleLogin}
          layout="vertical"
          requiredMark={false}
          size="large"
        >
          <Form.Item
            name="username"
            label="Username"
            rules={[{ required: true, message: 'Please enter your username' }]}
          >
            <Input 
              prefix={<UserOutlined style={{ color: 'var(--text-secondary)' }} />}
              placeholder="Enter username"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please enter your password' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: 'var(--text-secondary)' }} />}
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: '16px' }}>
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
              Sign in
            </Button>
          </Form.Item>

          <Divider style={{ margin: '24px 0', borderColor: 'var(--border)' }} />

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary" style={{ fontSize: '14px' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ 
                fontWeight: 500, 
                color: 'var(--primary)',
                textDecoration: 'none'
              }}>
                Create account
              </Link>
            </Text>
          </div>
        </Form>

        <div style={{ 
          marginTop: '32px', 
          padding: '16px',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)'
        }}>
          <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '8px' }}>
            <strong>Demo Accounts:</strong>
          </Text>
          <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>
            Admin: <code>admin</code> / <code>admin123</code>
          </Text>
          <Text type="secondary" style={{ fontSize: '12px', display: 'block' }}>
            Caller: <code>caller1</code> / <code>caller123</code>
          </Text>
        </div>
      </Card>
    </div>
  )
}
