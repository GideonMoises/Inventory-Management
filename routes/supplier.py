from flask import Blueprint, jsonify, request
from database import db
from models import Supplier

supplier = Blueprint("supplier", __name__)


@supplier.route("/", methods=["POST"])
def create_supplier():
    data = request.get_json()

    supplier_name = data.get("supplier_name")
    contact_person = data.get("contact_person")
    phone = data.get("phone")
    email = data.get("email")

    if not supplier_name:
        return jsonify({"message": "Supplier name is required"}), 400

    new_supplier = Supplier()
    new_supplier.supplier_name = supplier_name
    new_supplier.contact_person = contact_person
    new_supplier.phone = phone
    new_supplier.email = email

    try:
        db.session.add(new_supplier)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"message": "Supplier creation failed"}), 500

    return jsonify({"message": "Supplier created successfully"}), 201


@supplier.route("/", methods=["GET"])
def get_suppliers():
    suppliers = Supplier.query.all()

    return jsonify([
        {
            "supplier_id": s.supplier_id,
            "supplier_name": s.supplier_name,
            "contact_person": s.contact_person,
            "phone": s.phone,
            "email": s.email
        }
        for s in suppliers
    ]), 200


@supplier.route("/<int:supplier_id>", methods=["GET"])
def get_supplier(supplier_id):
    existing_supplier = Supplier.query.get(supplier_id)

    if not existing_supplier:
        return jsonify({"message": "Supplier not found"}), 404

    return jsonify({
        "supplier_id": existing_supplier.supplier_id,
        "supplier_name": existing_supplier.supplier_name,
        "contact_person": existing_supplier.contact_person,
        "phone": existing_supplier.phone,
        "email": existing_supplier.email
    }), 200


@supplier.route("/<int:supplier_id>", methods=["PUT"])
def update_supplier(supplier_id):
    data = request.get_json()

    existing_supplier = Supplier.query.get(supplier_id)

    if not existing_supplier:
        return jsonify({"message": "Supplier not found"}), 404

    existing_supplier.supplier_name = data.get("supplier_name", existing_supplier.supplier_name)
    existing_supplier.contact_person = data.get("contact_person", existing_supplier.contact_person)
    existing_supplier.phone = data.get("phone", existing_supplier.phone)
    existing_supplier.email = data.get("email", existing_supplier.email)

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"message": "Supplier update failed"}), 500

    return jsonify({"message": "Supplier updated successfully"}), 200


@supplier.route("/<int:supplier_id>", methods=["DELETE"])
def delete_supplier(supplier_id):
    existing_supplier = Supplier.query.get(supplier_id)

    if not existing_supplier:
        return jsonify({"message": "Supplier not found"}), 404

    try:
        db.session.delete(existing_supplier)
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"message": "Supplier deletion failed"}), 500

    return jsonify({"message": "Supplier deleted successfully"}), 200