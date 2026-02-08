"""
Initial database schema

Revision ID: 001
Revises: 
Create Date: 2024-01-01

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    # Create users table
    op.create_table('users',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('username', sa.String(length=100), nullable=False),
        sa.Column('full_name', sa.String(length=255), nullable=True),
        sa.Column('hashed_password', sa.String(length=255), nullable=False),
        sa.Column('role', sa.String(length=20), nullable=False),
        sa.Column('is_active', sa.Boolean(), default=True),
        sa.Column('is_verified', sa.Boolean(), default=False),
        sa.Column('phone_number', sa.String(length=20), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.Column('last_login', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_users_email', 'users', ['email'], unique=True)
    op.create_index('ix_users_username', 'users', ['username'], unique=True)

    # Create campaigns table
    op.create_table('campaigns',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('start_date', sa.DateTime(), nullable=True),
        sa.Column('end_date', sa.DateTime(), nullable=True),
        sa.Column('is_active', sa.Boolean(), default=True),
        sa.Column('auto_dial', sa.Boolean(), default=True),
        sa.Column('total_leads', sa.Integer(), default=0),
        sa.Column('completed_calls', sa.Integer(), default=0),
        sa.Column('conversion_count', sa.Integer(), default=0),
        sa.Column('created_by', sa.Integer(), sa.ForeignKey('users.id')),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # Create leads table
    op.create_table('leads',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('campaign_id', sa.Integer(), sa.ForeignKey('campaigns.id'), nullable=True),
        sa.Column('first_name', sa.String(length=100), nullable=True),
        sa.Column('last_name', sa.String(length=100), nullable=True),
        sa.Column('email', sa.String(length=255), nullable=True),
        sa.Column('phone_number', sa.String(length=20), nullable=False),
        sa.Column('company', sa.String(length=255), nullable=True),
        sa.Column('job_title', sa.String(length=100), nullable=True),
        sa.Column('location', sa.String(length=255), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('priority', sa.Integer(), default=0),
        sa.Column('tags', postgresql.JSON(), nullable=True),
        sa.Column('custom_fields', postgresql.JSON(), nullable=True),
        sa.Column('attempts', sa.Integer(), default=0),
        sa.Column('last_contacted', sa.DateTime(), nullable=True),
        sa.Column('next_followup', sa.DateTime(), nullable=True),
        sa.Column('source', sa.String(length=100), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_leads_phone_number', 'leads', ['phone_number'])
    op.create_index('ix_leads_status', 'leads', ['status'])

    # Create calls table
    op.create_table('calls',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('lead_id', sa.Integer(), sa.ForeignKey('leads.id'), nullable=False),
        sa.Column('caller_id', sa.Integer(), sa.ForeignKey('users.id'), nullable=False),
        sa.Column('campaign_id', sa.Integer(), sa.ForeignKey('campaigns.id'), nullable=True),
        sa.Column('status', sa.String(length=50), nullable=False),
        sa.Column('direction', sa.String(length=20), default='outbound'),
        sa.Column('initiated_at', sa.DateTime(), nullable=False),
        sa.Column('started_at', sa.DateTime(), nullable=True),
        sa.Column('ended_at', sa.DateTime(), nullable=True),
        sa.Column('duration', sa.Integer(), nullable=True),
        sa.Column('call_sid', sa.String(length=255), nullable=True, unique=True),
        sa.Column('recording_url', sa.String(length=500), nullable=True),
        sa.Column('recording_path', sa.String(length=500), nullable=True),
        sa.Column('answered', sa.Boolean(), default=False),
        sa.Column('feedback_submitted', sa.Boolean(), default=False),
        sa.Column('metadata', postgresql.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_calls_status', 'calls', ['status'])

    # Create feedback table
    op.create_table('feedback',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('call_id', sa.Integer(), sa.ForeignKey('calls.id'), nullable=False, unique=True),
        sa.Column('lead_status', sa.String(length=50), nullable=False),
        sa.Column('interest_level', sa.Integer(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('next_action', sa.String(length=255), nullable=True),
        sa.Column('schedule_followup', sa.Boolean(), default=False),
        sa.Column('followup_date', sa.DateTime(), nullable=True),
        sa.Column('sentiment', sa.String(length=20), nullable=True),
        sa.Column('sentiment_score', sa.Float(), nullable=True),
        sa.Column('ai_summary', sa.Text(), nullable=True),
        sa.Column('key_points', postgresql.JSON(), nullable=True),
        sa.Column('submitted_at', sa.DateTime(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # Create transcriptions table
    op.create_table('transcriptions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('call_id', sa.Integer(), sa.ForeignKey('calls.id'), nullable=False, unique=True),
        sa.Column('full_text', sa.Text(), nullable=True),
        sa.Column('segments', postgresql.JSON(), nullable=True),
        sa.Column('provider', sa.String(length=50), nullable=True),
        sa.Column('confidence', sa.Float(), nullable=True),
        sa.Column('language', sa.String(length=10), default='en'),
        sa.Column('processing_time', sa.Float(), nullable=True),
        sa.Column('word_count', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )

    # Create analytics table
    op.create_table('analytics',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('date', sa.DateTime(), nullable=False),
        sa.Column('caller_id', sa.Integer(), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('campaign_id', sa.Integer(), sa.ForeignKey('campaigns.id'), nullable=True),
        sa.Column('total_calls', sa.Integer(), default=0),
        sa.Column('completed_calls', sa.Integer(), default=0),
        sa.Column('failed_calls', sa.Integer(), default=0),
        sa.Column('total_duration', sa.Integer(), default=0),
        sa.Column('avg_duration', sa.Float(), default=0.0),
        sa.Column('conversions', sa.Integer(), default=0),
        sa.Column('conversion_rate', sa.Float(), default=0.0),
        sa.Column('positive_sentiment_count', sa.Integer(), default=0),
        sa.Column('neutral_sentiment_count', sa.Integer(), default=0),
        sa.Column('negative_sentiment_count', sa.Integer(), default=0),
        sa.Column('avg_sentiment_score', sa.Float(), default=0.0),
        sa.Column('calls_per_hour', sa.Float(), default=0.0),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_analytics_date', 'analytics', ['date'])


def downgrade():
    op.drop_table('analytics')
    op.drop_table('transcriptions')
    op.drop_table('feedback')
    op.drop_table('calls')
    op.drop_table('leads')
    op.drop_table('campaigns')
    op.drop_table('users')
