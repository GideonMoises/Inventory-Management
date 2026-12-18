from flask import Blueprint, jsonify, request
from database import db
from models import Sale, Product
from datetime import datetime

sale = Blueprint("sale", __name__)


@sale.route("/", methods=["POST"])
def create_sale():
    data = request.get_json()

    user_id = data.get("user_id")
    product_id = data.get("product_id")
    quantity_sold = data.get("quantity_sold")

    if not user_id or not product_id or not quantity_sold:
        return jsonify({"message": "Required fields are missing"}), 400

    existing_product = Product.query.get(product_id)

    if not existing_product:
        return jsonify({"message": "Product not found"}), 404

    if quantity_sold <= 0:
        return jsonify({"message": "Quantity must be greater than zero"}), 400

    if existing_product.quantity < quantity_sold:
        return jsonify({"message": "Insufficient stock"}), 400

    total_amount = existing_product.unit_price * quantity_sold

    new_sale = Sale()
    new_sale.user_id = user_id
    new_sale.product_id = product_id
    new_sale.quantity_sold = quantity_sold
    new_sale.total_amount = total_amount

    try:
        existing_product.quantity -= quantity_sold

        db.session.add(new_sale)
        db.session.commit()

    except Exception:
        db.session.rollback()
        return jsonify({"message": "Sale creation failed"}), 500

    return jsonify({
        "message": "Sale created successfully",
        "sale_id": new_sale.sale_id,
        "total_amount": float(total_amount)
    }), 201


@sale.route("/", methods=["GET"])
def get_sales():
    sales = Sale.query.all()

    return jsonify([
        {
            "sale_id": s.sale_id,
            "user_id": s.user_id,
            "product_id": s.product_id,
            "quantity_sold": s.quantity_sold,
            "total_amount": float(s.total_amount),
            "sale_date": s.sale_date.isoformat() if s.sale_date else None
        }
        for s in sales
    ]), 200


@sale.route("/<int:sale_id>", methods=["GET"])
def get_sale(sale_id):
    existing_sale = Sale.query.get(sale_id)

    if not existing_sale:
        return jsonify({"message": "Sale not found"}), 404

    return jsonify({
        "sale_id": existing_sale.sale_id,
        "user_id": existing_sale.user_id,
        "product_id": existing_sale.product_id,
        "quantity_sold": existing_sale.quantity_sold,
        "total_amount": float(existing_sale.total_amount),
        "sale_date": existing_sale.sale_date.isoformat() if existing_sale.sale_date else None
    }), 200


@sale.route("/<int:sale_id>", methods=["DELETE"])
def delete_sale(sale_id):
    existing_sale = Sale.query.get(sale_id)

    if not existing_sale:
        return jsonify({"message": "Sale not found"}), 404

    try:
        db.session.delete(existing_sale)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"message": "Sale deletion failed"}), 500

    return jsonify({"message": "Sale deleted successfully"}), 200