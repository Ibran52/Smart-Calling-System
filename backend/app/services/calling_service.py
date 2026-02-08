"""
Calling service for integrating with external calling APIs (Twilio, Plivo, etc.)
"""
from typing import Dict, Optional
from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)


class CallingService:
    """
    Service for managing calls via external APIs
    
    Currently supports Twilio, but can be extended for other providers
    """
    
    def __init__(self):
        self.provider = settings.CALLING_API_PROVIDER
        
        if self.provider == "twilio":
            self.client = Client(
                settings.TWILIO_ACCOUNT_SID,
                settings.TWILIO_AUTH_TOKEN
            )
            self.from_number = settings.TWILIO_PHONE_NUMBER
        else:
            raise ValueError(f"Unsupported calling provider: {self.provider}")
    
    def initiate_call(
        self,
        to_number: str,
        from_number: Optional[str] = None,
        caller_name: Optional[str] = None
    ) -> Dict:
        """
        Initiate a call to a customer
        
        Args:
            to_number: Customer phone number
            from_number: Caller phone number (optional, uses default)
            caller_name: Name of caller for display
        
        Returns:
            Call details from provider
        """
        if not from_number:
            from_number = self.from_number
        
        try:
            if self.provider == "twilio":
                return self._twilio_initiate_call(to_number, from_number, caller_name)
            else:
                raise ValueError(f"Provider {self.provider} not implemented")
        
        except Exception as e:
            logger.error(f"Failed to initiate call: {str(e)}")
            raise
    
    def _twilio_initiate_call(
        self,
        to_number: str,
        from_number: str,
        caller_name: Optional[str]
    ) -> Dict:
        """Initiate call using Twilio"""
        try:
            call = self.client.calls.create(
                to=to_number,
                from_=from_number,
                # TwiML URL or application SID can be configured here
                # For now, using simple call connection
                url="http://demo.twilio.com/docs/voice.xml",  # Replace with your TwiML URL
                record=True,  # Enable recording
                status_callback=f"{settings.API_V1_PREFIX}/webhooks/twilio/status",
                status_callback_event=['initiated', 'ringing', 'answered', 'completed']
            )
            
            return {
                "call_sid": call.sid,
                "status": call.status,
                "direction": call.direction,
                "provider": "twilio",
                "to": to_number,
                "from": from_number
            }
        
        except TwilioRestException as e:
            logger.error(f"Twilio error: {e.msg}")
            raise Exception(f"Failed to initiate call: {e.msg}")
    
    def get_call_status(self, call_sid: str) -> Dict:
        """
        Get current status of a call
        
        Args:
            call_sid: External call ID
        
        Returns:
            Call status information
        """
        try:
            if self.provider == "twilio":
                call = self.client.calls(call_sid).fetch()
                return {
                    "call_sid": call.sid,
                    "status": call.status,
                    "duration": call.duration,
                    "start_time": call.start_time,
                    "end_time": call.end_time
                }
        except Exception as e:
            logger.error(f"Failed to get call status: {str(e)}")
            raise
    
    def get_recording_url(self, call_sid: str) -> Optional[str]:
        """
        Get recording URL for a call
        
        Args:
            call_sid: External call ID
        
        Returns:
            Recording URL or None
        """
        try:
            if self.provider == "twilio":
                recordings = self.client.recordings.list(call_sid=call_sid, limit=1)
                if recordings:
                    recording = recordings[0]
                    return f"https://api.twilio.com{recording.uri.replace('.json', '.mp3')}"
        except Exception as e:
            logger.error(f"Failed to get recording: {str(e)}")
        
        return None
    
    def download_recording(self, recording_url: str, save_path: str) -> bool:
        """
        Download call recording to local storage
        
        Args:
            recording_url: URL of the recording
            save_path: Local path to save file
        
        Returns:
            True if successful
        """
        try:
            import requests
            response = requests.get(recording_url, auth=(
                settings.TWILIO_ACCOUNT_SID,
                settings.TWILIO_AUTH_TOKEN
            ))
            
            if response.status_code == 200:
                with open(save_path, 'wb') as f:
                    f.write(response.content)
                return True
        except Exception as e:
            logger.error(f"Failed to download recording: {str(e)}")
        
        return False
    
    def hangup_call(self, call_sid: str) -> bool:
        """
        Terminate an active call
        
        Args:
            call_sid: External call ID
        
        Returns:
            True if successful
        """
        try:
            if self.provider == "twilio":
                call = self.client.calls(call_sid).update(status="completed")
                return call.status == "completed"
        except Exception as e:
            logger.error(f"Failed to hangup call: {str(e)}")
        
        return False
