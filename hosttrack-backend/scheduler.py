from app import create_app
from models import db, Reminder
import yagmail
import os
from datetime import datetime, timedelta

app = create_app()

def check_and_send_reminders():
    print("Running scheduler check...")
    with app.app_context():
        # Setup Mailer
        user = os.getenv('MAIL_USER')
        password = os.getenv('MAIL_PASSWORD')
        if not user or not password:
            print("Mail credentials missing.")
            return

        yag = yagmail.SMTP(user, password)
        
        # 1. Get all scheduled reminders
        reminders = Reminder.query.filter_by(status='scheduled').all()
        today = datetime.now()
        
        for r in reminders:
            try:
                # Parse end_date (assuming YYYY-MM-DD format)
                expiry_date = datetime.strptime(r.end_date, '%Y-%m-%d')
                days_left = (expiry_date - today).days
                
                # Logic: Expiring in 10 days or less
                if days_left <= 10 and days_left >= 0:
                    
                    # Logic: Check if we should send (Repeat every 5 days)
                    should_send = False
                    if r.last_reminded_at is None:
                        should_send = True
                    else:
                        days_since_last = (today - r.last_reminded_at).days
                        if days_since_last >= 5:
                            should_send = True
                            
                    if should_send:
                        print(f"Sending reminder for {r.client_name} (Expires in {days_left} days)")
                        
                        # Email Body Construction
                        subject = f"Reminder: Service Expiry Warning - {r.client_name}"
                        body = [
                            f"Hello,",
                            f"The service '{r.service_type}' for {r.client_name} is expiring on {r.end_date}.",
                            f"Days remaining: {days_left}",
                            f"Please take necessary action.",
                            f"",
                            f"Description: {r.description}"
                        ]
                        
                        # Send to Client
                        yag.send(to=r.email, subject=r.generated_email_subject or subject, contents=r.generated_email_body or body)
                        
                        # Send to Host (Bhavan)
                        yag.send(to=user, subject=f"[HOST ALERT] {subject}", contents=body)
                        
                        # Update database
                        r.last_reminded_at = today
                        db.session.commit()
                        print("Emails sent successfully.")
                        
            except ValueError:
                print(f"Skipping reminder {r.id}: Invalid date format {r.end_date}")
            except Exception as e:
                print(f"Error processing reminder {r.id}: {e}")

if __name__ == "__main__":
    check_and_send_reminders()
