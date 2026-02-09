from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User, Reminder, Company
import yagmail
import os
import uuid
from datetime import datetime

api_bp = Blueprint("api", __name__)


@api_bp.route("/health", methods=["GET"])
def health_check():
    return jsonify({"status": "healthy", "service": "hosttrack-backend"})


# Initialize Yagmail (lazy initialization)
yag = None


def get_mailer():
    global yag
    if yag is None:
        user = os.getenv("MAIL_USER")
        password = os.getenv("MAIL_PASSWORD")
        if user and password:
            yag = yagmail.SMTP(user, password)
    return yag


# Default User ID for open access mode
DEFAULT_USER_ID = 1


# --- Reminder Routes ---
@api_bp.route("/reminders", methods=["GET"])
def get_reminders():
    # Fetch all reminders (or filter by default user if we want ample isolation, but open access implies shared or single user)
    # Using DEFAULT_USER_ID to keep data consistent with previous structure
    reminders = Reminder.query.order_by(Reminder.created_at.desc()).all()
    # Alternatively: Reminder.query.filter_by(user_id=DEFAULT_USER_ID)...
    return jsonify([r.to_dict() for r in reminders]), 200


@api_bp.route("/reminders", methods=["POST"])
def create_reminder():
    data = request.get_json()

    # Ensure default user exists if not already (lazy check)
    if not User.query.get(DEFAULT_USER_ID):
        # Create a dummy user if missing, to satisfy foreign key
        dummy = User(
            id=DEFAULT_USER_ID, email="admin@hosttrack.com", password_hash="dummy"
        )
        db.session.add(dummy)
        db.session.commit()

    new_reminder = Reminder(
        id=str(uuid.uuid4()),
        user_id=DEFAULT_USER_ID,
        client_name=data.get("clientName"),
        service_type=data.get("serviceType"),
        amount=data.get("amount"),
        email=data.get("email"),
        start_date=data.get("startDate"),
        end_date=data.get("endDate"),
        recurrence=data.get("recurrence", "none"),
        description=data.get("description"),
        generated_email_subject=data.get("generatedEmailSubject"),
        generated_email_body=data.get("generatedEmailBody"),
        status=data.get("status", "scheduled"),
    )

    db.session.add(new_reminder)
    db.session.commit()

    # --- Send Confirmation Email ---
    try:
        mailer = get_mailer()
        if mailer and new_reminder.email:
            subject = f"New Subscription: {new_reminder.service_type} - {new_reminder.client_name}"
            body = [
                f"Hello,",
                f"A new subscription has been created.",
                f"",
                f"Client: {new_reminder.client_name}",
                f"Service: {new_reminder.service_type}",
                f"Amount: {new_reminder.amount}",
                f"Start Date: {new_reminder.start_date}",
                f"Renewal Date: {new_reminder.end_date}",
                f"Description: {new_reminder.description}",
                f"",
                f"Thank you!",
            ]

            # Send to Client
            mailer.send(to=new_reminder.email, subject=subject, contents=body)

            # Send to Host
            host_email = os.getenv("MAIL_USER")
            if host_email:
                mailer.send(
                    to=host_email, subject=f"[HOST COPY] {subject}", contents=body
                )

            print(f"Confirmation email sent to {new_reminder.email} and {host_email}")
    except Exception as e:
        print(f"Failed to send confirmation email: {e}")
        # We do NOT fail the request, just log the error

    return jsonify(new_reminder.to_dict()), 201


@api_bp.route("/reminders/<reminder_id>", methods=["DELETE"])
def delete_reminder(reminder_id):
    reminder = Reminder.query.filter_by(id=reminder_id).first()

    if not reminder:
        return jsonify({"message": "Reminder not found"}), 404

    db.session.delete(reminder)
    db.session.commit()
    return jsonify({"message": "Deleted successfully"}), 200


@api_bp.route("/reminders/<reminder_id>", methods=["PUT"])
def update_reminder(reminder_id):
    reminder = Reminder.query.filter_by(id=reminder_id).first()

    if not reminder:
        return jsonify({"message": "Reminder not found"}), 404

    data = request.get_json()
    if "status" in data:
        reminder.status = data["status"]

    db.session.commit()
    return jsonify(reminder.to_dict()), 200


# --- Email Routes ---
@api_bp.route("/send-email", methods=["POST"])
def send_email():
    """
    Manually trigger sending an email for a specific reminder or arbitrary content.
    Expects json: { to, subject, body } or { reminderId }
    """
    data = request.get_json()

    recipient = data.get("to")
    subject = data.get("subject")
    body = data.get("body")

    # If reminderId provided, fetch details
    reminder_id = data.get("reminderId")
    if reminder_id:
        reminder = Reminder.query.filter_by(id=reminder_id).first()
        if reminder:
            recipient = reminder.email
            subject = reminder.generated_email_subject
            body = reminder.generated_email_body

    if not recipient or not subject or not body:
        return jsonify({"message": "Missing email details"}), 400

    try:
        mailer = get_mailer()
        if not mailer:
            return jsonify({"message": "Mail configuration missing"}), 500

        mailer.send(to=recipient, subject=subject, contents=body)
        return jsonify({"message": "Email sent successfully"}), 200
    except Exception as e:
        print(f"Mail Error: {e}")
        return jsonify({"message": "Failed to send email"}), 500


# --- Company Routes ---
@api_bp.route("/companies", methods=["GET"])
def get_companies():
    companies = Company.query.order_by(Company.created_at.desc()).all()
    return jsonify([c.to_dict() for c in companies]), 200


@api_bp.route("/companies", methods=["POST"])
def create_company():
    # Check if this is a multipart request (file upload)
    if "logo" in request.files:
        name = request.form.get("name")
        owner_name = request.form.get("ownerName")
        email = request.form.get("email")
        tax_id = request.form.get("taxId")
        phone = request.form.get("phone")
        category = request.form.get("category")

        logo = request.files["logo"]
        logo_path = None
        if logo:
            filename = f"{uuid.uuid4()}_{logo.filename}"
            # Save to static/uploads/logos
            # Assuming app runs from backend root, static is relative
            save_path = os.path.join("static", "uploads", "logos", filename)
            logo.save(save_path)
            logo_path = f"/static/uploads/logos/{filename}"

    else:
        # Fallback for JSON requests (no file)
        data = request.get_json()
        name = data.get("name")
        owner_name = data.get("ownerName")
        email = data.get("email")
        tax_id = data.get("taxId")
        phone = data.get("phone")
        category = data.get("category")
        logo_path = None

    new_company = Company(
        id=str(uuid.uuid4()),
        name=name,
        owner_name=owner_name,
        email=email,
        tax_id=tax_id,
        phone=phone,
        category=category,
        logo=logo_path,
    )

    db.session.add(new_company)
    db.session.commit()

    return jsonify(new_company.to_dict()), 201
