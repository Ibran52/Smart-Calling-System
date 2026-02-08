# Smart Calling System - Complete Project Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Architecture](#architecture)
5. [Project Structure](#project-structure)
6. [Setup & Installation](#setup--installation)
7. [API Endpoints](#api-endpoints)
8. [Database Schema](#database-schema)
9. [Frontend Pages](#frontend-pages)
10. [Call Flow Logic](#call-flow-logic)
11. [Authentication](#authentication)
12. [Deployment](#deployment)
13. [Testing](#testing)
14. [Security](#security)

---

## 🎯 Project Overview

A **production-ready, scalable calling and feedback management system** with AI-powered transcription, sentiment analysis, and real-time analytics. Built for manual calling operations with automated workflow management.

### Key Capabilities
- 📞 **Sequential Calling System** with mandatory feedback
- 📊 **Real-time Analytics Dashboard** with beautiful visualizations
- 🎯 **Lead Management** with full CRUD operations
- 🤖 **AI Integration** for transcription and sentiment analysis
- 📈 **Performance Tracking** and reporting
- 🌓 **Dark/Light Theme** with premium UI/UX

---

## ✨ Features

### Core Functionality
- ✅ **Lead Upload**: CSV/Excel file upload with validation
- ✅ **Automated Calling**: Sequential calling with API integration
- ✅ **Mandatory Feedback**: Cannot proceed without feedback submission
- ✅ **Auto-trigger**: Next call automatically starts after feedback
- ✅ **Call Recording**: Audio storage with metadata
- ✅ **Real-time Dashboard**: Live statistics and metrics

### AI-Powered Features
- 🤖 **Automatic Transcription**: Speech-to-text for all calls
- 😊 **Sentiment Analysis**: Analyze customer emotions
- 📝 **AI Summarization**: Generate call summaries
- 📊 **Predictive Analytics**: Conversion predictions

### Analytics & Reporting
- 📞 Calls per day/week/month tracking
- ⏱️ Average call duration analysis
- 💰 Conversion rate metrics
- 👤 Caller productivity dashboard
- 😊 Sentiment distribution charts
- 📈 Trend analysis and forecasting

### User Interface Features
- 🎨 **Premium Design**: Glassmorphism, gradients, animations
- 📱 **Fully Responsive**: Mobile, tablet, desktop optimized
- 🌓 **Theme Support**: Dark and light modes
- ⚡ **Real-time Updates**: Auto-refresh every 30 seconds
- 🔍 **Advanced Search**: Filter and search across all data
- 📥 **Export/Import**: CSV, Excel, PDF export capabilities

---

## 🛠️ Technology Stack

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **Database**: PostgreSQL 15
- **Task Queue**: Celery + Redis
- **ORM**: SQLAlchemy 2.0
- **Validation**: Pydantic v2
- **Authentication**: JWT (JSON Web Tokens)
- **API Documentation**: Swagger/OpenAPI
- **ASGI Server**: Uvicorn

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **UI Library**: Ant Design 5
- **State Management**: 
  - React Query (TanStack Query)
  - Zustand
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Date Handling**: Day.js
- **Icons**: Ant Design Icons, React Icons

### AI/ML Services
- **Transcription**: Whisper API / AssemblyAI
- **Sentiment**: VADER / TextBlob / Hugging Face
- **Summarization**: OpenAI GPT / T5 Models
- **NLP**: spaCy, NLTK

### DevOps & Infrastructure
- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **Monitoring**: Prometheus + Grafana (optional)
- **CI/CD**: GitHub Actions (ready)
- **Version Control**: Git

---

## 🏗️ Architecture

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + TS)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Dashboard   │  │   Calling    │  │    Leads     │      │
│  │     Page     │  │   Workflow   │  │  Management  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Analytics   │  │  Caller UI   │  │  Auth Pages  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/REST API
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   FastAPI Backend                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │           JWT Authentication Middleware              │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                 API Router Layer                     │   │
│  │  /auth  /leads  /calls  /feedback  /analytics       │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Business Logic Services                 │   │
│  │  - Call Management    - Lead Processing             │   │
│  │  - AI Integration     - Analytics Engine            │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────┬──────────────────────┬──────────────────────────┘
           │                      │
           ▼                      ▼
┌──────────────────────┐   ┌──────────────────────────┐
│   PostgreSQL DB      │   │    Redis Cache/Queue     │
│  - Users             │   │  - Session Storage       │
│  - Leads             │   │  - Celery Broker         │
│  - Calls             │   │  - Rate Limiting         │
│  - Feedback          │   └──────────┬───────────────┘
│  - Transcriptions    │              │
│  - Analytics         │              ▼
└──────────────────────┘   ┌──────────────────────────┐
                           │    Celery Workers        │
                           │  - AI Processing         │
                           │  - Background Jobs       │
                           │  - Analytics Updates     │
                           └──────────────────────────┘
```

### Call Flow Architecture

```
┌─────────────┐
│ Caller Login│
└──────┬──────┘
       ▼
┌─────────────────────────┐
│  Fetch Next Lead        │
│  (Priority-based queue) │
└──────┬──────────────────┘
       ▼
┌─────────────────────────┐
│  Initiate Call          │
│  - Check prev feedback  │
│  - Create call record   │
│  - Update lead status   │
└──────┬──────────────────┘
       ▼
┌─────────────────────────┐
│  Call In Progress       │
│  - Recording active     │
│  - Timer running        │
│  - Webhooks listening   │
└──────┬──────────────────┘
       ▼
┌─────────────────────────┐
│  Call Completed         │
│  - Save recording       │
│  - Update duration      │
│  - Enable feedback form │
└──────┬──────────────────┘
       ▼
┌─────────────────────────┐
│  MANDATORY FEEDBACK     │
│  ⚠️ Cannot skip         │
│  - Lead status          │
│  - Interest level       │
│  - Notes (required)     │
│  - Next action          │
└──────┬──────────────────┘
       ▼
┌─────────────────────────┐
│  Submit Feedback        │
│  - Mark as submitted    │
│  - Update lead          │
│  - Trigger AI jobs      │
└──────┬──────────────────┘
       ▼
┌─────────────────────────┐
│  Auto-Trigger Next Call │
│  - Fetch next lead      │
│  - Loop back to start   │
└─────────────────────────┘
```

---

## 📁 Project Structure

```
ManualCallingSystem/
├── backend/
│   ├── app/
│   │   ├── api/                    # API route handlers
│   │   │   ├── auth.py            # Authentication endpoints
│   │   │   ├── leads.py           # Lead management
│   │   │   ├── calls.py           # Calling operations
│   │   │   ├── feedback.py        # Feedback submission
│   │   │   └── analytics.py       # Dashboard metrics
│   │   ├── core/                   # Core configurations
│   │   │   ├── config.py          # App settings
│   │   │   ├── security.py        # Auth & encryption
│   │   │   └── database.py        # DB connection
│   │   ├── models/                 # SQLAlchemy models
│   │   │   ├── user.py
│   │   │   ├── lead.py
│   │   │   ├── call.py
│   │   │   ├── feedback.py
│   │   │   └── transcription.py
│   │   ├── schemas/                # Pydantic schemas
│   │   │   ├── user.py
│   │   │   ├── lead.py
│   │   │   ├── call.py
│   │   │   └── analytics.py
│   │   ├── services/               # Business logic
│   │   │   ├── calling_service.py
│   │   │   ├── ai_service.py
│   │   │   ├── analytics_service.py
│   │   │   └── lead_service.py
│   │   ├── tasks/                  # Celery tasks
│   │   │   ├── transcription.py
│   │   │   ├── sentiment.py
│   │   │   └── analytics.py
│   │   └── main.py                 # FastAPI app entry
│   ├── alembic/                    # Database migrations
│   ├── tests/                      # Unit & integration tests
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/             # Reusable components
│   │   │   └── Layout/
│   │   │       └── MainLayout.tsx  # Global layout
│   │   ├── pages/                  # Page components
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── CallerPage.tsx
│   │   │   ├── CallingWorkflowPage.tsx
│   │   │   ├── LeadsPage.tsx
│   │   │   └── AnalyticsPage.tsx
│   │   ├── services/               # API clients
│   │   │   └── api.ts
│   │   ├── config/                 # Configuration
│   │   │   └── api.ts
│   │   ├── store/                  # State management
│   │   │   ├── authStore.ts
│   │   │   └── themeStore.ts
│   │   ├── index.css               # Global styles
│   │   ├── App.tsx                 # Main app component
│   │   └── main.tsx                # React entry
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── Dockerfile
├── docker-compose.yml              # Multi-container orchestration
├── nginx/                          # Nginx configuration
├── .env.example                    # Environment template
└── README.md                       # This file
```

---

## 🚀 Setup & Installation

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.11+
- **PostgreSQL** 15+
- **Redis** 7+ (optional, for full features)
- **Docker** & Docker Compose (for containerized setup)

### Option 1: Docker Setup (Recommended)

```bash
# 1. Clone the repository
git clone <repository-url>
cd ManualCallingSystem

# 2. Create environment file
cp .env.example .env
# Edit .env with your configuration

# 3. Build and start all services
docker-compose up -d

# 4. Run database migrations
docker-compose exec backend alembic upgrade head

# 5. Access the application
# Frontend: http://localhost:5173
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Option 2: Manual Setup

#### Backend Setup

```bash
# 1. Navigate to backend directory
cd backend

# 2. Create virtual environment
python -m venv venv

# 3. Activate virtual environment
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Set up PostgreSQL database
# Create database: manual_calling_system
createdb manual_calling_system

# 6. Run migrations
alembic upgrade head

# 7. Start the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend Setup

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Access at http://localhost:5173
```

### Environment Variables

Create a `.env` file in the project root:

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/manual_calling_system

# Redis (optional)
REDIS_URL=redis://localhost:6379/0

# JWT Secret
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Frontend API URL
VITE_API_URL=http://localhost:8000

# AI Services (optional)
OPENAI_API_KEY=your-openai-key
ASSEMBLYAI_API_KEY=your-assemblyai-key

# Calling Service (optional)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
```

---

## 📡 API Endpoints

### Authentication

```http
POST /api/v1/auth/register
Request:
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "full_name": "Full Name"
}

Response: 201 Created
{
  "id": 1,
  "username": "username",
  "email": "user@example.com",
  "created_at": "2024-01-01T10:00:00Z"
}
```

```http
POST /api/v1/auth/login
Request (form-data):
username=username&password=password123

Response: 200 OK
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer"
}
```

### Dashboard

```http
GET /api/v1/dashboard/stats
Headers: Authorization: Bearer <token>

Response: 200 OK
{
  "total_calls": 150,
  "completed_calls": 120,
  "pending_calls": 30,
  "total_leads": 500
}
```

### Leads Management

```http
# Get all leads
GET /api/v1/leads?search=&status=&priority=
Headers: Authorization: Bearer <token>

Response:
{
  "leads": [...],
  "total": 100
}
```

```http
# Create lead
POST /api/v1/leads
Headers: Authorization: Bearer <token>
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "company": "Acme Corp",
  "status": "new",
  "priority": "high"
}
```

```http
# Update lead
PUT /api/v1/leads/{id}

# Delete lead
DELETE /api/v1/leads/{id}

# Bulk delete
POST /api/v1/leads/bulk-delete
{ "ids": [1, 2, 3] }
```

```http
# Upload leads
POST /api/v1/leads/upload
Content-Type: multipart/form-data
file: <csv/excel file>

# Export leads
GET /api/v1/leads/export?format=csv
```

### Calling Operations

```http
POST /api/v1/calls/initiate
{
  "lead_id": 123
}

GET /api/v1/calls/current
GET /api/v1/calls/next-lead
POST /api/v1/calls/next
GET /api/v1/calls/recent
```

### Feedback

```http
POST /api/v1/feedback
{
  "call_id": 456,
  "lead_status": "interested",
  "interest_level": 4,
  "notes": "Customer wants pricing info",
  "next_action": "Send proposal"
}
```

### Analytics

```http
GET /api/v1/analytics/dashboard
GET /api/v1/analytics/trends
GET /api/v1/analytics/performance
GET /api/v1/analytics/top-performers
```

---

## 🗄️ Database Schema

### Entity Relationship Diagram

```
Users ──< Calls >── Leads
           │
           ├── Feedback
           └── Transcriptions
```

### Key Tables

#### 1. **users**
```sql
id              SERIAL PRIMARY KEY
email           VARCHAR UNIQUE NOT NULL
username        VARCHAR UNIQUE NOT NULL
password_hash   VARCHAR NOT NULL
full_name       VARCHAR
role            VARCHAR DEFAULT 'caller'
is_active       BOOLEAN DEFAULT TRUE
created_at      TIMESTAMP DEFAULT NOW()
```

#### 2. **leads**
```sql
id              SERIAL PRIMARY KEY
first_name      VARCHAR
last_name       VARCHAR
email           VARCHAR
phone           VARCHAR NOT NULL
company         VARCHAR
position        VARCHAR
status          VARCHAR DEFAULT 'new'
priority        VARCHAR DEFAULT 'medium'
source          VARCHAR
address         VARCHAR
city            VARCHAR
country         VARCHAR
notes           TEXT
attempts        INTEGER DEFAULT 0
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

#### 3. **calls**
```sql
id                  SERIAL PRIMARY KEY
caller_id           INTEGER REFERENCES users(id)
lead_id             INTEGER REFERENCES leads(id)
status              VARCHAR DEFAULT 'pending'
duration            INTEGER
call_sid            VARCHAR
recording_url       VARCHAR
feedback_submitted  BOOLEAN DEFAULT FALSE
initiated_at        TIMESTAMP
completed_at        TIMESTAMP
created_at          TIMESTAMP DEFAULT NOW()
```

#### 4. **feedback**
```sql
id              SERIAL PRIMARY KEY
call_id         INTEGER REFERENCES calls(id) UNIQUE
lead_status     VARCHAR NOT NULL
interest_level  INTEGER
notes           TEXT NOT NULL
next_action     VARCHAR
sentiment       VARCHAR
ai_summary      TEXT
created_at      TIMESTAMP DEFAULT NOW()
```

---

## 🎨 Frontend Pages

### 1. **Dashboard Page**
- **Route**: `/dashboard`
- **Features**:
  - Real-time KPI cards (Total Calls, Completed, Pending, Total Leads)
  - Quick action buttons to other pages
  - Performance overview with progress indicators
  - Auto-refreshes every 30 seconds
  - Gradient backgrounds with glassmorphism

### 2. **Calling Workflow Page**
- **Route**: `/calling`
- **Features**:
  - CSV/Excel file upload with validation
  - Lead preview table
  - Session management (start, pause, end)
  - Active call interface with timer
  - Feedback form (mandatory)
  - Auto-trigger next call

### 3. **Caller Interface Page**
- **Route**: `/caller`
- **Features**:
  - Current call display
  - Customer information card
  - Call controls
  - Real-time status updates
  - Feedback submission modal

### 4. **Leads Management Page**
- **Route**: `/leads`
- **Features**:
  - Full CRUD operations
  - Advanced search & filtering
  - Bulk actions (delete, export)
  - Import from CSV/Excel
  - Export to CSV/Excel/PDF
  - Priority and status management
  - Detail drawer view

### 5. **Analytics & Reports Page**
- **Route**: `/analytics`
- **Features**:
  - Interactive charts (Recharts)
  - KPI statistics
  - Call trends (Area/Line/Bar charts)
  - Performance by hour
  - Top performers leaderboard
  - Recent calls table
  - Export capabilities

### 6. **Login/Register Pages**
- **Routes**: `/login`, `/register`
- **Features**:
  - JWT authentication
  - Form validation
  - Remember me functionality
  - Password strength indicator
  - Error handling

### Common UI/UX Features
- ✨ **Dark/Light Mode** toggle
- 📱 **Fully Responsive** (mobile, tablet, desktop)
- 🎨 **Premium Design** with gradients and glassmorphism
- ⚡ **Fast Navigation** with React Router
- 🔄 **Loading States** with spinners
- ❌ **Error Handling** with user-friendly messages
- 🎯 **Empty States** with helpful CTAs

---

## 🔒 Authentication

### JWT-Based Authentication Flow

```
1. User submits credentials → POST /auth/login
2. Backend validates → Generates JWT token
3. Frontend stores token → localStorage
4. All API requests include → Authorization: Bearer <token>
5. Backend verifies token → Grants access
6. Token expires → User logs out automatically
```

### Security Features
- Password hashing with **bcrypt**
- JWT token expiration (30 minutes default)
- Automatic token refresh
- Role-based access control
- Protected routes in frontend
- CORS configuration
- SQL injection prevention (SQLAlchemy ORM)
- Input validation (Pydantic)

---

## 🐳 Deployment

### Docker Compose Deployment

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: manual_calling_system
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000
    volumes:
      - ./backend:/app
    ports:
      - "8000:8000"
    depends_on:
      - postgres
      - redis
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/manual_calling_system
      REDIS_URL: redis://redis:6379/0

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend

volumes:
  postgres_data:
```

### Production Deployment Checklist

- [ ] Set strong `SECRET_KEY`
- [ ] Use production database (managed PostgreSQL)
- [ ] Enable SSL/HTTPS
- [ ] Configure CORS for production domain
- [ ] Set up CDN for frontend
- [ ] Enable logging and monitoring
- [ ] Configure backup strategy
- [ ] Set up CI/CD pipeline
- [ ] Enable rate limiting
- [ ] Configure firewall rules

---

## 🧪 Testing

### Backend Testing

```bash
cd backend
pytest
pytest --cov=app tests/
```

### Frontend Testing

```bash
cd frontend
npm test
npm run test:coverage
```

---

## 📊 Performance Optimization

- **Database Indexing** on frequently queried columns
- **Redis Caching** for session and analytics
- **Pagination** for large datasets
- **Code Splitting** in React
- **Lazy Loading** for heavy components
- **API Response Compression**
- **Background Jobs** for AI processing

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📝 License

MIT License - See LICENSE file for details

---

## 📞 Support

For issues and questions:
- Open a GitHub issue
- Contact: support@example.com

---

## 🎯 Quick Start Guide

### For Developers

```bash
# 1. Clone and setup
git clone <repo>
cd ManualCallingSystem

# 2. Backend
cd backend
python -m venv venv
.\venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev

# 4. Access
# Frontend: http://localhost:5173
# Backend: http://localhost:8000/docs
```

### For Production

```bash
# 1. Docker deployment
docker-compose up -d

# 2. Run migrations
docker-compose exec backend alembic upgrade head

# 3. Access
# App: http://your-domain.com
```

---

## 🌟 Key Highlights

✅ **Production-Ready** - No mock data, real API integration  
✅ **Fully Responsive** - Works on all devices  
✅ **Premium UI** - Modern, beautiful design  
✅ **Type-Safe** - Full TypeScript support  
✅ **Well-Documented** - Comprehensive documentation  
✅ **Scalable** - Built for growth  
✅ **Secure** - Industry-standard security  
✅ **Fast** - Optimized performance  

---

**Built with ❤️ by the Development Team**

*Last Updated: February 2026*
