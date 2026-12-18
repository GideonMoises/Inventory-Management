from flask import Flask
from flask_cors import CORS
from database import db, DATABASE_URI

from routes.auth import auth
from routes.category import category
from routes.product import product
from routes.supplier import supplier
from routes.sales import sale

import models


app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URI
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

from flask_cors import CORS

CORS(app, resources={
    r"/api/*": {
        "origins": "http://127.0.0.1:5500",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

# Register routes
app.register_blueprint(auth, url_prefix="/api/auth")
app.register_blueprint(category, url_prefix="/api/categories")
app.register_blueprint(product, url_prefix="/api/products")
app.register_blueprint(supplier, url_prefix="/api/suppliers")
app.register_blueprint(sale, url_prefix="/api/sales")




@app.route("/")
def home():
    return {"message": "Inventory Management API is running"}


if __name__ == "__main__":

    with app.app_context():
        db.create_all()

    app.run(debug=True)