"""
Database initialization script
Creates tables and default admin user
"""
import sys
import os
from pathlib import Path

# Add the parent directory to the path so we can import app modules
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Base, User, UserRole
from app.core.security import get_password_hash
from app.core.config import settings

def init_db():
    """Initialize database with tables and default data"""
    print("Connecting to database...")
    engine = create_engine(settings.DATABASE_URL)
    
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    print("Creating session...")
    SessionLocal = sessionmaker(bind=engine)
    db = SessionLocal()
    
    try:
        # Check if admin user already exists
        admin_user = db.query(User).filter(User.username == "admin").first()
        
        if not admin_user:
            print("Creating default admin user...")
            admin_user = User(
                email="admin@callingsystem.com",
                username="admin",
                full_name="System Administrator",
                hashed_password=get_password_hash("admin123"),
                role=UserRole.ADMIN,
                is_active=True,
                is_verified=True
            )
            db.add(admin_user)
            db.commit()
            print("✓ Admin user created successfully!")
            print("  Username: admin")
            print("  Password: admin123")
        else:
            print("✓ Admin user already exists")
        
        # Check if demo caller exists
        demo_caller = db.query(User).filter(User.username == "caller1").first()
        
        if not demo_caller:
            print("Creating demo caller user...")
            demo_caller = User(
                email="caller@callingsystem.com",
                username="caller1",
                full_name="Demo Caller",
                hashed_password=get_password_hash("caller123"),
                role=UserRole.CALLER,
                is_active=True,
                is_verified=True
            )
            db.add(demo_caller)
            db.commit()
            print("✓ Demo caller created successfully!")
            print("  Username: caller1")
            print("  Password: caller123")
        else:
            print("✓ Demo caller already exists")
            
        print("\n🎉 Database initialization completed successfully!")
        
    except Exception as e:
        print(f"❌ Error during initialization: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
