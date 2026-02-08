"""
Celery application configuration
"""
from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "calling_system",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=['app.tasks.celery_tasks']
)

# Celery configuration
celery_app.conf.update(
    task_track_started=settings.CELERY_TASK_TRACK_STARTED,
    task_time_limit=settings.CELERY_TASK_TIME_LIMIT,
    worker_prefetch_multiplier=settings.CELERY_WORKER_PREFETCH_MULTIPLIER,
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    result_expires=3600,  # 1 hour
    timezone='UTC',
    enable_utc=True,
)

# Periodic tasks configuration (optional)
celery_app.conf.beat_schedule = {
    'update-analytics-hourly': {
        'task': 'app.tasks.celery_tasks.update_analytics',
        'schedule': 3600.0,  # Every hour
    },
}

if __name__ == '__main__':
    celery_app.start()
