from flask import Blueprint, render_template
from sqlalchemy import text
from model import db


page_dp = Blueprint('page', __name__)

@page_dp.route("/")
def home():
    try:
        
        q = text("SELECT * FROM products LIMIT 3")
        rows = db.session.execute(q).fetchall()
        
        # تحويل الصفوف الـ الـ Dictionary عشان الـ Jinja يفهمها
        featured_meals = [dict(row._mapping) for row in rows]
    except Exception as e:
        print(f"Database error: {e}")
        featured_meals = [] 
        
    return render_template("index.html", featured_meals=featured_meals)

@page_dp.route('/cart')
def cart():
    return render_template('cart.html')

@page_dp.route('/checkout')
def checkout():
    return render_template('checkout.html')
