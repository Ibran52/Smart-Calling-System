"""
Leads management API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
# import pandas as pd  # Commented out for minimal install
import io
from datetime import datetime
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import Lead, User, Campaign
from app.schemas import LeadCreate, LeadUpdate, LeadResponse, LeadStatus, FileUploadResponse

router = APIRouter()


# TEMPORARILY DISABLED - Requires pandas
# @router.post("/upload", response_model=FileUploadResponse)
# async def upload_leads(
#     file: UploadFile = File(...),
#     campaign_id: int = None,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """Upload CSV/Excel file with customer leads"""
#     pass


@router.get("/", response_model=List[LeadResponse])
async def get_leads(
    skip: int = 0,
    limit: int = 100,
    status: LeadStatus = None,
    campaign_id: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get list of leads with optional filters
    
    Args:
        skip: Number of records to skip
        limit: Maximum number of records to return
        status: Filter by lead status
        campaign_id: Filter by campaign
        db: Database session
        current_user: Authenticated user
    
    Returns:
        List of leads
    """
    query = db.query(Lead)
    
    if status:
        query = query.filter(Lead.status == status)
    
    if campaign_id:
        query = query.filter(Lead.campaign_id == campaign_id)
    
    leads = query.offset(skip).limit(limit).all()
    return leads


@router.get("/{lead_id}", response_model=LeadResponse)
async def get_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get lead by ID"""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    return lead


@router.put("/{lead_id}", response_model=LeadResponse)
async def update_lead(
    lead_id: int,
    lead_data: LeadUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update lead information"""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    # Update fields
    for field, value in lead_data.model_dump(exclude_unset=True).items():
        setattr(lead, field, value)
    
    lead.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(lead)
    
    return lead


@router.delete("/{lead_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a lead"""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found"
        )
    
    db.delete(lead)
    db.commit()
    
    return None
