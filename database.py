from flask_sqlalchemy import SQLAlchemy
import os
from dotenv import load_dotenv

load_dotenv()

db = SQLAlchemy()

DATABASE_URI = f"mysql+mysqlconnector://root:{os.getenv('database_password', '')}@localhost/inventory_management"
