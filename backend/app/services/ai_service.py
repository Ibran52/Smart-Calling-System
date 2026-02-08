"""
AI services for transcription, sentiment analysis, and summarization
"""
import openai
from typing import Dict, List, Optional
from textblob import TextBlob
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

# Initialize OpenAI
openai.api_key = settings.OPENAI_API_KEY

# Initialize VADER sentiment analyzer
vader_analyzer = SentimentIntensityAnalyzer()


class TranscriptionService:
    """Service for audio transcription"""
    
    @staticmethod
    async def transcribe_audio(audio_path: str, provider: str = "openai") -> Dict:
        """
        Transcribe audio file
        
        Args:
            audio_path: Path to audio file
            provider: AI provider (openai, assemblyai)
        
        Returns:
            Transcription result with text and metadata
        """
        try:
            if provider == "openai":
                return await TranscriptionService._transcribe_openai(audio_path)
            elif provider == "assemblyai":
                return await TranscriptionService._transcribe_assemblyai(audio_path)
            else:
                raise ValueError(f"Unsupported transcription provider: {provider}")
        
        except Exception as e:
            logger.error(f"Transcription failed: {str(e)}")
            raise
    
    @staticmethod
    async def _transcribe_openai(audio_path: str) -> Dict:
        """Transcribe using OpenAI Whisper"""
        try:
            with open(audio_path, "rb") as audio_file:
                transcript = openai.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    response_format="verbose_json"
                )
            
            return {
                "text": transcript.text,
                "language": transcript.language,
                "duration": transcript.duration,
                "segments": transcript.segments if hasattr(transcript, 'segments') else [],
                "provider": "openai",
                "confidence": 0.95  # OpenAI doesn't provide confidence
            }
        
        except Exception as e:
            logger.error(f"OpenAI transcription error: {str(e)}")
            raise
    
    @staticmethod
    async def _transcribe_assemblyai(audio_path: str) -> Dict:
        """Transcribe using AssemblyAI"""
        # Implementation for AssemblyAI
        # This would require uploading the file and polling for results
        import assemblyai as aai
        
        aai.settings.api_key = settings.ASSEMBLYAI_API_KEY
        transcriber = aai.Transcriber()
        
        transcript = transcriber.transcribe(audio_path)
        
        return {
            "text": transcript.text,
            "language": "en",
            "duration": transcript.audio_duration,
            "segments": transcript.words or [],
            "provider": "assemblyai",
            "confidence": transcript.confidence
        }


class SentimentAnalysisService:
    """Service for sentiment analysis"""
    
    @staticmethod
    def analyze_sentiment(text: str, method: str = "vader") -> Dict:
        """
        Analyze sentiment of text
        
        Args:
            text: Text to analyze
            method: Analysis method (vader, textblob, openai)
        
        Returns:
            Sentiment analysis results
        """
        if not text or not text.strip():
            return {
                "sentiment": "neutral",
                "score": 0.0,
                "confidence": 0.0,
                "details": {}
            }
        
        try:
            if method == "vader":
                return SentimentAnalysisService._analyze_vader(text)
            elif method == "textblob":
                return SentimentAnalysisService._analyze_textblob(text)
            elif method == "openai":
                return SentimentAnalysisService._analyze_openai(text)
            else:
                raise ValueError(f"Unsupported sentiment analysis method: {method}")
        
        except Exception as e:
            logger.error(f"Sentiment analysis failed: {str(e)}")
            return {
                "sentiment": "neutral",
                "score": 0.0,
                "confidence": 0.0,
                "details": {"error": str(e)}
            }
    
    @staticmethod
    def _analyze_vader(text: str) -> Dict:
        """Analyze using VADER"""
        scores = vader_analyzer.polarity_scores(text)
        
        # Determine sentiment
        compound = scores['compound']
        if compound >= 0.05:
            sentiment = "positive"
        elif compound <= -0.05:
            sentiment = "negative"
        else:
            sentiment = "neutral"
        
        return {
            "sentiment": sentiment,
            "score": compound,
            "confidence": abs(compound),
            "details": scores
        }
    
    @staticmethod
    def _analyze_textblob(text: str) -> Dict:
        """Analyze using TextBlob"""
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity
        subjectivity = blob.sentiment.subjectivity
        
        if polarity > 0.1:
            sentiment = "positive"
        elif polarity < -0.1:
            sentiment = "negative"
        else:
            sentiment = "neutral"
        
        return {
            "sentiment": sentiment,
            "score": polarity,
            "confidence": abs(polarity),
            "details": {
                "polarity": polarity,
                "subjectivity": subjectivity
            }
        }
    
    @staticmethod
    def _analyze_openai(text: str) -> Dict:
        """Analyze using OpenAI GPT"""
        try:
            response = openai.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": "You are a sentiment analysis expert. Analyze the sentiment of the given text and respond with a JSON object containing 'sentiment' (positive/neutral/negative), 'score' (-1 to 1), and 'reasoning'."
                    },
                    {
                        "role": "user",
                        "content": f"Analyze sentiment: {text}"
                    }
                ],
                temperature=0.3
            )
            
            # Parse response (would need proper JSON parsing)
            result = response.choices[0].message.content
            
            # Simplified - in production, parse JSON properly
            return {
                "sentiment": "neutral",  # Parse from result
                "score": 0.0,
                "confidence": 0.8,
                "details": {"analysis": result}
            }
        
        except Exception as e:
            logger.error(f"OpenAI sentiment analysis error: {str(e)}")
            raise


class SummarizationService:
    """Service for text summarization"""
    
    @staticmethod
    async def summarize_text(text: str, max_length: int = 150) -> Dict:
        """
        Summarize text using AI
        
        Args:
            text: Text to summarize
            max_length: Maximum length of summary
        
        Returns:
            Summary and key points
        """
        if not text or len(text) < 50:
            return {
                "summary": text,
                "key_points": [],
                "action_items": []
            }
        
        try:
            response = openai.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": """You are a call analysis expert. Summarize the call feedback and extract:
                        1. A concise summary
                        2. Key points discussed
                        3. Action items or next steps
                        
                        Respond in JSON format with keys: summary, key_points (array), action_items (array)"""
                    },
                    {
                        "role": "user",
                        "content": f"Analyze this call feedback:\n\n{text}"
                    }
                ],
                temperature=0.5,
                max_tokens=300
            )
            
            result = response.choices[0].message.content
            
            # In production, properly parse JSON
            # For now, return structured data
            lines = text.split('\n')
            
            return {
                "summary": result[:max_length] if len(result) > max_length else result,
                "key_points": [line.strip() for line in lines[:3] if line.strip()],
                "action_items": ["Follow up required", "Send information"]  # Extract from AI
            }
        
        except Exception as e:
            logger.error(f"Summarization failed: {str(e)}")
            return {
                "summary": text[:max_length],
                "key_points": [],
                "action_items": []
            }
    
    @staticmethod
    async def extract_key_insights(feedback_text: str, transcription: Optional[str] = None) -> List[str]:
        """
        Extract key insights from call feedback and transcription
        
        Args:
            feedback_text: Caller's feedback notes
            transcription: Optional call transcription
        
        Returns:
            List of key insights
        """
        combined_text = feedback_text
        if transcription:
            combined_text = f"Transcription: {transcription}\n\nFeedback: {feedback_text}"
        
        try:
            response = openai.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": "Extract 3-5 key insights from this call. Be concise and actionable."
                    },
                    {
                        "role": "user",
                        "content": combined_text
                    }
                ],
                temperature=0.5,
                max_tokens=200
            )
            
            insights_text = response.choices[0].message.content
            insights = [line.strip('- ').strip() for line in insights_text.split('\n') if line.strip()]
            
            return insights[:5]
        
        except Exception as e:
            logger.error(f"Insight extraction failed: {str(e)}")
            return []
