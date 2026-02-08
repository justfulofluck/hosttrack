from app import create_app, db
from models import User
from werkzeug.security import generate_password_hash

app = create_app()

with app.app_context():
    if not User.query.filter_by(email='admin@hosttrack.com').first():
        user = User(
            email='admin@hosttrack.com',
            password_hash=generate_password_hash('admin123')
        )
        db.session.add(user)
        db.session.commit()
        print("Admin user created successfully.")
    else:
        print("Admin user already exists.")
