from flask import Blueprint, jsonify, request
from models import User
from database import db

from models import Product, Category, Supplier

category = Blueprint("category", __name__)

@category.route("/", methods=["POST"])
def create_category():
    data = request.get_json()

    category_name = data.get("category_name")
    description = data.get("description")

    existing_category = Category.query.filter_by(category_name=category_name).first()

    if existing_category:
        return jsonify({"message": "Category already exist"}), 409


    if not category_name:
        return jsonify({"message": "Category name is required"}), 400

    new_category = Category()
    new_category.category_name = category_name
    new_category.description = description

    try:
        db.session.add(new_category)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"message": "Post failed"}), 500

    return jsonify({"message": "Post successful"}), 201

@category.route("/", methods=["GET"])
def get_category():
    categories = Category.query.all()

    return jsonify([
        {
            "category_id": c.category_id,
            "category_name": c.category_name,
            "description": c.description
        }
        for c in categories
    ]), 200

