"""
Sample data generator for testing
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal
from app.models import User, Lead, Campaign, UserRole, LeadStatus
from app.core.security import get_password_hash
from datetime import datetime
import random


def generate_sample_data():
    """Generate sample data for testing"""
    db = SessionLocal()
    
    try:
        # Create test caller users
        callers = []
        for i in range(1, 4):
            caller = User(
                email=f"caller{i}@example.com",
                username=f"caller{i}",
                full_name=f"Caller {i}",
                hashed_password=get_password_hash("password123"),
                role=UserRole.CALLER,
                is_active=True,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            db.add(caller)
            callers.append(caller)
        
        db.commit()
        print(f"✅ Created {len(callers)} test callers")
        
        # Create test campaign
        campaign = Campaign(
            name="Q1 2024 Sales Campaign",
            description="Reach out to potential customers for new product launch",
            is_active=True,
            auto_dial=True,
            created_by=callers[0].id,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.add(campaign)
        db.commit()
        print(f"✅ Created test campaign: {campaign.name}")
        
        # Create test leads
        first_names = ["John", "Jane", "Bob", "Alice", "Mike", "Sarah", "Tom", "Emma", "David", "Lisa"]
        last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Martinez", "Rodriguez"]
        companies = ["Tech Corp", "Innovate Inc", "Solutions Ltd", "Global Systems", "Digital Works"]
        
        leads = []
        for i in range(50):
            lead = Lead(
                campaign_id=campaign.id,
                first_name=random.choice(first_names),
                last_name=random.choice(last_names),
                email=f"customer{i}@example.com",
                phone_number=f"+1555{random.randint(1000000, 9999999)}",
                company=random.choice(companies),
                job_title=random.choice(["Manager", "Director", "VP", "CEO", "CTO"]),
                location=random.choice(["New York", "San Francisco", "Boston", "Chicago", "Austin"]),
                status=LeadStatus.PENDING,
                priority=random.randint(0, 5),
                source="sample_data.py",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            db.add(lead)
            leads.append(lead)
        
        db.commit()
        campaign.total_leads = len(leads)
        db.commit()
        
        print(f"✅ Created {len(leads)} test leads")
        print("\n📊 Sample Data Summary:")
        print(f"   - Callers: {len(callers)}")
        print(f"   - Campaigns: 1")
        print(f"   - Leads: {len(leads)}")
        print("\n🔐 Test Credentials:")
        for i in range(1, 4):
            print(f"   - Username: caller{i}, Password: password123")
        
    except Exception as e:
        print(f"❌ Error generating sample data: {str(e)}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    generate_sample_data()
