"""
Analytics API endpoints - Real-time dashboard metrics
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from datetime import datetime, timedelta
from typing import List
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import Call, Lead, Feedback, User, CallStatus, LeadStatus, SentimentType
from app.schemas import (
    DashboardMetrics,
    CallsPerDayResponse,
    ConversionMetrics,
    CallerProductivity
)

router = APIRouter()


@router.get("/dashboard", response_model=DashboardMetrics)
async def get_dashboard_metrics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get comprehensive dashboard metrics
    
    Returns:
        - Calls today
        - Avg duration
        - Conversion rate
        - Weekly stats
        - Sentiment distribution
    """
    today = datetime.now().date()
    week_ago = today - timedelta(days=7)
    
    # Today's calls
    today_calls = db.query(Call).filter(
        func.date(Call.initiated_at) == today
    )
    
    if current_user.role == "caller":
        today_calls = today_calls.filter(Call.caller_id == current_user.id)
    
    total_calls_today = today_calls.count()
    completed_calls_today = today_calls.filter(
        Call.status == CallStatus.COMPLETED
    ).count()
    
    # Average duration today
    avg_duration_result = today_calls.filter(
        Call.duration.isnot(None)
    ).with_entities(func.avg(Call.duration)).scalar()
    avg_duration_today = float(avg_duration_result or 0)
    
    # Conversion rate today
    conversions_today = db.query(Feedback).join(Call).filter(
        func.date(Call.initiated_at) == today,
        Feedback.lead_status == LeadStatus.CONVERTED
    )
    
    if current_user.role == "caller":
        conversions_today = conversions_today.filter(Call.caller_id == current_user.id)
    
    conversions_count = conversions_today.count()
    conversion_rate_today = (conversions_count / total_calls_today * 100) if total_calls_today > 0 else 0
    
    # Week stats
    week_calls = db.query(Call).filter(
        func.date(Call.initiated_at) >= week_ago
    )
    
    if current_user.role == "caller":
        week_calls = week_calls.filter(Call.caller_id == current_user.id)
    
    total_calls_week = week_calls.count()
    avg_calls_per_day = total_calls_week / 7
    
    # Total conversions
    total_conversions_query = db.query(Feedback).join(Call).filter(
        Feedback.lead_status == LeadStatus.CONVERTED
    )
    
    if current_user.role == "caller":
        total_conversions_query = total_conversions_query.filter(
            Call.caller_id == current_user.id
        )
    
    total_conversions = total_conversions_query.count()
    
    # Sentiment distribution
    sentiment_query = db.query(
        Feedback.sentiment,
        func.count(Feedback.id)
    ).join(Call)
    
    if current_user.role == "caller":
        sentiment_query = sentiment_query.filter(Call.caller_id == current_user.id)
    
    sentiment_results = sentiment_query.group_by(Feedback.sentiment).all()
    
    sentiment_distribution = {
        "positive": 0,
        "neutral": 0,
        "negative": 0
    }
    
    for sentiment, count in sentiment_results:
        if sentiment:
            sentiment_distribution[sentiment.value] = count
    
    return {
        "total_calls_today": total_calls_today,
        "completed_calls_today": completed_calls_today,
        "avg_duration_today": avg_duration_today,
        "conversion_rate_today": conversion_rate_today,
        "total_calls_week": total_calls_week,
        "avg_calls_per_day": avg_calls_per_day,
        "total_conversions": total_conversions,
        "sentiment_distribution": sentiment_distribution
    }


@router.get("/calls-per-day", response_model=List[CallsPerDayResponse])
async def get_calls_per_day(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get calls per day for the last N days
    
    Args:
        days: Number of days to retrieve (default: 30)
    """
    start_date = datetime.now().date() - timedelta(days=days)
    
    # Query calls grouped by date
    query = db.query(
        func.date(Call.initiated_at).label('date'),
        func.count(Call.id).label('total_calls'),
        func.sum(case((Call.status == CallStatus.COMPLETED, 1), else_=0)).label('completed_calls'),
        func.sum(case((Call.status == CallStatus.FAILED, 1), else_=0)).label('failed_calls')
    ).filter(
        func.date(Call.initiated_at) >= start_date
    )
    
    if current_user.role == "caller":
        query = query.filter(Call.caller_id == current_user.id)
    
    results = query.group_by(func.date(Call.initiated_at)).all()
    
    return [
        {
            "date": str(row.date),
            "total_calls": row.total_calls or 0,
            "completed_calls": row.completed_calls or 0,
            "failed_calls": row.failed_calls or 0
        }
        for row in results
    ]


@router.get("/conversion-rate", response_model=ConversionMetrics)
async def get_conversion_metrics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get conversion metrics and lead status breakdown"""
    
    # Total leads
    leads_query = db.query(Lead)
    
    if current_user.role == "caller":
        # Get leads that this caller has contacted
        leads_query = leads_query.join(Call).filter(Call.caller_id == current_user.id)
    
    total_leads = leads_query.distinct(Lead.id).count()
    
    # Contacted leads
    contacted_leads = leads_query.filter(
        Lead.status != LeadStatus.PENDING
    ).distinct(Lead.id).count()
    
    # Converted leads
    converted_leads = leads_query.filter(
        Lead.status == LeadStatus.CONVERTED
    ).distinct(Lead.id).count()
    
    # Conversion rate
    conversion_rate = (converted_leads / contacted_leads * 100) if contacted_leads > 0 else 0
    
    # Status breakdown
    status_query = db.query(
        Lead.status,
        func.count(Lead.id)
    )
    
    if current_user.role == "caller":
        status_query = status_query.join(Call).filter(Call.caller_id == current_user.id)
    
    status_results = status_query.group_by(Lead.status).all()
    
    by_status = {status.value: count for status, count in status_results}
    
    return {
        "total_leads": total_leads,
        "contacted_leads": contacted_leads,
        "converted_leads": converted_leads,
        "conversion_rate": conversion_rate,
        "by_status": by_status
    }


@router.get("/caller-productivity", response_model=List[CallerProductivity])
async def get_caller_productivity(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get productivity metrics for all callers
    
    Only accessible by admin/manager roles
    Returns each caller's statistics
    """
    if current_user.role not in ["admin", "manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Get all callers
    callers = db.query(User).filter(User.role == "caller").all()
    
    productivity_data = []
    
    for caller in callers:
        # Get call statistics
        total_calls = db.query(Call).filter(Call.caller_id == caller.id).count()
        
        completed_calls = db.query(Call).filter(
            Call.caller_id == caller.id,
            Call.status == CallStatus.COMPLETED
        ).count()
        
        # Average duration
        avg_duration = db.query(func.avg(Call.duration)).filter(
            Call.caller_id == caller.id,
            Call.duration.isnot(None)
        ).scalar() or 0
        
        # Conversions
        conversions = db.query(Feedback).join(Call).filter(
            Call.caller_id == caller.id,
            Feedback.lead_status == LeadStatus.CONVERTED
        ).count()
        
        # Calls per hour (approximate based on working hours)
        # Assuming 8-hour workday
        working_days = db.query(func.date(Call.initiated_at)).filter(
            Call.caller_id == caller.id
        ).distinct().count()
        
        calls_per_hour = (total_calls / (working_days * 8)) if working_days > 0 else 0
        
        productivity_data.append({
            "caller_id": caller.id,
            "caller_name": caller.full_name or caller.username,
            "total_calls": total_calls,
            "completed_calls": completed_calls,
            "avg_duration": float(avg_duration),
            "conversions": conversions,
            "calls_per_hour": calls_per_hour
        })
    
    return productivity_data


@router.get("/sentiment-analysis")
async def get_sentiment_analysis(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get sentiment analysis for feedback over time"""
    start_date = datetime.now().date() - timedelta(days=days)
    
    query = db.query(
        func.date(Feedback.submitted_at).label('date'),
        Feedback.sentiment,
        func.count(Feedback.id).label('count'),
        func.avg(Feedback.sentiment_score).label('avg_score')
    ).join(Call).filter(
        func.date(Feedback.submitted_at) >= start_date
    )
    
    if current_user.role == "caller":
        query = query.filter(Call.caller_id == current_user.id)
    
    results = query.group_by(
        func.date(Feedback.submitted_at),
        Feedback.sentiment
    ).all()
    
    # Organize by date
    sentiment_by_date = {}
    for row in results:
        date_str = str(row.date)
        if date_str not in sentiment_by_date:
            sentiment_by_date[date_str] = {
                "positive": 0,
                "neutral": 0,
                "negative": 0,
                "avg_score": 0
            }
        
        if row.sentiment:
            sentiment_by_date[date_str][row.sentiment.value] = row.count
            sentiment_by_date[date_str]["avg_score"] = float(row.avg_score or 0)
    
    return sentiment_by_date
