"""
Pydantic schemas for request/response validation
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field, validator
from enum import Enum


# Enums
class UserRole(str, Enum):
    ADMIN = "admin"
    CALLER = "caller"
    MANAGER = "manager"


class LeadStatus(str, Enum):
    PENDING = "pending"
    CONTACTED = "contacted"
    INTERESTED = "interested"
    NOT_INTERESTED = "not_interested"
    CALLBACK = "callback"
    CONVERTED = "converted"
    INVALID = "invalid"


class CallStatus(str, Enum):
    INITIATED = "initiated"
    RINGING = "ringing"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    NO_ANSWER = "no_answer"
    BUSY = "busy"


class SentimentType(str, Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    role: UserRole = UserRole.CALLER


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    is_active: Optional[bool] = None


class UserResponse(UserBase):
    id: int
    is_active: bool
    is_verified: bool
    created_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True


# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Optional[UserResponse] = None


class TokenData(BaseModel):
    user_id: Optional[int] = None
    username: Optional[str] = None


class LoginRequest(BaseModel):
    username: str
    password: str


# Lead Schemas
class LeadBase(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone_number: str
    company: Optional[str] = None
    job_title: Optional[str] = None
    location: Optional[str] = None
    priority: int = 0
    tags: Optional[List[str]] = None
    custom_fields: Optional[Dict[str, Any]] = None


class LeadCreate(LeadBase):
    campaign_id: Optional[int] = None


class LeadUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone_number: Optional[str] = None
    company: Optional[str] = None
    status: Optional[LeadStatus] = None
    priority: Optional[int] = None
    tags: Optional[List[str]] = None
    next_followup: Optional[datetime] = None


class LeadResponse(LeadBase):
    id: int
    campaign_id: Optional[int] = None
    status: LeadStatus
    attempts: int
    last_contacted: Optional[datetime] = None
    next_followup: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Campaign Schemas
class CampaignBase(BaseModel):
    name: str
    description: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: bool = True
    auto_dial: bool = True


class CampaignCreate(CampaignBase):
    pass


class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    auto_dial: Optional[bool] = None


class CampaignResponse(CampaignBase):
    id: int
    total_leads: int
    completed_calls: int
    conversion_count: int
    created_by: int
    created_at: datetime

    class Config:
        from_attributes = True


# Call Schemas
class CallBase(BaseModel):
    lead_id: int
    campaign_id: Optional[int] = None


class CallCreate(CallBase):
    pass


class CallUpdate(BaseModel):
    status: Optional[CallStatus] = None
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    duration: Optional[int] = None
    answered: Optional[bool] = None


class CallResponse(CallBase):
    id: int
    caller_id: int
    status: CallStatus
    direction: str
    initiated_at: datetime
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    duration: Optional[int] = None
    call_sid: Optional[str] = None
    recording_url: Optional[str] = None
    answered: bool
    feedback_submitted: bool

    class Config:
        from_attributes = True


# Feedback Schemas
class FeedbackBase(BaseModel):
    lead_status: LeadStatus
    interest_level: Optional[int] = Field(None, ge=1, le=5)
    notes: Optional[str] = None
    next_action: Optional[str] = None
    schedule_followup: bool = False
    followup_date: Optional[datetime] = None


class FeedbackCreate(FeedbackBase):
    call_id: int


class FeedbackResponse(FeedbackBase):
    id: int
    call_id: int
    sentiment: Optional[SentimentType] = None
    sentiment_score: Optional[float] = None
    ai_summary: Optional[str] = None
    key_points: Optional[List[str]] = None
    submitted_at: datetime

    class Config:
        from_attributes = True


# Transcription Schemas
class TranscriptionSegment(BaseModel):
    text: str
    start: float
    end: float
    speaker: Optional[str] = None


class TranscriptionResponse(BaseModel):
    id: int
    call_id: int
    full_text: str
    segments: Optional[List[Dict[str, Any]]] = None
    provider: str
    confidence: Optional[float] = None
    language: str
    word_count: int
    created_at: datetime

    class Config:
        from_attributes = True


# Analytics Schemas
class DashboardMetrics(BaseModel):
    total_calls_today: int
    completed_calls_today: int
    avg_duration_today: float
    conversion_rate_today: float
    total_calls_week: int
    avg_calls_per_day: float
    total_conversions: int
    sentiment_distribution: Dict[str, int]


class CallsPerDayResponse(BaseModel):
    date: str
    total_calls: int
    completed_calls: int
    failed_calls: int


class ConversionMetrics(BaseModel):
    total_leads: int
    contacted_leads: int
    converted_leads: int
    conversion_rate: float
    by_status: Dict[str, int]


class CallerProductivity(BaseModel):
    caller_id: int
    caller_name: str
    total_calls: int
    completed_calls: int
    avg_duration: float
    conversions: int
    calls_per_hour: float


# File Upload Schemas
class FileUploadResponse(BaseModel):
    filename: str
    leads_imported: int
    campaign_id: Optional[int] = None
    errors: List[str] = []


# AI Service Schemas
class TranscriptionRequest(BaseModel):
    call_id: int
    provider: str = "openai"


class SentimentAnalysisRequest(BaseModel):
    call_id: int
    text: Optional[str] = None


class SentimentAnalysisResponse(BaseModel):
    sentiment: SentimentType
    score: float
    confidence: float
    details: Optional[Dict[str, float]] = None


class SummarizationRequest(BaseModel):
    call_id: int
    text: Optional[str] = None


class SummarizationResponse(BaseModel):
    summary: str
    key_points: List[str]
    action_items: List[str]


# Pagination
class PaginationParams(BaseModel):
    skip: int = 0
    limit: int = 100


class PaginatedResponse(BaseModel):
    total: int
    skip: int
    limit: int
    data: List[Any]
