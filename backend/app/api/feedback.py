"""
Feedback API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import Call, Feedback, User, Lead, CallStatus
from app.schemas import FeedbackCreate, FeedbackResponse
# from app.tasks.celery_tasks import analyze_feedback_sentiment, generate_feedback_summary  # Disabled for minimal install

router = APIRouter()


@router.post("/", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
async def submit_feedback(
    feedback_data: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submit feedback for a completed call
    
    This is a CRITICAL endpoint that:
    1. Validates the call exists and belongs to current user
    2. Ensures feedback hasn't already been submitted
    3. Creates feedback record
    4. Updates lead status based on feedback
    5. Marks call as feedback_submitted
    6. Triggers AI analysis (sentiment + summarization) in background
    
    Args:
        feedback_data: Feedback submission data
        db: Database session
        current_user: Authenticated caller
    
    Returns:
        Feedback record
    """
    # Get call
    call = db.query(Call).filter(Call.id == feedback_data.call_id).first()
    
    if not call:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call not found"
        )
    
    # Verify ownership
    if call.caller_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to submit feedback for this call"
        )
    
    # Check if call is completed
    if call.status != CallStatus.COMPLETED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only submit feedback for completed calls"
        )
    
    # Check if feedback already exists
    existing_feedback = db.query(Feedback).filter(
        Feedback.call_id == feedback_data.call_id
    ).first()
    
    if existing_feedback:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Feedback already submitted for this call"
        )
    
    # Create feedback
    new_feedback = Feedback(
        call_id=feedback_data.call_id,
        lead_status=feedback_data.lead_status,
        interest_level=feedback_data.interest_level,
        notes=feedback_data.notes,
        next_action=feedback_data.next_action,
        schedule_followup=feedback_data.schedule_followup,
        followup_date=feedback_data.followup_date,
        submitted_at=datetime.utcnow()
    )
    
    db.add(new_feedback)
    
    # Update call
    call.feedback_submitted = True
    
    # Update lead status based on feedback
    lead = call.lead
    lead.status = feedback_data.lead_status
    
    if feedback_data.schedule_followup and feedback_data.followup_date:
        lead.next_followup = feedback_data.followup_date
    
    db.commit()
    db.refresh(new_feedback)
    
    # Trigger AI analysis in background - DISABLED
    # if feedback_data.notes:
    #     analyze_feedback_sentiment.delay(new_feedback.id)
    #     generate_feedback_summary.delay(new_feedback.id)
    
    return new_feedback


@router.get("/{feedback_id}", response_model=FeedbackResponse)
async def get_feedback(
    feedback_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get feedback by ID"""
    feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Feedback not found"
        )
    
    # Check authorization
    call = feedback.call
    if call.caller_id != current_user.id and current_user.role not in ["admin", "manager"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this feedback"
        )
    
    return feedback


@router.get("/call/{call_id}", response_model=FeedbackResponse)
async def get_feedback_by_call(
    call_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get feedback for a specific call"""
    feedback = db.query(Feedback).filter(Feedback.call_id == call_id).first()
    
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Feedback not found for this call"
        )
    
    # Check authorization
    call = feedback.call
    if call.caller_id != current_user.id and current_user.role not in ["admin", "manager"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this feedback"
        )
    
    return feedback
