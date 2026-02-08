from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    reminders = db.relationship('Reminder', backref='owner', lazy=True)

class Company(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    owner_name = db.Column(db.String(100))
    email = db.Column(db.String(120), nullable=False)
    tax_id = db.Column(db.String(50))
    phone = db.Column(db.String(50))
    category = db.Column(db.String(50))
    logo = db.Column(db.String(200)) # Path to logo file
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'ownerName': self.owner_name,
            'email': self.email,
            'taxId': self.tax_id,
            'phone': self.phone,
            'category': self.category,
            'logo': self.logo,
            'createdAt': self.created_at.timestamp() * 1000
        }

class Reminder(db.Model):
    id = db.Column(db.String(36), primary_key=True) # UUID
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    
    # Client Details
    client_name = db.Column(db.String(100), nullable=False)
    service_type = db.Column(db.String(50), nullable=False)
    amount = db.Column(db.String(20))
    email = db.Column(db.String(120), nullable=False)
    
    # Date Details
    start_date = db.Column(db.String(20), nullable=False)
    end_date = db.Column(db.String(20), nullable=False)
    recurrence = db.Column(db.String(20), default='none')
    
    # Content
    description = db.Column(db.Text)
    generated_email_subject = db.Column(db.String(200))
    generated_email_body = db.Column(db.Text)
    last_reminded_at = db.Column(db.DateTime, nullable=True)
    
    # Status
    status = db.Column(db.String(20), default='scheduled')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'clientName': self.client_name,
            'serviceType': self.service_type,
            'amount': self.amount,
            'email': self.email,
            'startDate': self.start_date,
            'endDate': self.end_date,
            'recurrence': self.recurrence,
            'description': self.description,
            'generatedEmailSubject': self.generated_email_subject,
            'generatedEmailBody': self.generated_email_body,
            'status': self.status,
            'createdAt': self.created_at.timestamp() * 1000
        }
