"""
Celery background tasks for async processing
"""
from celery import Task
from app.tasks.celery_app import celery_app
from app.core.database import SessionLocal
from app.models import Call, Feedback, Transcription, Analytics
from app.services.ai_service import TranscriptionService, SentimentAnalysisService, SummarizationService
from app.services.calling_service import CallingService
from sqlalchemy import func
from datetime import datetime, timedelta
import logging
import os

logger = logging.getLogger(__name__)


class DatabaseTask(Task):
    """Base task with database session"""
    _db = None
    
    @property
    def db(self):
        if self._db is None:
            self._db = SessionLocal()
        return self._db
    
    def after_return(self, *args, **kwargs):
        if self._db is not None:
            self._db.close()
            self._db = None


@celery_app.task(base=DatabaseTask, bind=True)
def process_call_recording(self, call_id: int):
    """
    Process call recording:
    1. Download recording from provider
    2. Transcribe audio
    3. Analyze sentiment
    4. Store results
    
    Args:
        call_id: ID of the call to process
    """
    try:
        db = self.db
        call = db.query(Call).filter(Call.id == call_id).first()
        
        if not call:
            logger.error(f"Call {call_id} not found")
            return
        
        if not call.recording_url:
            logger.warning(f"No recording URL for call {call_id}")
            return
        
        # Download recording
        calling_service = CallingService()
        recording_path = os.path.join(
            "/app/storage/recordings",
            f"call_{call_id}_{call.call_sid}.mp3"
        )
        
        os.makedirs(os.path.dirname(recording_path), exist_ok=True)
        
        success = calling_service.download_recording(call.recording_url, recording_path)
        
        if success:
            call.recording_path = recording_path
            db.commit()
            
            # Trigger transcription
            transcribe_call.delay(call_id)
        else:
            logger.error(f"Failed to download recording for call {call_id}")
    
    except Exception as e:
        logger.error(f"Error processing call recording {call_id}: {str(e)}")
        raise


@celery_app.task(base=DatabaseTask, bind=True)
def transcribe_call(self, call_id: int):
    """
    Transcribe call audio
    
    Args:
        call_id: ID of the call to transcribe
    """
    try:
        db = self.db
        call = db.query(Call).filter(Call.id == call_id).first()
        
        if not call or not call.recording_path:
            logger.error(f"Call {call_id} not found or no recording path")
            return
        
        # Check if transcription already exists
        existing = db.query(Transcription).filter(
            Transcription.call_id == call_id
        ).first()
        
        if existing:
            logger.info(f"Transcription already exists for call {call_id}")
            return
        
        # Transcribe
        transcription_service = TranscriptionService()
        result = transcription_service.transcribe_audio(call.recording_path)
        
        # Store transcription
        transcription = Transcription(
            call_id=call_id,
            full_text=result['text'],
            segments=result.get('segments', []),
            provider=result['provider'],
            confidence=result.get('confidence'),
            language=result.get('language', 'en'),
            processing_time=0,  # Could track this
            word_count=len(result['text'].split())
        )
        
        db.add(transcription)
        db.commit()
        
        logger.info(f"Transcription completed for call {call_id}")
    
    except Exception as e:
        logger.error(f"Error transcribing call {call_id}: {str(e)}")
        raise


@celery_app.task(base=DatabaseTask, bind=True)
def analyze_feedback_sentiment(self, feedback_id: int):
    """
    Analyze sentiment of feedback
    
    Args:
        feedback_id: ID of the feedback to analyze
    """
    try:
        db = self.db
        feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
        
        if not feedback or not feedback.notes:
            logger.warning(f"Feedback {feedback_id} not found or no notes")
            return
        
        # Analyze sentiment
        sentiment_service = SentimentAnalysisService()
        result = sentiment_service.analyze_sentiment(feedback.notes, method="vader")
        
        # Update feedback
        feedback.sentiment = result['sentiment']
        feedback.sentiment_score = result['score']
        
        db.commit()
        
        logger.info(f"Sentiment analysis completed for feedback {feedback_id}: {result['sentiment']}")
    
    except Exception as e:
        logger.error(f"Error analyzing sentiment for feedback {feedback_id}: {str(e)}")
        raise


@celery_app.task(base=DatabaseTask, bind=True)
def generate_feedback_summary(self, feedback_id: int):
    """
    Generate AI summary of feedback
    
    Args:
        feedback_id: ID of the feedback to summarize
    """
    try:
        db = self.db
        feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
        
        if not feedback or not feedback.notes:
            logger.warning(f"Feedback {feedback_id} not found or no notes")
            return
        
        # Get transcription if available
        call = feedback.call
        transcription_text = None
        if call:
            transcription = db.query(Transcription).filter(
                Transcription.call_id == call.id
            ).first()
            if transcription:
                transcription_text = transcription.full_text
        
        # Generate summary
        summarization_service = SummarizationService()
        result = summarization_service.summarize_text(feedback.notes)
        
        # Update feedback
        feedback.ai_summary = result['summary']
        feedback.key_points = result.get('key_points', [])
        
        db.commit()
        
        logger.info(f"Summary generated for feedback {feedback_id}")
    
    except Exception as e:
        logger.error(f"Error generating summary for feedback {feedback_id}: {str(e)}")
        raise


@celery_app.task(base=DatabaseTask, bind=True)
def update_analytics(self):
    """
    Update pre-aggregated analytics table
    
    This runs periodically to compute analytics metrics
    """
    try:
        db = self.db
        today = datetime.now().date()
        
        # Get all unique dates with calls
        dates = db.query(func.date(Call.initiated_at).label('date')).distinct().all()
        
        for (date_value,) in dates:
            # Skip if already processed today
            existing = db.query(Analytics).filter(
                Analytics.date == date_value
            ).first()
            
            if existing and date_value != today:
                continue
            
            # Compute metrics for this date
            calls_query = db.query(Call).filter(
                func.date(Call.initiated_at) == date_value
            )
            
            total_calls = calls_query.count()
            completed_calls = calls_query.filter(Call.status == "completed").count()
            failed_calls = calls_query.filter(Call.status.in_(["failed", "no_answer", "busy"])).count()
            
            # Duration stats
            avg_duration = db.query(func.avg(Call.duration)).filter(
                func.date(Call.initiated_at) == date_value,
                Call.duration.isnot(None)
            ).scalar() or 0
            
            total_duration = db.query(func.sum(Call.duration)).filter(
                func.date(Call.initiated_at) == date_value,
                Call.duration.isnot(None)
            ).scalar() or 0
            
            # Create or update analytics record
            if existing:
                analytics = existing
            else:
                analytics = Analytics(date=date_value)
            
            analytics.total_calls = total_calls
            analytics.completed_calls = completed_calls
            analytics.failed_calls = failed_calls
            analytics.total_duration = int(total_duration)
            analytics.avg_duration = float(avg_duration)
            analytics.updated_at = datetime.utcnow()
            
            if not existing:
                db.add(analytics)
        
        db.commit()
        logger.info("Analytics update completed")
    
    except Exception as e:
        logger.error(f"Error updating analytics: {str(e)}")
        raise
