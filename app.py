from flask import Flask
from flask_cors import CORS
from database import db, DATABASE_URI

from routes.auth import auth
import models


app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URI
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

CORS(app)

# Register routes
app.register_blueprint(auth, url_prefix="/api/auth")


@app.route("/")
def home():
    return {"message": "Inventory Management API is running"}


if __name__ == "__main__":

    with app.app_context():
        db.create_all()

    app.run(debug=True)