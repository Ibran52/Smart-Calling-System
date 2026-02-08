import { ReactNode, useState } from 'react'
import { Layout, Menu, Avatar, Dropdown, Space, Typography, Button, Drawer, theme, Badge, Breadcrumb } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  DashboardOutlined,
  PhoneOutlined,
  TeamOutlined,
  BarChartOutlined,
  UserOutlined,
  LogoutOutlined,
  BulbOutlined,
  BulbFilled,
  MenuOutlined,
  FileTextOutlined,
  SettingOutlined,
  BellOutlined,
  SearchOutlined,
  HomeOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '../../store/authStore'
import { useThemeStore } from '../../store/themeStore'

const { Header, Content, Sider } = Layout
const { Text, Title } = Typography

interface MainLayoutProps {
  children: ReactNode
}

// Dynamic page configurations
const pageConfig: Record<string, {
  title: string
  description: string
  breadcrumb: Array<{ title: string; href?: string }>
  icon: ReactNode
}> = {
  '/dashboard': {
    title: 'Dashboard',
    description: 'Overview of your calling activities',
    breadcrumb: [
      { title: 'Home', href: '/dashboard' },
      { title: 'Dashboard' },
    ],
    icon: <DashboardOutlined />,
  },
  '/calling': {
    title: 'Calling Workflow',
    description: 'Manage your calling sessions and track feedback',
    breadcrumb: [
      { title: 'Home', href: '/dashboard' },
      { title: 'Calling Workflow' },
    ],
    icon: <FileTextOutlined />,
  },
  '/caller': {
    title: 'Caller Interface',
    description: 'Make calls and provide real-time feedback',
    breadcrumb: [
      { title: 'Home', href: '/dashboard' },
      { title: 'Caller' },
    ],
    icon: <PhoneOutlined />,
  },
  '/leads': {
    title: 'Lead Management',
    description: 'View and manage your contact leads',
    breadcrumb: [
      { title: 'Home', href: '/dashboard' },
      { title: 'Leads' },
    ],
    icon: <TeamOutlined />,
  },
  '/analytics': {
    title: 'Analytics & Reports',
    description: 'Detailed insights and performance metrics',
    breadcrumb: [
      { title: 'Home', href: '/dashboard' },
      { title: 'Analytics' },
    ],
    icon: <BarChartOutlined />,
  },
}

export default function MainLayout({ children }: MainLayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const { mode, toggleTheme } = useThemeStore()
  const { token } = theme.useToken()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  // Get current page config
  const currentPage = pageConfig[location.pathname] || {
    title: 'Page',
    description: '',
    breadcrumb: [{ title: 'Home', href: '/dashboard' }],
    icon: <HomeOutlined />,
  }

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/calling',
      icon: <FileTextOutlined />,
      label: 'Calling Workflow',
    },
    {
      key: '/caller',
      icon: <PhoneOutlined />,
      label: 'Caller',
    },
    {
      key: '/leads',
      icon: <TeamOutlined />,
      label: 'Leads',
    },
    {
      key: '/analytics',
      icon: <BarChartOutlined />,
      label: 'Analytics',
    },
  ]

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
    setMobileMenuOpen(false)
  }

  const handleUserMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      logout()
      navigate('/login')
    } else if (key === 'profile') {
      navigate('/profile')
    }
  }

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile Settings',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Preferences',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Sign out',
      danger: true,
    },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Futuristic Desktop Sidebar */}
      <Sider
        breakpoint="lg"
        collapsedWidth="0"
        onCollapse={setCollapsed}
        width={260}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          background: mode === 'dark' 
            ? 'linear-gradient(180deg, #1a1d23 0%, #0f1115 100%)'
            : 'linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%)',
          borderRight: mode === 'dark' 
            ? '1px solid rgba(255, 255, 255, 0.08)'
            : '1px solid rgba(0, 0, 0, 0.06)',
          boxShadow: mode === 'dark'
            ? '4px 0 24px rgba(0, 0, 0, 0.4)'
            : '4px 0 24px rgba(0, 0, 0, 0.08)',
        }}
        className="futuristic-sider"
      >
        {/* Sidebar Header/Logo */}
        <div style={{
          height: '72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 24px',
          borderBottom: mode === 'dark' 
            ? '1px solid rgba(255, 255, 255, 0.08)'
            : '1px solid rgba(0, 0, 0, 0.06)',
          background: mode === 'dark'
            ? 'rgba(26, 115, 232, 0.08)'
            : 'rgba(26, 115, 232, 0.04)',
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: `linear-gradient(135deg, ${token.colorPrimary} 0%, ${token.colorPrimaryActive} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '12px',
            boxShadow: `0 4px 12px ${token.colorPrimary}40`,
          }}>
            <PhoneOutlined style={{ color: '#fff', fontSize: '20px' }} />
          </div>
          <div>
            <Text strong style={{ 
              fontSize: '16px', 
              fontWeight: 700,
              background: mode === 'dark'
                ? 'linear-gradient(135deg, #ffffff, #9aa0a6)'
                : 'linear-gradient(135deg, #202124, #5f6368)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Smart Calling
            </Text>
            <div>
              <Text type="secondary" style={{ fontSize: '11px', fontWeight: 500 }}>
                System Pro
              </Text>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div style={{ padding: '16px 12px' }}>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ 
              background: 'transparent',
              border: 'none',
            }}
          />
        </div>

        {/* Sidebar Footer */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '16px',
          borderTop: mode === 'dark' 
            ? '1px solid rgba(255, 255, 255, 0.08)'
            : '1px solid rgba(0, 0, 0, 0.06)',
          background: mode === 'dark'
            ? 'rgba(0, 0, 0, 0.2)'
            : 'rgba(0, 0, 0, 0.02)',
        }}>
          <div style={{
            padding: '12px',
            borderRadius: '12px',
            background: mode === 'dark'
              ? 'rgba(26, 115, 232, 0.1)'
              : 'rgba(26, 115, 232, 0.05)',
            border: `1px solid ${mode === 'dark' ? 'rgba(26, 115, 232, 0.2)' : 'rgba(26, 115, 232, 0.1)'}`,
          }}>
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              <Text strong style={{ fontSize: '12px' }}>
                {user?.username}
              </Text>
              <Text type="secondary" style={{ fontSize: '11px' }}>
                {user?.role === 'admin' ? 'Administrator' : 'Caller'}
              </Text>
            </Space>
          </div>
        </div>
      </Sider>

      {/* Mobile Drawer */}
      <Drawer
        title={
          <Space>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <PhoneOutlined style={{ color: '#fff', fontSize: '16px' }} />
            </div>
            <Text strong style={{ fontSize: '16px' }}>Smart Calling System</Text>
          </Space>
        }
        placement="left"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
        bodyStyle={{ padding: '8px' }}
        width={280}
      >
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Drawer>

      <Layout style={{ marginLeft: collapsed ? 0 : 260 }} className="main-layout">
        {/* Futuristic Header - Top Navigation Bar */}
        <Header
          style={{
            padding: '0 32px',
            background: mode === 'dark'
              ? 'rgba(26, 29, 35, 0.85)'
              : 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: mode === 'dark'
              ? '1px solid rgba(255, 255, 255, 0.08)'
              : '1px solid rgba(0, 0, 0, 0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            height: '64px',
            boxShadow: mode === 'dark'
              ? '0 4px 24px rgba(0, 0, 0, 0.4)'
              : '0 4px 24px rgba(0, 0, 0, 0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {/* Mobile Menu Button */}
            <Button
              type="text"
              icon={<MenuOutlined style={{ fontSize: '18px' }} />}
              onClick={() => setMobileMenuOpen(true)}
              className="mobile-menu-button"
              style={{ 
                display: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '10px',
              }}
            />

            {/* Search Bar */}
            <div className="header-search" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '12px',
              background: mode === 'dark'
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(0, 0, 0, 0.04)',
              border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
              minWidth: '280px',
            }}>
              <SearchOutlined style={{ color: token.colorTextSecondary, fontSize: '16px' }} />
              <input
                placeholder="Search..."
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  color: token.colorText,
                  fontSize: '14px',
                  width: '100%',
                }}
              />
            </div>
          </div>

          <Space size="middle">
            {/* Notifications */}
            <Button
              type="text"
              icon={
                <Badge count={0} dot>
                  <BellOutlined style={{ fontSize: '18px' }} />
                </Badge>
              }
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: mode === 'dark'
                  ? 'rgba(255, 255, 255, 0.05)'
                  : 'rgba(0, 0, 0, 0.04)',
                border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
              }}
            />

            {/* Theme Toggle */}
            <Button
              type="text"
              icon={mode === 'dark' ? <BulbFilled style={{ fontSize: '18px', color: '#fdd663' }} /> : <BulbOutlined style={{ fontSize: '18px' }} />}
              onClick={toggleTheme}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: mode === 'dark'
                  ? 'rgba(253, 214, 99, 0.1)'
                  : 'rgba(26, 115, 232, 0.08)',
                border: `1px solid ${mode === 'dark' ? 'rgba(253, 214, 99, 0.2)' : 'rgba(26, 115, 232, 0.15)'}`,
              }}
            />

            {/* User Dropdown */}
            <Dropdown 
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              placement="bottomRight"
              trigger={['click']}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '6px 12px 6px 6px',
                borderRadius: '12px',
                cursor: 'pointer',
                background: mode === 'dark'
                  ? 'rgba(255, 255, 255, 0.05)'
                  : 'rgba(0, 0, 0, 0.04)',
                border: `1px solid ${mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                transition: 'all 0.3s ease',
              }}
              className="user-dropdown-trigger"
              >
                <Avatar 
                  style={{ 
                    background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
                    boxShadow: `0 4px 12px ${token.colorPrimary}40`,
                  }}
                  size={36}
                >
                  {user?.username?.charAt(0).toUpperCase()}
                </Avatar>
                <div className="desktop-username">
                  <Text strong style={{ fontSize: '14px', display: 'block', lineHeight: 1.2 }}>
                    {user?.username}
                  </Text>
                  <Text type="secondary" style={{ fontSize: '11px' }}>
                    {user?.role === 'admin' ? 'Admin' : 'Caller'}
                  </Text>
                </div>
              </div>
            </Dropdown>
          </Space>
        </Header>

        {/* Dynamic Page Header - Changes per page */}
        <div style={{
          padding: '24px 32px',
          background: mode === 'dark' 
            ? 'linear-gradient(135deg, rgba(26, 115, 232, 0.08) 0%, rgba(26, 29, 35, 0.4) 100%)'
            : 'linear-gradient(135deg, rgba(26, 115, 232, 0.04) 0%, rgba(248, 249, 250, 0.8) 100%)',
          borderBottom: mode === 'dark'
            ? '1px solid rgba(255, 255, 255, 0.08)'
            : '1px solid rgba(0, 0, 0, 0.06)',
        }}>
          <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
            {/* Breadcrumb */}
            <Breadcrumb
              items={currentPage.breadcrumb.map(item => ({
                title: item.href ? <a href={item.href}>{item.title}</a> : item.title,
              }))}
              style={{ marginBottom: '16px', fontSize: '13px' }}
            />

            {/* Page Title & Icon */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: `linear-gradient(135deg, ${token.colorPrimary}, ${token.colorPrimaryActive})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                color: '#fff',
                boxShadow: `0 4px 16px ${token.colorPrimary}40`,
              }}>
                {currentPage.icon}
              </div>
              <div>
                <Title level={3} style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>
                  {currentPage.title}
                </Title>
                {currentPage.description && (
                  <Text type="secondary" style={{ fontSize: '14px', display: 'block', marginTop: '4px' }}>
                    {currentPage.description}
                  </Text>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Content
          style={{
            padding: '32px',
            background: mode === 'dark' 
              ? '#0f1115'
              : '#f8f9fa',
            minHeight: 'calc(100vh - 64px - 120px)',
          }}
        >
          <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
            {children}
          </div>
        </Content>
      </Layout>

      {/* Futuristic Styles */}
      <style>{`
        /* Sidebar Styles */
        .futuristic-sider .ant-menu-item {
          margin: 6px 0 !important;
          border-radius: 12px !important;
          font-size: 14px !important;
          font-weight: 500 !important;
          height: 48px !important;
          line-height: 48px !important;
          padding: 0 20px !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          position: relative;
          overflow: hidden;
        }

        .futuristic-sider .ant-menu-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: ${token.colorPrimary};
          transform: scaleY(0);
          transition: transform 0.3s ease;
        }

        .futuristic-sider .ant-menu-item-selected {
          background: ${mode === 'dark' 
            ? 'rgba(138, 180, 248, 0.12)' 
            : 'rgba(26, 115, 232, 0.08)'} !important;
          color: ${token.colorPrimary} !important;
          box-shadow: ${mode === 'dark'
            ? '0 4px 12px rgba(138, 180, 248, 0.15)'
            : '0 4px 12px rgba(26, 115, 232, 0.1)'};
        }

        .futuristic-sider .ant-menu-item-selected::before {
          transform: scaleY(1);
        }

        .futuristic-sider .ant-menu-item:hover:not(.ant-menu-item-selected) {
          background: ${mode === 'dark'
            ? 'rgba(255, 255, 255, 0.05)'
            : 'rgba(0, 0, 0, 0.04)'} !important;
          transform: translateX(4px);
        }

        .futuristic-sider .ant-menu-item .anticon {
          font-size: 18px !important;
          margin-right: 12px !important;
        }

        /* Header Search - Hide on mobile */
        @media (max-width: 768px) {
          .header-search {
            display: none !important;
          }
        }

        /* User Dropdown Hover */
        .user-dropdown-trigger:hover {
          background: ${mode === 'dark'
            ? 'rgba(255, 255, 255, 0.08)'
            : 'rgba(0, 0, 0, 0.06)'} !important;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px ${mode === 'dark'
            ? 'rgba(0, 0, 0, 0.3)'
            : 'rgba(0, 0, 0, 0.1)'};
        }

        /* Responsive */
        @media (max-width: 991px) {
          .futuristic-sider {
            display: none !important;
          }
          .main-layout {
            margin-left: 0 !important;
          }
          .mobile-menu-button {
            display: flex !important;
          }
        }

        @media (min-width: 992px) {
          .mobile-menu-button {
            display: none !important;
          }
        }

        @media (max-width: 576px) {
          .desktop-username {
            display: none !important;
          }
        }

        /* Smooth Page Transitions */
        .ant-layout-content {
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Custom Scrollbar */
        .futuristic-sider::-webkit-scrollbar {
          width: 6px;
        }

        .futuristic-sider::-webkit-scrollbar-track {
          background: transparent;
        }

        .futuristic-sider::-webkit-scrollbar-thumb {
          background: ${mode === 'dark'
            ? 'rgba(255, 255, 255, 0.1)'
            : 'rgba(0, 0, 0, 0.1)'};
          border-radius: 3px;
        }

        .futuristic-sider::-webkit-scrollbar-thumb:hover {
          background: ${mode === 'dark'
            ? 'rgba(255, 255, 255, 0.2)'
            : 'rgba(0, 0, 0, 0.2)'};
        }

        /* Breadcrumb Styling */
        .ant-breadcrumb a {
          color: ${token.colorPrimary};
          transition: all 0.2s;
        }

        .ant-breadcrumb a:hover {
          color: ${token.colorPrimaryHover};
        }
      `}</style>
    </Layout>
  )
}
