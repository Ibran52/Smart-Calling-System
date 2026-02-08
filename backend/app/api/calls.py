"""
Calling API endpoints - Main call management logic
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import Lead, User, Call, Campaign, CallStatus, LeadStatus
from app.schemas import CallCreate, CallResponse, CallStatus as CallStatusEnum
# from app.services.calling_service import CallingService  # Commented out for minimal install
# from app.tasks.celery_tasks import process_call_recording  # Commented out for minimal install

router = APIRouter()


# TEMPORARILY DISABLED - Requires twilio/calling_service
# @router.post("/initiate", response_model=CallResponse)
# async def initiate_call(call_data: CallCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
#     """Initiate a call to a lead - Requires Twilio"""
#     pass


@router.get("/current", response_model=Optional[CallResponse])
async def get_current_call(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get caller's current active call
    
    Returns the most recent call that hasn't been completed
    or doesn't have feedback submitted
    """
    current_call = db.query(Call).filter(
        Call.caller_id == current_user.id,
        Call.status.in_([CallStatus.INITIATED, CallStatus.RINGING, CallStatus.IN_PROGRESS])
    ).order_by(Call.initiated_at.desc()).first()
    
    if not current_call:
        # Check for completed calls without feedback
        current_call = db.query(Call).filter(
            Call.caller_id == current_user.id,
            Call.status == CallStatus.COMPLETED,
            Call.feedback_submitted == False
        ).order_by(Call.initiated_at.desc()).first()
    
    return current_call


@router.get("/next-lead", response_model=dict)
async def get_next_lead(
    campaign_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get next lead to call
    
    Returns the next available lead based on priority and status
    """
    query = db.query(Lead).filter(
        Lead.status.in_([LeadStatus.PENDING, LeadStatus.CALLBACK])
    )
    
    if campaign_id:
        query = query.filter(Lead.campaign_id == campaign_id)
    
    # Order by priority (highest first) and created_at
    next_lead = query.order_by(
        Lead.priority.desc(),
        Lead.created_at.asc()
    ).first()
    
    if not next_lead:
        return {"message": "No more leads to call", "lead": None}
    
    return {
        "message": "Next lead available",
        "lead": {
            "id": next_lead.id,
            "name": f"{next_lead.first_name or ''} {next_lead.last_name or ''}".strip(),
            "phone_number": next_lead.phone_number,
            "company": next_lead.company,
            "attempts": next_lead.attempts
        }
    }


@router.post("/next", response_model=CallResponse)
async def trigger_next_call(
    campaign_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Auto-trigger next call
    
    This is called automatically after feedback submission
    to start calling the next lead in the queue
    """
    # Check for pending feedback
    pending_call = db.query(Call).filter(
        Call.caller_id == current_user.id,
        Call.status == CallStatus.COMPLETED,
        Call.feedback_submitted == False
    ).first()
    
    if pending_call:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please submit feedback for previous call first"
        )
    
    # Get next lead
    query = db.query(Lead).filter(
        Lead.status.in_([LeadStatus.PENDING, LeadStatus.CALLBACK])
    )
    
    if campaign_id:
        query = query.filter(Lead.campaign_id == campaign_id)
    
    next_lead = query.order_by(
        Lead.priority.desc(),
        Lead.created_at.asc()
    ).first()
    
    if not next_lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No more leads to call"
        )
    
    # Initiate call
    call_data = CallCreate(lead_id=next_lead.id, campaign_id=campaign_id)
    return await initiate_call(call_data, db, current_user)


@router.get("/{call_id}", response_model=CallResponse)
async def get_call(
    call_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get call details by ID"""
    call = db.query(Call).filter(Call.id == call_id).first()
    
    if not call:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call not found"
        )
    
    # Only allow access to own calls (unless admin)
    if call.caller_id != current_user.id and current_user.role not in ["admin", "manager"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this call"
        )
    
    return call


@router.post("/{call_id}/complete", response_model=CallResponse)
async def complete_call(
    call_id: int,
    duration: int,
    answered: bool = True,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Mark call as completed
    
    This is typically called by a webhook from the calling provider
    or manually by the caller
    """
    call = db.query(Call).filter(Call.id == call_id).first()
    
    if not call:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Call not found"
        )
    
    call.status = CallStatus.COMPLETED
    call.ended_at = datetime.utcnow()
    call.duration = duration
    call.answered = answered
    
    db.commit()
    db.refresh(call)
    
    # Trigger background processing if call was answered
    # if answered and call.recording_url:
    #     process_call_recording.delay(call.id)  # Disabled - requires celery
    
    return call
