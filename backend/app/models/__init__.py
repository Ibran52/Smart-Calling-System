"""
Database models for the AI Calling System
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text, Float, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
import enum

Base = declarative_base()


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    CALLER = "caller"
    MANAGER = "manager"


class LeadStatus(str, enum.Enum):
    PENDING = "pending"
    CONTACTED = "contacted"
    INTERESTED = "interested"
    NOT_INTERESTED = "not_interested"
    CALLBACK = "callback"
    CONVERTED = "converted"
    INVALID = "invalid"


class CallStatus(str, enum.Enum):
    INITIATED = "initiated"
    RINGING = "ringing"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    NO_ANSWER = "no_answer"
    BUSY = "busy"


class SentimentType(str, enum.Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"


class User(Base):
    """User model for authentication and caller management"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    full_name = Column(String(255))
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.CALLER)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    phone_number = Column(String(20))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = Column(DateTime)

    # Relationships
    calls = relationship("Call", back_populates="caller")
    campaigns = relationship("Campaign", back_populates="created_by_user")


class Lead(Base):
    """Customer lead information"""
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=True)
    
    # Contact Information
    first_name = Column(String(100))
    last_name = Column(String(100))
    email = Column(String(255), index=True)
    phone_number = Column(String(20), nullable=False, index=True)
    
    # Additional Information
    company = Column(String(255))
    job_title = Column(String(100))
    location = Column(String(255))
    
    # Lead Management
    status = Column(Enum(LeadStatus), default=LeadStatus.PENDING, index=True)
    priority = Column(Integer, default=0)  # Higher = more priority
    tags = Column(JSON)  # Flexible tags for categorization
    custom_fields = Column(JSON)  # Custom data from CSV
    
    # Tracking
    attempts = Column(Integer, default=0)
    last_contacted = Column(DateTime)
    next_followup = Column(DateTime)
    
    # Metadata
    source = Column(String(100))  # CSV filename or source
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    campaign = relationship("Campaign", back_populates="leads")
    calls = relationship("Call", back_populates="lead")


class Campaign(Base):
    """Calling campaign management"""
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    
    # Campaign Settings
    start_date = Column(DateTime)
    end_date = Column(DateTime)
    is_active = Column(Boolean, default=True)
    auto_dial = Column(Boolean, default=True)
    
    # Statistics
    total_leads = Column(Integer, default=0)
    completed_calls = Column(Integer, default=0)
    conversion_count = Column(Integer, default=0)
    
    # Metadata
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    created_by_user = relationship("User", back_populates="campaigns")
    leads = relationship("Lead", back_populates="campaign")
    calls = relationship("Call", back_populates="campaign")


class Call(Base):
    """Call records with detailed metadata"""
    __tablename__ = "calls"

    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign Keys
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False)
    caller_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"))
    
    # Call Details
    status = Column(Enum(CallStatus), default=CallStatus.INITIATED, index=True)
    direction = Column(String(20), default="outbound")  # outbound/inbound
    
    # Timing
    initiated_at = Column(DateTime, default=datetime.utcnow)
    started_at = Column(DateTime)
    ended_at = Column(DateTime)
    duration = Column(Integer)  # Duration in seconds
    
    # Call Provider Details
    call_sid = Column(String(255), unique=True)  # External API call ID
    recording_url = Column(String(500))
    recording_path = Column(String(500))  # Local storage path
    
    # Outcome
    answered = Column(Boolean, default=False)
    feedback_submitted = Column(Boolean, default=False)
    
    # Metadata
    call_metadata = Column(JSON)  # Additional provider-specific data
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    lead = relationship("Lead", back_populates="calls")
    caller = relationship("User", back_populates="calls")
    campaign = relationship("Campaign", back_populates="calls")
    feedback = relationship("Feedback", back_populates="call", uselist=False)
    transcription = relationship("Transcription", back_populates="call", uselist=False)


class Feedback(Base):
    """Post-call feedback from callers"""
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("calls.id"), unique=True, nullable=False)
    
    # Feedback Content
    lead_status = Column(Enum(LeadStatus), nullable=False)
    interest_level = Column(Integer)  # 1-5 scale
    notes = Column(Text)
    next_action = Column(String(255))  # callback, email, close, etc.
    
    # Follow-up
    schedule_followup = Column(Boolean, default=False)
    followup_date = Column(DateTime)
    
    # AI Analysis (populated by background tasks)
    sentiment = Column(Enum(SentimentType))
    sentiment_score = Column(Float)  # -1 to 1
    ai_summary = Column(Text)
    key_points = Column(JSON)  # Extracted key points
    
    # Metadata
    submitted_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    call = relationship("Call", back_populates="feedback")


class Transcription(Base):
    """AI-generated call transcriptions"""
    __tablename__ = "transcriptions"

    id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("calls.id"), unique=True, nullable=False)
    
    # Transcription Content
    full_text = Column(Text)
    segments = Column(JSON)  # Time-stamped segments
    
    # AI Provider Details
    provider = Column(String(50))  # openai, assemblyai, etc.
    confidence = Column(Float)
    language = Column(String(10), default="en")
    
    # Processing
    processing_time = Column(Float)  # Seconds
    word_count = Column(Integer)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    call = relationship("Call", back_populates="transcription")


class Analytics(Base):
    """Pre-aggregated analytics for fast dashboard loading"""
    __tablename__ = "analytics"

    id = Column(Integer, primary_key=True, index=True)
    
    # Dimensions
    date = Column(DateTime, index=True)
    caller_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=True)
    
    # Metrics
    total_calls = Column(Integer, default=0)
    completed_calls = Column(Integer, default=0)
    failed_calls = Column(Integer, default=0)
    total_duration = Column(Integer, default=0)  # Total seconds
    avg_duration = Column(Float, default=0.0)
    
    # Conversion Metrics
    conversions = Column(Integer, default=0)
    conversion_rate = Column(Float, default=0.0)
    
    # Sentiment Metrics
    positive_sentiment_count = Column(Integer, default=0)
    neutral_sentiment_count = Column(Integer, default=0)
    negative_sentiment_count = Column(Integer, default=0)
    avg_sentiment_score = Column(Float, default=0.0)
    
    # Productivity
    calls_per_hour = Column(Float, default=0.0)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
