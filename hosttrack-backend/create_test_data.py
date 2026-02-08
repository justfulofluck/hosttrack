from app import create_app
from models import db, Reminder, User
from datetime import datetime, timedelta
import uuid

app = create_app()

def create_test_data():
    with app.app_context():
        # Ensure dummy user exists
        if not User.query.get(1):
            db.session.add(User(id=1, email="admin@hosttrack.com", password_hash="dummy"))
            db.session.commit()

        today = datetime.now()
        
        # 1. Expires in 9 days (Should send)
        r1 = Reminder(
            id=str(uuid.uuid4()), user_id=1, client_name="Test Client (Urgent)",
            service_type="Hosting", email="bhavanbadhe@gmail.com", # Using a likely valid email for testing
            start_date="2025-01-01", 
            end_date=(today + timedelta(days=9)).strftime('%Y-%m-%d'),
            description="Should trigger email (9 days left)"
        )

        # 2. Expires in 20 days (Should NOT send)
        r2 = Reminder(
            id=str(uuid.uuid4()), user_id=1, client_name="Test Client (Safe)",
            service_type="Domain", email="test@example.com",
            start_date="2025-01-01", 
            end_date=(today + timedelta(days=20)).strftime('%Y-%m-%d'),
            description="Should NOT trigger (20 days left)"
        )
        
        # 3. Expires in 5 days, but reminded yesterday (Should NOT send - wait for 5 day gap)
        r3 = Reminder(
            id=str(uuid.uuid4()), user_id=1, client_name="Test Client (Already Sent)",
            service_type="SSL", email="test@example.com",
            start_date="2025-01-01", 
            end_date=(today + timedelta(days=5)).strftime('%Y-%m-%d'),
            description="Should NOT trigger (Reminded recently)",
            last_reminded_at=today - timedelta(days=1)
        )

        db.session.add_all([r1, r2, r3])
        db.session.commit()
        print("Test data created.")

if __name__ == "__main__":
    create_test_data()
