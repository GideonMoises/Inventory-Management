from flask import Blueprint, jsonify, request
from database import db

from models import Product

product = Blueprint("product", __name__)

@product.route("/", methods=["POST"])
def create_product():
    data = request.get_json()

    category_id = data.get("category_id")
    supplier_id = data.get("supplier_id")
    product_name = data.get("product_name")
    unit_price = data.get("unit_price")
    quantity = data.get("quantity", 0)
    reorder_level = data.get("reorder_level", 10)

    if not category_id or not supplier_id or not product_name or unit_price is None:
        return jsonify({"message": "Required fields are missing"}), 400

    new_product = Product()
    new_product.category_id = category_id
    new_product.supplier_id = supplier_id
    new_product.product_name = product_name
    new_product.unit_price = unit_price
    new_product.quantity = quantity
    new_product.reorder_level = reorder_level

    try:
        db.session.add(new_product)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"message": "Product creation failed"}), 500

    return jsonify({
        "message": "Product created successfully",
        "product_id": new_product.product_id
    }), 201


@product.route("/", methods=["GET"])
def get_products():
    products = Product.query.all()
    return jsonify([
        {
            "product_id": p.product_id,
            "category_id": p.category_id,
            "supplier_id": p.supplier_id,
            "product_name": p.product_name,
            "unit_price": float(p.unit_price),
            "quantity": p.quantity,
            "reorder_level": p.reorder_level
        }
        for p in products
    ]), 200

@product.route("/<int:product_id>", methods=["PUT"])
def update_product(product_id):
    data = request.get_json()

    existing_product = Product.query.get(product_id)

    if not existing_product:
        return jsonify({"message": "Product not found"}), 404

    existing_product.category_id = data.get("category_id", existing_product.category_id)
    existing_product.supplier_id = data.get("supplier_id", existing_product.supplier_id)
    existing_product.product_name = data.get("product_name", existing_product.product_name)
    existing_product.unit_price = data.get("unit_price", existing_product.unit_price)
    existing_product.quantity = data.get("quantity", existing_product.quantity)
    existing_product.reorder_level = data.get("reorder_level", existing_product.reorder_level)

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"message": "Update failed"}), 500

    return jsonify({"message": "Product updated successfully"}), 200

@product.route("/<int:product_id>", methods=["DELETE"])
def delete_product(product_id):
    existing_product = Product.query.get(product_id)

    if not existing_product:
        return jsonify({"message": "Product not found"}), 404

    try:
        db.session.delete(existing_product)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"message": "Delete failed"}), 500

    return jsonify({"message": "Product deleted successfully"}), 200
