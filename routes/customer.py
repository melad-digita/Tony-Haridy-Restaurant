from flask import Blueprint, jsonify, request, render_template, redirect, url_for, session
from sqlalchemy import text
from model import db


customer_dp = Blueprint('customer', __name__)


@customer_dp.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':

        name = request.form.get('name')
        email = request.form.get('email')
        phone = request.form.get('phone')      
        password = request.form.get('password') 
        

        check_q = text("SELECT id FROM customers WHERE email = :email").params(email=email)
        existing = db.session.execute(check_q).fetchone()
        if existing:
            return render_template("register.html", error="Email is already registered! Please log in.")
        

        q = text("""
            INSERT INTO customers (name, email, phone, password) 
            VALUES (:name, :email, :phone, :password)
        """).params(name=name, email=email, phone=phone, password=password)
        
        db.session.execute(q)
        db.session.commit()
        
        return redirect(url_for('customer.login')) 
        
    return render_template("register.html")



@customer_dp.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        
        email = request.form.get('email')
        password = request.form.get('password')
        
        q = text("""
            SELECT * FROM customers 
            WHERE email = :email AND password = :password
        """).params(email=email, password=password)
        

        user = db.session.execute(q).fetchone()
        
        if user:
            
            session['customer_id'] = user._mapping['id']
            session['customer_name'] = user._mapping['name']
            session['customer_email'] = user._mapping['email']
            session['customer_phone'] = user._mapping['phone']
            
            return redirect(url_for('product.get_menu'))
        else:
            
            return render_template("login.html", error="Invalid Email or Password. Please try again.")
            
    return render_template("login.html")



@customer_dp.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('customer.login'))