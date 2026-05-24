from flask import Blueprint, jsonify, request, render_template, redirect, url_for, flash
from sqlalchemy import text
from model import db
import os
from werkzeug.utils import secure_filename


product_dp = Blueprint('product', __name__)

# show menu
@product_dp.route("/menu")
def get_menu():
    q = text("SELECT * FROM products")
    rows = db.session.execute(q).fetchall()
    meals_list = [dict(row._mapping) for row in rows]
    return render_template("menu.html", meals=meals_list)

# show meal details
@product_dp.route("/<int:id>")
def meal_detail(id):
    q = text("SELECT * FROM products WHERE id = :id").params(id=id)
    result = db.session.execute(q).fetchone()
    if result:
        meal_data = dict(result._mapping)
        return render_template("meal_detail.html", meal=meal_data)
    return "Meal Not Found", 404

# add_meal
@product_dp.route('/add', methods=['GET', 'POST'])
def add_product():
    if request.method == 'POST':
        name = request.form.get('name')
        price = request.form.get('price')
        category = request.form.get('category')
        description = request.form.get('description')
        image_url = request.form.get('image_url')

        image_file = request.files.get('image_file')
        if image_file and image_file.filename:
            filename = secure_filename(image_file.filename)
            upload_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'static', 'images')
            os.makedirs(upload_dir, exist_ok=True)
            file_path = os.path.join(upload_dir, filename)
            image_file.save(file_path)
            image_url = f'images/{filename}'

        q = text("""
            INSERT INTO products (name, price, category, description, image_url) 
            VALUES (:name, :price, :category, :description, :image_url)
        """).params(name=name, price=price, category=category, description=description, image_url=image_url)
        
        db.session.execute(q)
        db.session.commit()
        
        return render_template("add_meal.html", success=True, meal_name=name)
        
    return render_template("add_meal.html")


# Edit Meal
@product_dp.route('/edit/<int:id>', methods=['GET', 'POST'])
def edit_product(id):
    q = text("SELECT * FROM products WHERE id = :id").params(id=id)
    result = db.session.execute(q).fetchone()
    
    if not result:
        return "Meal Not Found", 404
    
    meal = dict(result._mapping)
    
    if request.method == 'POST':
        name = request.form.get('name')
        price = request.form.get('price')
        category = request.form.get('category')
        description = request.form.get('description')
        image_url = request.form.get('image_url') or meal['image_url']

        image_file = request.files.get('image_file')
        if image_file and image_file.filename:
            filename = secure_filename(image_file.filename)
            upload_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'static', 'images')
            os.makedirs(upload_dir, exist_ok=True)
            file_path = os.path.join(upload_dir, filename)
            image_file.save(file_path)
            image_url = f'images/{filename}'

        update_q = text("""
            UPDATE products 
            SET name = :name, price = :price, category = :category, 
                description = :description, image_url = :image_url
            WHERE id = :id
        """).params(name=name, price=price, category=category, 
                    description=description, image_url=image_url, id=id)
        
        db.session.execute(update_q)
        db.session.commit()
        
        return render_template("edit_meal.html", meal=meal, success=True, meal_name=name)
    
    return render_template("edit_meal.html", meal=meal)



@product_dp.route('/delete/<int:id>', methods=['POST'])
def delete_product(id):
    try:
        
        db.session.execute(
            text("DELETE FROM products WHERE id = :id").params(id=id)
        )
        db.session.commit()
        return jsonify({"status": "success", "message": "Meal deleted successfully"})
    except Exception as e:
        
        try:
            db.session.rollback()
        except Exception:
            pass
            
        print("Direct delete failed, attempting manual cascading. Error:", str(e))
        
        try:
            
            db.session.execute(
                text("DELETE FROM order_items WHERE product_id = :id").params(id=id)
            )
            db.session.commit()
            
            
            db.session.execute(
                text("DELETE FROM products WHERE id = :id").params(id=id)
            )
            db.session.commit()
            return jsonify({"status": "success", "message": "Meal and linked items deleted successfully"})
        except Exception as cascade_err:
            try:
                db.session.rollback()
            except Exception:
                pass
            print("Cascade delete failed entirely:", str(cascade_err))
            return jsonify({"status": "error", "message": "Database Error", "error": str(cascade_err)}), 500



@product_dp.route('/manage')
def manage_meals():
    q = text("SELECT * FROM products ORDER BY id DESC")
    rows = db.session.execute(q).fetchall()
    meals_list = [dict(row._mapping) for row in rows]
    return render_template("manage_meals.html", meals=meals_list)