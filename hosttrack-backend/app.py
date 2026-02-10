from flask import Flask, send_from_directory, render_template_string
from flask_cors import CORS
from dotenv import load_dotenv
import os
from models import db

# Load environment variables
load_dotenv()


def create_app():
    app = Flask(__name__)

    # Configuration
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///database.sqlite"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # Initialize Extensions
    CORS(app)
    db.init_app(app)

    # Register Blueprints
    from routes import api_bp

    app.register_blueprint(api_bp, url_prefix="/api")

    # Create Tables
    with app.app_context():
        db.create_all()

    # Serve React static files
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_react_app(path):
        if path.startswith("api/"):
            return None  # Let API routes handle this

        # Define the static folder path
        static_folder = os.path.join(app.root_path, "static")

        # Check if the path refers to an existing file
        if path and os.path.exists(os.path.join(static_folder, path)):
            return send_from_directory(static_folder, path)

        # For React Router, serve index.html for all other routes
        return send_from_directory("static", "index.html")

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, host="0.0.0.0", port=5000)
